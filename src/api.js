const CONFIGURED_API_ORIGIN = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_ORIGIN || 'https://vibeloom-api.onrender.com').replace(/\/+$/, '');
const API_ORIGIN = import.meta.env.DEV ? '' : CONFIGURED_API_ORIGIN;
const API_PREFIX = '/api/v1';
const TOKEN_KEY = 'vibeloom.api.token';
const USER_KEY = 'vibeloom.api.user';
const PUBLIC_CACHE_PREFIX = 'vibeloom.public-cache.v1:';
const PUBLIC_CACHE_TTL = { '/categories': 10 * 60_000, '/latest-arrivals': 5 * 60_000, '/products': 2 * 60_000 };
const publicMemoryCache = new Map();
const pendingPublicRequests = new Map();

function publicCachePolicy(path) {
  const pathname = path.split('?')[0].replace(/\/$/, '') || '/';
  const route = Object.keys(PUBLIC_CACHE_TTL).find((item) => pathname === item || pathname.startsWith(`${item}/`));
  return route ? { key: `${API_ORIGIN}${API_PREFIX}${path}`, ttl: PUBLIC_CACHE_TTL[route] } : null;
}

function readPublicCache(key) {
  if (publicMemoryCache.has(key)) return publicMemoryCache.get(key);
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_PREFIX + key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!entry || typeof entry.savedAt !== 'number' || !('payload' in entry)) return null;
    publicMemoryCache.set(key, entry);
    return entry;
  } catch { return null; }
}

function writePublicCache(key, payload) {
  const entry = { savedAt: Date.now(), payload };
  publicMemoryCache.set(key, entry);
  try {
    localStorage.setItem(PUBLIC_CACHE_PREFIX + key, JSON.stringify(entry));
    const records = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const storageKey = localStorage.key(index);
      if (!storageKey?.startsWith(PUBLIC_CACHE_PREFIX)) continue;
      try { records.push({ storageKey, savedAt: JSON.parse(localStorage.getItem(storageKey) || '{}').savedAt || 0 }); }
      catch { records.push({ storageKey, savedAt: 0 }); }
    }
    records.sort((left, right) => right.savedAt - left.savedAt);
    records.slice(40).forEach(({ storageKey }) => {
      localStorage.removeItem(storageKey);
      publicMemoryCache.delete(storageKey.slice(PUBLIC_CACHE_PREFIX.length));
    });
    for (const { storageKey, savedAt } of records) {
      if (Date.now() - savedAt > 24 * 60 * 60_000) {
        localStorage.removeItem(storageKey);
        publicMemoryCache.delete(storageKey.slice(PUBLIC_CACHE_PREFIX.length));
      }
    }
  } catch { /* caching is optional when storage is full or disabled */ }
}

export function clearPublicApiCache() {
  publicMemoryCache.clear();
  try {
    for (let index = localStorage.length - 1; index >= 0; index -= 1) {
      const key = localStorage.key(index);
      if (key?.startsWith(PUBLIC_CACHE_PREFIX)) localStorage.removeItem(key);
    }
  } catch { /* storage can be unavailable in private browsing */ }
}

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getSession() {
  try {
    return { token: localStorage.getItem(TOKEN_KEY), user: JSON.parse(localStorage.getItem(USER_KEY) || 'null') };
  } catch { return { token: null, user: null }; }
}

export function saveSession(session) {
  localStorage.setItem(TOKEN_KEY, session.token);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function api(path, { method = 'GET', body, auth = true, file = false, headers: extraHeaders = {} } = {}) {
  const upperMethod = method.toUpperCase();
  const cachePolicy = upperMethod === 'GET' && auth === false && !file ? publicCachePolicy(path) : null;
  const cached = cachePolicy ? readPublicCache(cachePolicy.key) : null;
  if (cached && Date.now() - cached.savedAt < cachePolicy.ttl) return cached.payload;
  if (cachePolicy && pendingPublicRequests.has(cachePolicy.key)) return pendingPublicRequests.get(cachePolicy.key);
  const token = getSession().token;
  const headers = { Accept: file ? 'text/html' : 'application/json', ...extraHeaders };
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const request = (async () => {
    const response = await fetch(`${API_ORIGIN}${API_PREFIX}${path}`, {
      method: upperMethod,
      headers,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
    if (upperMethod !== 'GET' && response.ok) clearPublicApiCache();
    if (file && response.ok) return response.blob();
    if (response.status === 204) return null;
    let payload;
    try { payload = await response.json(); } catch { payload = {}; }
    if (!response.ok) {
      const message = payload.message || (response.status === 429 ? 'Too many requests. Please wait and try again.' : `Request failed (${response.status})`);
      if (response.status === 401 && auth) {
        clearSession();
        window.dispatchEvent(new CustomEvent('vibeloom:session-expired'));
      }
      throw new ApiError(message, response.status, payload.errors || {});
    }
    if (cachePolicy) writePublicCache(cachePolicy.key, payload);
    return payload;
  })();
  if (cachePolicy) pendingPublicRequests.set(cachePolicy.key, request);
  try { return await request; }
  catch (error) {
    const stale = cachePolicy ? readPublicCache(cachePolicy.key) : null;
    if ((!error.status || error.status >= 500) && stale && Date.now() - stale.savedAt < 24 * 60 * 60_000) return stale.payload;
    throw error;
  } finally {
    if (cachePolicy) pendingPublicRequests.delete(cachePolicy.key);
  }
}

export function unwrap(payload) { return payload?.data ?? payload ?? []; }

export function normalizeProduct(p) {
  const images = p.images || [];
  const category = typeof p.category === 'object' ? p.category : {};
  const vendor = typeof p.vendor === 'object' ? p.vendor : {};
  const price = Number(p.price || 0);
  const compare = Number(p.compare_at_price || p.compare_price || price);
  const options = Array.isArray(p.variants) ? p.variants : [];
  const sizes = [...new Set([p.variant_size, ...options.map((v) => v.variant_size)].filter(Boolean))];
  const colors = [...new Set([p.variant_color, ...options.map((v) => v.variant_color)].filter(Boolean))];
  return {
    ...p,
    id: String(p.id), slug: p.slug || '', title: p.name || p.title || 'Untitled product',
    brand: (vendor.business_name || vendor.name || p.vendor_name || 'VibeLoom').toUpperCase(),
    vendorId: String(p.vendor_id ?? vendor.id ?? ''), category: category.name || p.category_name || 'Fashion',
    categoryId: p.category_id ?? category.id, price, mrp: compare, rating: Number(p.rating_average || p.average_rating || p.rating || 0),
    reviews: Number(p.reviews_count || p.review_count || 0), sizes: sizes.length ? sizes : ['One size'], colors: colors.length ? colors : ['Standard'],
    stock: Number(p.stock ?? p.stock_quantity ?? 0), fabric: p.description || '', fit: '', isNew: p.is_new === true,
    variantOptions: options.map((v) => ({
      id: String(v.id), size: v.variant_size || '', color: v.variant_color || '',
      price: Number(v.price ?? price), stock: Number(v.stock ?? v.stock_quantity ?? 0),
    })),
    isBestSeller: false, isFlashDeal: compare > price, approved: p.is_active !== false && p.is_approved !== false && p.status !== 'pending', badge: p.is_new ? 'New Arrival' : '',
    image: images.find((image) => image.is_primary)?.url || images[0]?.url || p.image_url || '', swatchBg: 'from-[#6C3CE9] to-[#FFB547]',
  };
}

export function normalizeCategory(c) {
  return { ...c, id: String(c.id), slug: c.slug, name: c.name, count: c.products_count || 0, tag: '', emoji: '✦' };
}

export function normalizeUser(user) {
  const role = user.role === 'super_admin' ? 'admin' : user.role;
  const vendor = user.vendor || user.vendor_profile || null;
  return { ...user, id: String(user.id), name: [user.first_name, user.last_name].filter(Boolean).join(' ') || user.name || user.email, role, vendor, vendorId: String(vendor?.id || user.vendor_id || '') };
}
