import React, { useState, useMemo, useEffect } from 'react';
import { api, getSession, saveSession, clearSession, normalizeProduct, normalizeCategory, normalizeUser, unwrap } from './api';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
  SlidersHorizontal,
  Scale,
  X,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Plus,
  Trash2,
  Package,
  CreditCard,
  Truck,
  RotateCcw,
  Sparkles,
  Tag,
  Image as ImageIcon,
  Lock,
  Unlock,
  TrendingUp,
  Users,
  Layers,
  AlertCircle,
  FileText,
  Upload,
  Check,
  Ban,
} from 'lucide-react';

// ==========================================
// INITIAL DATA & RLS POLICY DEFINITIONS
// ==========================================
const INITIAL_ANNOUNCEMENTS = [
  'Discover new styles from independent fashion vendors',
  'Secure checkout and order tracking through VibeLoom',
  'Browse the latest products in the VibeLoom marketplace',
];

const INITIAL_BANNERS = [
  {
    id: 'b1',
    badge: 'CURATED COLLECTION',
    title: 'Sculpted Silhouettes & Modern Loom',
    subtitle: 'Curated contemporary edits from verified independent fashion houses with instant style comparison.',
    cta: 'Shop New Arrivals',
    discountText: 'Explore the latest',
    image: '/images/vibeloom-editorial-hero.jpg',
    accentColor: '#FFB547',
    active: true,
    targetCategory: 'New Arrivals',
  },
  {
    id: 'b2',
    badge: 'NEW SEASON',
    title: 'Streetwear & Tailored Essentials',
    subtitle: 'Heavyweight organic cottons, linen co-ords, and statement accessories.',
    cta: 'Explore Flash Deals',
    discountText: 'Fresh vendor collections',
    image: '/images/vibeloom-editorial-hero.jpg',
    accentColor: '#FFB547',
    active: true,
    targetCategory: 'Special Discounts',
  },
];

const INITIAL_CATEGORIES = [
  { id: 'women', name: 'Women Edit', count: 148, tag: 'Trending', emoji: '👗' },
  { id: 'men', name: 'Men Tailored', count: 112, tag: 'Bestseller', emoji: '🧥' },
  { id: 'ethnic', name: 'Modern Ethnic', count: 94, tag: 'Handloom', emoji: '🪷' },
  { id: 'footwear', name: 'Sneakers & Heels', count: 76, tag: 'New', emoji: '👟' },
  { id: 'accessories', name: 'Bags & Eyewear', count: 63, tag: 'Curated', emoji: '👜' },
  { id: 'streetwear', name: 'Urban Street', count: 89, tag: 'Hot', emoji: '🧢' },
];

const INITIAL_BRANDS = [
  { id: 'br1', name: 'KORA ATELIER', origin: 'Mumbai', rating: 4.8, tagline: 'Architectural resort & evening wear' },
  { id: 'br2', name: 'NOCTURNE LAB', origin: 'Bengaluru', rating: 4.7, tagline: 'Minimalist urban streetwear' },
  { id: 'br3', name: 'RIVAAZ STUDIO', origin: 'Jaipur', rating: 4.9, tagline: 'Contemporary block-print & silk' },
  { id: 'br4', name: 'SOLIS FOOTWEAR', origin: 'Delhi NCR', rating: 4.6, tagline: 'Ergonomic vegan leather & runners' },
  { id: 'br5', name: 'VANYAA FORM', origin: 'Hyderabad', rating: 4.7, tagline: 'Breathable linen & relaxed tailoring' },
];

const INITIAL_VENDORS = [
  {
    id: 'v1',
    storeName: 'Kora Atelier Collective',
    ownerName: 'Ananya Deshmukh',
    email: 'ananya@koraatelier.in',
    gstin: '27AABCK4921M1Z5',
    bankAccount: 'HDFC •••• 8841',
    commissionRate: 12,
    status: 'approved',
    docName: 'kora_gst_trade_license.pdf',
    totalEarnings: 148200,
    pendingPayout: 24500,
    description: 'Sustainable evening silhouettes, structured blazers, and resort staples.',
  },
  {
    id: 'v2',
    storeName: 'Nocturne & Solis Hub',
    ownerName: 'Rohan Kulkarni',
    email: 'rohan@nocturnehub.in',
    gstin: '29AAECN8102P1Z2',
    bankAccount: 'ICICI •••• 3319',
    commissionRate: 14,
    status: 'approved',
    docName: 'nocturne_incorporation_cert.pdf',
    totalEarnings: 215900,
    pendingPayout: 38900,
    description: 'High-rotation streetwear hoodies, cargo sets, and everyday footwear.',
  },
  {
    id: 'v3',
    storeName: 'Rivaaz & Vanyaa Craft',
    ownerName: 'Meera Rathore',
    email: 'meera@rivaazcraft.in',
    gstin: '08AAJCR5510K1Z9',
    bankAccount: 'AXIS •••• 9012',
    commissionRate: 10,
    status: 'approved',
    docName: 'rivaaz_artisan_msme.pdf',
    totalEarnings: 176400,
    pendingPayout: 19200,
    description: 'Hand-finished festive drapes, organza sets, and fine linen separates.',
  },
  {
    id: 'v4',
    storeName: 'Zariya Handloom & Couture',
    ownerName: 'Kabir Sen',
    email: 'kabir@zariyacouture.in',
    gstin: '19AAFCZ3019L1Z1',
    bankAccount: 'SBI •••• 5520',
    commissionRate: 15,
    status: 'pending',
    docName: 'zariya_gst_registration.pdf',
    totalEarnings: 0,
    pendingPayout: 0,
    description: 'Bespoke zari embroidery and heritage weave jackets awaiting admin verification.',
  },
];

const INITIAL_PRODUCTS = [
  {
    id: 'p1',
    title: 'Asymmetric Satin Draped Midi Dress',
    brand: 'KORA ATELIER',
    vendorId: 'v1',
    category: 'Women Edit',
    price: 2490,
    mrp: 4290,
    rating: 4.8,
    reviews: 142,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Amethyst', 'Champagne', 'Obsidian'],
    stock: 24,
    fabric: 'Fluid Matte Satin (100% Recycled Poly)',
    fit: 'Relaxed A-Line',
    isNew: true,
    isBestSeller: true,
    isFlashDeal: false,
    approved: true,
    badge: 'New Arrival',
    swatchBg: 'from-purple-600 to-indigo-900',
  },
  {
    id: 'p2',
    title: 'Heavyweight Boxy Acid-Wash Hoodie',
    brand: 'NOCTURNE LAB',
    vendorId: 'v2',
    category: 'Urban Street',
    price: 1899,
    mrp: 3199,
    rating: 4.7,
    reviews: 289,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Charcoal', 'Amber Gold', 'Ivory'],
    stock: 38,
    fabric: '460 GSM Loopback French Terry Cotton',
    fit: 'Oversized Boxy Fit',
    isNew: true,
    isBestSeller: true,
    isFlashDeal: true,
    approved: true,
    badge: 'Flash Deal',
    swatchBg: 'from-zinc-800 to-neutral-950',
  },
  {
    id: 'p3',
    title: 'Hand-Block Chanderi Silk Co-Ord Set',
    brand: 'RIVAAZ STUDIO',
    vendorId: 'v3',
    category: 'Modern Ethnic',
    price: 2799,
    mrp: 4999,
    rating: 4.9,
    reviews: 96,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Amber Gold', 'Marigold', 'Ivory'],
    stock: 15,
    fabric: 'Pure Chanderi Cotton-Silk Blend',
    fit: 'Straight Tunic & Tapered Pant',
    isNew: false,
    isBestSeller: true,
    isFlashDeal: true,
    approved: true,
    badge: 'Bestseller',
    swatchBg: 'from-amber-400 to-orange-600',
  },
  {
    id: 'p4',
    title: 'AeroStride Chunky Retro Runner',
    brand: 'SOLIS FOOTWEAR',
    vendorId: 'v2',
    category: 'Sneakers & Heels',
    price: 2299,
    mrp: 3999,
    rating: 4.6,
    reviews: 178,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: ['Ivory', 'Amethyst', 'Obsidian'],
    stock: 31,
    fabric: 'Breathable Mesh + Dual-Density EVA Sole',
    fit: 'True to Size',
    isNew: true,
    isBestSeller: false,
    isFlashDeal: true,
    approved: true,
    badge: '43% OFF',
    swatchBg: 'from-violet-500 to-fuchsia-700',
  },
  {
    id: 'p5',
    title: 'Pleated Wide-Leg Linen Trousers',
    brand: 'VANYAA FORM',
    vendorId: 'v3',
    category: 'Men Tailored',
    price: 1699,
    mrp: 2799,
    rating: 4.7,
    reviews: 114,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Ivory', 'Olive', 'Charcoal'],
    stock: 19,
    fabric: 'European Flax Linen Blend',
    fit: 'Relaxed Wide-Leg',
    isNew: false,
    isBestSeller: true,
    isFlashDeal: false,
    approved: true,
    badge: 'Tailored',
    swatchBg: 'from-stone-300 to-stone-600',
  },
  {
    id: 'p6',
    title: 'Crescent Vegan Leather Crossbody Bag',
    brand: 'KORA ATELIER',
    vendorId: 'v1',
    category: 'Bags & Eyewear',
    price: 1399,
    mrp: 2499,
    rating: 4.8,
    reviews: 205,
    sizes: ['One Size'],
    colors: ['Obsidian', 'Amber Gold', 'Amethyst'],
    stock: 42,
    fabric: 'Cactus & PU Vegan Leather + Micro-Suede Lining',
    fit: 'Adjustable Strap (18L equiv)',
    isNew: true,
    isBestSeller: true,
    isFlashDeal: true,
    approved: true,
    badge: 'Trending',
    swatchBg: 'from-purple-800 to-slate-900',
  },
  {
    id: 'p7',
    title: 'Structured Cropped Utility Overshirt',
    brand: 'NOCTURNE LAB',
    vendorId: 'v2',
    category: 'Men Tailored',
    price: 2150,
    mrp: 3499,
    rating: 4.5,
    reviews: 67,
    sizes: ['M', 'L', 'XL'],
    colors: ['Olive', 'Obsidian'],
    stock: 12,
    fabric: 'Twill Cotton Ripstop',
    fit: 'Cropped Box Fit',
    isNew: false,
    isBestSeller: false,
    isFlashDeal: true,
    approved: true,
    badge: 'Deal',
    swatchBg: 'from-emerald-700 to-teal-950',
  },
  {
    id: 'p8',
    title: 'Zari Embroidered Raw Silk Bandhgala',
    brand: 'ZARIYA COUTURE',
    vendorId: 'v4',
    category: 'Modern Ethnic',
    price: 4590,
    mrp: 6990,
    rating: 4.9,
    reviews: 18,
    sizes: ['M', 'L', 'XL'],
    colors: ['Champagne', 'Obsidian'],
    stock: 8,
    fabric: 'Handloom Mulberry Raw Silk',
    fit: 'Structured Slim',
    isNew: true,
    isBestSeller: false,
    isFlashDeal: false,
    approved: false, // Blocked from public storefront until vendor v4 is approved by Admin
    badge: 'Pending RLS Approval',
    swatchBg: 'from-amber-500 to-purple-900',
  },
];

// Curated product photography for the demo catalog. Keeping the URLs here makes
// it easy to replace them with vendor supplied images when the catalog is wired
// to persistent storage.
const PRODUCT_IMAGES = {
  p1: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85',
  p2: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85',
  p3: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85',
  p4: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85',
  p5: 'https://images.unsplash.com/photo-1506629905607-d9a9d5e9f6f7?auto=format&fit=crop&w=900&q=85',
  p6: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
  p7: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85',
  p8: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85',
};

const INITIAL_COUPONS = [
  { code: 'FIRST30', discountType: 'percent', value: 30, minOrder: 1999, maxDiscount: 1200, active: true },
  { code: 'FLAT500', discountType: 'flat', value: 500, minOrder: 1799, maxDiscount: 500, active: true },
  { code: 'VIBE20', discountType: 'percent', value: 20, minOrder: 999, maxDiscount: 800, active: true },
];

const INITIAL_ORDERS = [
  {
    id: 'VL-80492',
    date: '2026-11-24',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav.mehta@example.com',
    items: [
      { productId: 'p1', title: 'Asymmetric Satin Draped Midi Dress', brand: 'KORA ATELIER', vendorId: 'v1', size: 'M', color: 'Amethyst', qty: 1, price: 2490 },
    ],
    total: 2490,
    paymentMethod: 'Razorpay (UPI)',
    paymentStatus: 'Paid',
    status: 'Delivered',
    trackingSteps: ['Order Placed', 'Vendor Packed', 'In Transit', 'Out for Delivery', 'Delivered'],
    currentStep: 4,
  },
  {
    id: 'VL-80519',
    date: '2026-11-29',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav.mehta@example.com',
    items: [
      { productId: 'p2', title: 'Heavyweight Boxy Acid-Wash Hoodie', brand: 'NOCTURNE LAB', vendorId: 'v2', size: 'L', color: 'Amber Gold', qty: 1, price: 1899 },
    ],
    total: 1899,
    paymentMethod: 'Cash on Delivery (COD)',
    paymentStatus: 'Pending COD',
    status: 'In Transit',
    trackingSteps: ['Order Placed', 'Vendor Packed', 'In Transit', 'Out for Delivery', 'Delivered'],
    currentStep: 2,
  },
];

// ==========================================
// MAIN MARKETPLACE APPLICATION
// ==========================================
function panelFromPath(path) {
  const lastSegment = path.replace(/\/+$/, '').split('/').pop();
  if (lastSegment === 'admin') return 'admin_hub';
  if (lastSegment === 'vendor') return 'vendor_hub';
  return null;
}

function panelFromLocation() {
  const forwardedPath = new URLSearchParams(window.location.search).get('route');
  return panelFromPath(forwardedPath || window.location.pathname);
}

function appBasePath() {
  let path = window.location.pathname;
  if (/\/(admin|vendor)\/?$/.test(path)) path = path.replace(/(admin|vendor)\/?$/, '');
  else if (/\/index\.html$/.test(path)) path = path.replace(/index\.html$/, '');
  if (!path.endsWith('/')) path += '/';
  return path || '/';
}

function navigatePanel(panel, replace = false) {
  const destination = `${appBasePath()}${panel === 'admin_hub' ? 'admin' : panel === 'vendor_hub' ? 'vendor' : ''}`;
  window.history[replace ? 'replaceState' : 'pushState']({}, '', destination);
}

export default function VibeLoomMarketplace() {
  // Active Auth Role & Session State (Simulates Supabase Auth + RLS Context)
  const [storedSession] = useState(getSession);
  const [authUser, setAuthUser] = useState(storedSession.user || { id: '', name: 'Guest', email: '', role: 'guest', vendorId: '' });
  const [authToken, setAuthToken] = useState(storedSession.token);
  const [apiError, setApiError] = useState('');
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '', businessName: '', address: '', city: '', state: '', postalCode: '', taxNumber: '', role: 'customer' });

  // Active Top-Level Portal View
  const [activePortal, setActivePortal] = useState(() => panelFromLocation() || 'storefront'); // 'storefront' | 'customer_hub' | 'vendor_hub' | 'admin_hub'

  // Core Marketplace State
  const [announcements] = useState(INITIAL_ANNOUNCEMENTS);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [heroIdx, setHeroIdx] = useState(0);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [vendorDashboard, setVendorDashboard] = useState(null);
  const [adminDashboard, setAdminDashboard] = useState(null);

  // Customer Shopping State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [maxPrice, setMaxPrice] = useState(5000);
  const [minRating, setMinRating] = useState(0);
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);

  const [wishlist, setWishlist] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState(['p1', 'p2', 'p6']);

  const [cart, setCart] = useState([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [checkoutQuote, setCheckoutQuote] = useState(null);
  const [couponError, setCouponError] = useState('');

  // Checkout Modal State
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '', phone: '', addressLine: '', city: '', state: '', pincode: '',
  });
  const [orderSuccessToast, setOrderSuccessToast] = useState(null);

  // Customer Dashboard Sub-tab
  const [customerTab, setCustomerTab] = useState('orders'); // 'orders' | 'wishlist' | 'profile'
  const [actionFeedback, setActionFeedback] = useState('');

  // Vendor Dashboard State
  const [vendorTab, setVendorTab] = useState('products'); // 'products' | 'orders' | 'earnings' | 'register'
  const [newProductForm, setNewProductForm] = useState({
    title: '',
    category: 'Women Edit',
    price: '',
    mrp: '',
    stock: '20',
    fabric: '100% Organic Cotton',
    fit: 'Regular Fit',
    sizes: 'S, M, L',
    colors: 'Amethyst, Ivory',
  });
  const [vendorRegForm, setVendorRegForm] = useState({
    storeName: '',
    ownerName: '',
    email: '',
    gstin: '',
    bankAccount: '',
    description: '',
    docFileName: 'business_gst_certificate.pdf',
  });

  // Admin Dashboard State
  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'vendors' | 'products' | 'orders' | 'catalog' | 'promotions'
  const [commissionInput, setCommissionInput] = useState(12);
  const [newCouponForm, setNewCouponForm] = useState({ code: '', discountType: 'percent', value: 15, minOrder: 1499, maxDiscount: 600 });
  const [newBannerForm, setNewBannerForm] = useState({ badge: 'WEEKEND EDIT', title: '', subtitle: '', discountText: 'Extra 25% OFF', targetCategory: 'All' });
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newBrandName, setNewBrandName] = useState('');

  const loadCatalog = async () => {
    setLoadingCatalog(true);
    try {
      const results = await Promise.allSettled([
        api('/products?per_page=50', { auth: false }),
        api('/categories', { auth: false }),
        api('/latest-arrivals?per_page=8', { auth: false }),
      ]);
      const [productResult, categoryResult, arrivalsResult] = results;
      if (productResult.status === 'rejected') throw productResult.reason;
      const list = asList(unwrap(productResult.value));
      const arrivals = arrivalsResult.status === 'fulfilled' ? asList(unwrap(arrivalsResult.value)) : [];
      const arrivalIds = new Set(arrivals.map((p) => String(p.id)));
      const normalizedProducts = list.map((p) => ({ ...normalizeProduct(p), isNew: p.is_new === true || arrivalIds.has(String(p.id)) }));
      setProducts(normalizedProducts);
      setBrands([...new Map(normalizedProducts.map((p) => [p.brand, { id: p.vendorId || p.brand, name: p.brand, origin: p.vendor?.city || p.vendor?.state || 'Independent label', rating: p.rating || 0, tagline: p.vendor?.description || 'Independent marketplace designer' }])).values()]);
      setVendors([...new Map(normalizedProducts.filter((p) => p.vendorId).map((p) => [p.vendorId, normalizeVendor(p.vendor || { id: p.vendorId, business_name: p.brand, status: 'approved' })])).values()]);
      if (categoryResult.status === 'fulfilled') {
        const normalized = asList(unwrap(categoryResult.value)).map(normalizeCategory);
        setCategories(normalized);
        if (normalized.length) setNewProductForm((prev) => ({ ...prev, category: normalized.some((item) => item.name === prev.category) ? prev.category : normalized[0].name }));
      }
    } catch (error) {
      setApiError(error.message || 'Marketplace API is unavailable.');
    } finally { setLoadingCatalog(false); }
  };

  useEffect(() => {
    if (authUser.role === 'admin' || authUser.role === 'vendor') return undefined;
    let active = true;
    const timer = window.setTimeout(async () => {
      const params = new URLSearchParams({ per_page: '50' });
      const query = searchQuery.trim();
      if (query) params.set('search', query);
      const category = categories.find((item) => item.name === selectedCategory);
      if (category?.slug) params.set('category', category.slug);
      if (maxPrice < 5000) params.set('max_price', String(maxPrice));
      if (minRating > 0) params.set('min_rating', String(minRating));
      try { const result = unwrap(await api(`/products?${params}`, { auth: false })); if (active && Array.isArray(result)) setProducts(result.map(normalizeProduct)); }
      catch (error) { if (active) setApiError(error.message || 'Unable to search products.'); }
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [searchQuery, selectedCategory, maxPrice, minRating, categories, authUser.role]);

  const loadRoleData = async (user = authUser) => {
    if (!user) return;
    try {
      if (user.role === 'customer') {
        const [cartResult, orderResult, wishResult, addressResult] = await Promise.allSettled([
          api('/cart'), api('/orders'), api('/wishlist/ids'), api('/addresses'),
        ]);
        if (cartResult.status === 'fulfilled') {
          const data = unwrap(cartResult.value) || {};
          setCart((data.items || []).map((item) => {
            const rawProduct = item.product || products.find((p) => String(p.id) === String(item.product_id)) || {};
            return { productId: String(item.product_id || rawProduct.id || ''), itemId: item.id, qty: Number(item.quantity || 1), size: item.variant_size || item.product?.variant_size || '', color: item.variant_color || item.product?.variant_color || '', variantLabel: item.variant_label || '', product: rawProduct.id ? normalizeProduct(rawProduct) : null };
          }).filter((item) => item.productId && item.productId !== 'undefined'));
        }
        if (orderResult.status === 'fulfilled') setOrders(asList(unwrap(orderResult.value)).map(normalizeOrder));
        if (wishResult.status === 'fulfilled') setWishlist(asList(unwrap(wishResult.value)).map((item) => String(typeof item === 'object' ? item.product_id || item.id : item)));
        if (addressResult.status === 'fulfilled') {
          const addresses = asList(unwrap(addressResult.value));
          const address = addresses.find((item) => item.is_default) || addresses[0];
          if (address) setShippingAddress({ fullName: address.full_name || '', phone: address.phone || '', addressLine: address.address_line1 || '', city: address.city || '', state: address.state || '', pincode: address.postal_code || '' });
        }
      } else if (user.role === 'vendor') {
        const [productResult, orderResult, dashboardResult] = await Promise.all([api('/vendor/products'), api('/vendor/orders'), api('/vendor/dashboard?range=30d')]);
        setProducts(asList(unwrap(productResult)).map(normalizeProduct));
        setOrders(asList(unwrap(orderResult)).map(normalizeOrder));
        setVendorDashboard(unwrap(dashboardResult));
      } else if (user.role === 'admin') {
        const [productResult, vendorResult, orderResult, couponResult, categoryResult, dashboardResult] = await Promise.all([api('/admin/products'), api('/admin/vendors'), api('/admin/orders'), api('/admin/coupons'), api('/admin/categories'), api('/admin/dashboard')]);
        setProducts(asList(unwrap(productResult)).map(normalizeProduct));
        setVendors(asList(unwrap(vendorResult)).map(normalizeVendor));
        setOrders(asList(unwrap(orderResult)).map(normalizeOrder));
        setCoupons(asList(unwrap(couponResult)).map(normalizeCoupon));
        setCategories(asList(unwrap(categoryResult)).map(normalizeCategory));
        setAdminDashboard(unwrap(dashboardResult));
      }
    } catch (error) { setApiError(error.message || 'Could not load account data.'); }
  };

  useEffect(() => { loadCatalog(); }, []);
  useEffect(() => { if (authToken && authUser) loadRoleData(authUser); }, [authToken, authUser?.id, authUser?.role]);
  useEffect(() => {
    const syncPanelRoute = () => {
      const requestedPanel = panelFromLocation();
      if (!requestedPanel) {
        if (activePortal === 'vendor_hub' || activePortal === 'admin_hub') setActivePortal('storefront');
        return;
      }
      const requiredRole = requestedPanel === 'admin_hub' ? 'admin' : 'vendor';
      if (!authToken) {
        setActivePortal('storefront');
        setAuthForm((prev) => ({ ...prev, role: requiredRole, email: '', password: '' }));
        setAuthTab('login');
        setShowAuthModal(true);
        return;
      }
      if (authUser.role !== requiredRole) {
        navigatePanel('storefront', true);
        setActivePortal('storefront');
        setAuthForm((prev) => ({ ...prev, role: requiredRole, email: '', password: '' }));
        setAuthTab('login');
        setApiError(`Sign in with an authorized ${requiredRole} account to open this panel.`);
        setShowAuthModal(true);
        return;
      }
      setActivePortal(requestedPanel);
      if (new URLSearchParams(window.location.search).has('route')) navigatePanel(requestedPanel, true);
    };
    syncPanelRoute();
    window.addEventListener('popstate', syncPanelRoute);
    return () => window.removeEventListener('popstate', syncPanelRoute);
  }, [authToken, authUser.role, activePortal]);
  useEffect(() => {
    const expireSession = () => {
      setAuthToken(null);
      setAuthUser({ id: '', name: 'Guest', email: '', role: 'guest', vendorId: '' });
      setCart([]); setWishlist([]); setOrders([]); setActivePortal('storefront');
      setApiError('Your session expired. Please sign in again.');
      loadCatalog();
    };
    window.addEventListener('vibeloom:session-expired', expireSession);
    return () => window.removeEventListener('vibeloom:session-expired', expireSession);
  }, []);
  useEffect(() => {
    if (!authToken) return;
    api('/auth/me').then((result) => {
      const user = normalizeUser(unwrap(result));
      setAuthUser(user); saveSession({ token: authToken, user });
    }).catch((error) => {
      if (error.status === 401) { setAuthToken(null); setAuthUser({ id: '', name: 'Guest', email: '', role: 'guest', vendorId: '' }); }
    });
  }, []);

  // Helper notification banner
  const notify = (msg) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(''), 3400);
  };

  // ==========================================
  // SUPABASE ROW LEVEL SECURITY (RLS) HELPERS
  // ==========================================
  // Policy 1: Public / Customer catalog read sees ONLY approved products from approved vendors
  const publicCatalogProducts = useMemo(() => {
    if (authUser.role === 'vendor' || authUser.role === 'admin') return products;
    return products.filter((p) => p.approved);
  }, [products, vendors]);

  // Policy 2: Vendor can only publish/edit products if vendor.status === 'approved'
  const currentVendor = useMemo(
    () => vendors.find((v) => String(v.id) === String(authUser.vendorId)) || (authUser.role === 'vendor' ? { id: authUser.vendorId, storeName: authUser.vendor?.business_name || 'Your Store', status: authUser.vendor?.status || 'pending', commissionRate: 0, totalEarnings: 0, pendingPayout: 0 } : null),
    [vendors, authUser.vendorId]
  );

  const canVendorPublish = authUser.role === 'vendor' && currentVendor?.status === 'approved';

  // Filtered products for Customer Storefront
  const filteredProducts = useMemo(() => {
    return publicCatalogProducts.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === 'All' ||
        selectedCategory === 'New Arrivals' && item.isNew ||
        selectedCategory === 'Special Discounts' && item.isFlashDeal ||
        item.category === selectedCategory;
      const matchesBrand = selectedBrand === 'All' || item.brand === selectedBrand;
      const matchesSize = selectedSize === 'All' || item.sizes.includes(selectedSize);
      const matchesColor = selectedColor === 'All' || item.colors.includes(selectedColor);
      const matchesPrice = item.price <= maxPrice;
      const matchesRating = item.rating >= minRating;
      return (
        matchesSearch &&
        matchesCat &&
        matchesBrand &&
        matchesSize &&
        matchesColor &&
        matchesPrice &&
        matchesRating
      );
    });
  }, [
    publicCatalogProducts,
    searchQuery,
    selectedCategory,
    selectedBrand,
    selectedSize,
    selectedColor,
    maxPrice,
    minRating,
  ]);

  // Cart Totals & Coupon Calculation
  const cartDetailed = useMemo(() => {
    return cart
      .map((c) => {
        const direct = products.find((p) => String(p.id) === String(c.productId));
        const parent = direct || products.find((p) => p.variantOptions?.some((option) => option.id === String(c.productId)));
        const option = parent?.variantOptions?.find((item) => item.id === String(c.productId));
        const prod = parent && option ? { ...parent, price: option.price, stock: option.stock, variant_size: option.size, variant_color: option.color } : parent || c.product;
        if (!prod) return null;
        return { ...c, product: prod, size: c.size || prod.variant_size || '', color: c.color || prod.variant_color || '', lineTotal: prod.price * c.qty };
      })
      .filter(Boolean);
  }, [cart, products]);

  const subtotal = useMemo(
    () => cartDetailed.reduce((sum, row) => sum + row.lineTotal, 0),
    [cartDetailed]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal < appliedCoupon.minOrder) return 0;
    if (appliedCoupon.discountType === 'flat') {
      return Math.min(appliedCoupon.value, subtotal);
    }
    const raw = Math.round((subtotal * appliedCoupon.value) / 100);
    return Math.min(raw, appliedCoupon.maxDiscount || raw);
  }, [appliedCoupon, subtotal]);

  const deliveryFee = subtotal === 0 || subtotal >= 1499 ? 0 : 99;
  const quoteTotals = checkoutQuote ? readQuoteTotals(checkoutQuote) : null;
  const displaySubtotal = quoteTotals?.subtotal ?? subtotal;
  const displayDiscount = quoteTotals?.discount ?? discountAmount;
  const displayDelivery = quoteTotals?.delivery ?? deliveryFee;
  const displayTax = quoteTotals?.tax ?? 0;
  const finalPayable = quoteTotals?.total ?? Math.max(0, subtotal - discountAmount + deliveryFee);

  useEffect(() => {
    if (!authToken || authUser.role !== 'customer' || cart.length === 0) { setCheckoutQuote(null); return undefined; }
    let active = true;
    const params = new URLSearchParams();
    if (appliedCoupon?.code) params.set('coupon_code', appliedCoupon.code);
    const query = params.toString();
    api(`/checkout${query ? `?${query}` : ''}`).then((result) => { if (active) setCheckoutQuote(unwrap(result)); })
      .catch(() => { if (active) setCheckoutQuote(null); });
    return () => { active = false; };
  }, [authToken, authUser.role, cart, appliedCoupon]);

  // ==========================================
  // CUSTOMER ACTIONS
  // ==========================================
  const trackViewed = (productId) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  };

  const toggleWishlist = async (productId) => {
    if (!authToken || authUser.role !== 'customer') { switchRole('customer'); notify('Sign in as a customer to use your wishlist'); return; }
    try {
      const exists = wishlist.includes(String(productId));
      if (exists) await api(`/wishlist/${productId}`, { method: 'DELETE' });
      else await api('/wishlist', { method: 'POST', body: { product_id: Number(productId) } });
      setWishlist((prev) => exists ? prev.filter((id) => id !== String(productId)) : [...prev, String(productId)]);
      notify(exists ? 'Removed from Wishlist' : 'Saved to Wishlist ❤️');
    } catch (error) { notify(error.message); }
  };

  const toggleCompare = (productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) {
        notify('You can compare up to 3 fashion items side-by-side');
        return prev;
      }
      notify('Added to Style Comparison');
      return [...prev, productId];
    });
  };

  const addToCart = async (product, size = null, color = null) => {
    if (!authToken || authUser.role !== 'customer') { setShowAuthModal(true); notify('Sign in as a customer before adding items to your bag'); return; }
    const chosenSize = size || product.sizes[0] || 'M';
    const chosenColor = color || product.colors[0] || 'Standard';
    const selectedOption = (product.variantOptions || []).find((option) =>
      (!option.size || option.size === chosenSize) && (!option.color || option.color === chosenColor)
    );
    const productId = selectedOption?.id || product.id;
    if (selectedOption && selectedOption.stock <= 0) { notify('That size and colour are currently out of stock.'); return; }
    try {
      await api('/cart/items', { method: 'POST', body: { product_id: Number(productId), quantity: 1 } });
      await loadRoleData(authUser);
      trackViewed(product.id);
      notify(`Added "${product.title}"${chosenSize ? ` (${chosenSize}${chosenColor ? `, ${chosenColor}` : ''})` : ''} to Bag`);
    } catch (error) { notify(error.message); }
  };

  const updateCartQty = async (row, delta) => {
    if (!row?.itemId) return;
    const nextQty = row.qty + delta;
    try {
      if (nextQty <= 0) await api(`/cart/items/${row.itemId}`, { method: 'DELETE' });
      else await api(`/cart/items/${row.itemId}`, { method: 'PUT', body: { quantity: nextQty } });
      await loadRoleData(authUser);
    } catch (error) { notify(error.message); }
  };

  const handleApplyCoupon = async (codeOverride = null) => {
    const codeToCheck = (codeOverride || couponInput).trim().toUpperCase();
    if (!authToken || authUser.role !== 'customer' || !codeToCheck) { setCouponError('Sign in as a customer and enter a coupon code first.'); return; }
    try {
      const preview = unwrap(await api(`/checkout?coupon_code=${encodeURIComponent(codeToCheck)}`));
      if (!preview.coupon) throw new Error('Coupon is not valid for this bag.');
      const coupon = preview.coupon;
      setCouponError(''); setCheckoutQuote(preview); setAppliedCoupon({ code: coupon.code || codeToCheck, discountType: coupon.type === 'fixed' ? 'flat' : 'percent', value: Number(coupon.value || 0), minOrder: Number(coupon.min_order_amount || 0), maxDiscount: Number(coupon.max_discount || 0) });
      setCouponInput(coupon.code || codeToCheck); notify(`Coupon ${coupon.code || codeToCheck} applied`);
    } catch (error) { setCouponError(error.message); setAppliedCoupon(null); }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartDetailed.length === 0 || isPlacingOrder) return;
    setIsPlacingOrder(true);
    try {
      const addressPayload = {
        full_name: shippingAddress.fullName, phone: shippingAddress.phone,
        address_line1: shippingAddress.addressLine, city: shippingAddress.city,
        state: shippingAddress.state, postal_code: shippingAddress.pincode,
        country: 'India', is_default: true,
      };
      const knownAddresses = unwrap(await api('/addresses'));
      let address = Array.isArray(knownAddresses) ? knownAddresses.find((item) => item.address_line1 === shippingAddress.addressLine && item.city === shippingAddress.city && item.postal_code === shippingAddress.pincode) : null;
      if (!address) address = unwrap(await api('/addresses', { method: 'POST', body: addressPayload }));
      const coupon_code = appliedCoupon?.code || undefined;
      const previewParams = new URLSearchParams({ address_id: String(address.id) });
      if (coupon_code) previewParams.set('coupon_code', coupon_code);
      const quote = unwrap(await api(`/checkout?${previewParams}`));
      if (!quote.can_place_order) { notify('Please review your address and bag before placing the order.'); return; }
      setCheckoutQuote(quote);
      const result = await api('/orders', { method: 'POST', body: { address_id: address.id, payment_method: 'cod', coupon_code } });
      const newOrder = normalizeOrder(unwrap(result));
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setAppliedCoupon(null);
      setShowCheckoutModal(false);
      setShowCartDrawer(false);
      setOrderSuccessToast(newOrder);
      setActivePortal('customer_hub');
      setCustomerTab('orders');
      notify(`Order ${newOrder.id} confirmed!`);
      loadRoleData(authUser);
    } catch (error) {
      if (!error.status || error.status >= 500) {
        try { await loadRoleData(authUser); } catch { /* keep the existing bag for review */ }
        notify('Order status could not be confirmed. Check your order history before trying again.');
      } else notify(error.message);
    } finally { setIsPlacingOrder(false); }
  };

  const handleCancelOrder = async (orderId) => {
    try { await api(`/orders/${orderId}/cancel`, { method: 'POST', body: { reason: 'Customer requested cancellation' } }); await loadRoleData(authUser); notify(`Order ${orderId} has been cancelled`); }
    catch (error) { notify(error.message); }
  };

  const handleReturnOrder = async (orderId, line) => {
    if (!line?.orderItemId) { notify('Order line details are not available. Refresh your orders and retry.'); return; }
    try { await api('/returns', { method: 'POST', body: { order_item_id: Number(line.orderItemId), reason: 'Customer requested return' } }); await loadRoleData(authUser); notify(`Return request submitted for ${line.title}`); }
    catch (error) { notify(error.message); }
  };

  const openInvoice = async (orderId, admin = false) => {
    try {
      const invoice = await api(`${admin ? '/admin' : ''}/orders/${orderId}/invoice`, { file: true });
      const url = URL.createObjectURL(invoice);
      const tab = window.open(url, '_blank', 'noopener,noreferrer');
      if (!tab) { URL.revokeObjectURL(url); notify('Allow pop-ups to open the invoice.'); return; }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) { notify(error.message); }
  };

  // ==========================================
  // VENDOR ACTIONS (RLS ENFORCED)
  // ==========================================
  const handleVendorAddProduct = async (e) => {
    e.preventDefault();
    if (!canVendorPublish) {
      notify('RLS Blocked: Only Admin-approved vendors can publish products to the marketplace.');
      return;
    }
    const priceNum = Number(newProductForm.price);
    const mrpNum = Number(newProductForm.mrp) || Math.round(priceNum * 1.45);
    if (!newProductForm.title.trim() || !priceNum) return;

    const category = categories.find((item) => item.name === newProductForm.category) || categories[0];
    const sizes = newProductForm.sizes.split(',').map((item) => item.trim()).filter(Boolean);
    const colors = newProductForm.colors.split(',').map((item) => item.trim()).filter(Boolean);
    const variantGroup = `vibeloom-${Date.now()}`;
    try {
    if (!category?.id) throw new Error('Choose an available category first.');
    const options = (sizes.length ? sizes : ['']).flatMap((size) => (colors.length ? colors : ['']).map((color) => ({ size, color })));
    for (let index = 0; index < options.length; index += 1) {
      const option = options[index];
      await api('/vendor/products', { method: 'POST', body: {
        category_id: Number(category.id), name: newProductForm.title.trim(),
        sku: `VL-${Date.now()}-${index + 1}`, variant_group: options.length > 1 ? variantGroup : null,
        ...(option.size ? { variant_size: option.size } : {}), ...(option.color ? { variant_color: option.color } : {}),
        description: `${newProductForm.fabric}. ${newProductForm.fit}.`,
        price: priceNum, compare_at_price: mrpNum, stock: Number(newProductForm.stock) || 10, is_active: true,
      } });
    }
    await loadRoleData(authUser);
    setNewProductForm({
      title: '', category: 'Women Edit', price: '', mrp: '', stock: '20', fabric: '100% Organic Cotton', fit: 'Regular Fit', sizes: 'S, M, L', colors: 'Amethyst, Ivory',
    });
    notify(`${options.length} product option${options.length === 1 ? '' : 's'} submitted for approval.`);
    } catch (error) { notify(error.message); }
  };

  const handleVendorStockChange = async (productId, nextStock) => {
    try { await api(`/vendor/products/${productId}`, { method: 'PATCH', body: { stock: Math.max(0, Number(nextStock)) } }); setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, Number(nextStock)) } : p))); notify('Inventory stock updated'); }
    catch (error) { notify(error.message); }
  };

  const handleVendorOrderStatus = async (order, status) => {
    const body = { status };
    if (status === 'shipped') {
      const trackingNumber = window.prompt('Enter the shipment tracking number:');
      if (!trackingNumber?.trim()) return;
      const carrier = window.prompt('Enter the carrier name:') || '';
      body.tracking_number = trackingNumber.trim();
      if (carrier.trim()) body.carrier = carrier.trim();
    }
    try {
      await api(`/vendor/orders/${order.id}/status`, { method: 'PATCH', body });
      await loadRoleData(authUser);
      notify(`Order ${order.id} marked ${status}.`);
    } catch (error) { notify(error.message); }
  };

  const handleVendorRegistrationSubmit = (e) => {
    e.preventDefault();
    if (!vendorRegForm.storeName.trim() || !vendorRegForm.ownerName.trim()) return;
    const newVendorId = `v-${Date.now()}`;
    const newVendor = {
      id: newVendorId,
      storeName: vendorRegForm.storeName.trim(),
      ownerName: vendorRegForm.ownerName.trim(),
      email: vendorRegForm.email || 'vendor@studio.in',
      gstin: vendorRegForm.gstin || '27AABCV9000K1Z1',
      bankAccount: vendorRegForm.bankAccount || 'HDFC •••• 1024',
      commissionRate: commissionInput,
      status: 'pending',
      docName: vendorRegForm.docFileName || 'gst_certificate.pdf',
      totalEarnings: 0,
      pendingPayout: 0,
      description: vendorRegForm.description || 'Independent fashion label awaiting approval.',
    };
    setVendors((prev) => [...prev, newVendor]);
    setAuthUser((prev) => ({ ...prev, role: 'vendor', vendorId: newVendorId, name: newVendor.ownerName }));
    setVendorTab('products');
    notify(`Application submitted for "${newVendor.storeName}". Status: Pending Admin Approval.`);
  };

  // ==========================================
  // ADMIN ACTIONS
  // ==========================================
  const handleVendorApproval = async (vendorId, status) => {
    try { await api(`/admin/vendors/${vendorId}/${status === 'approved' ? 'approve' : 'reject'}`, { method: 'PATCH', ...(status === 'rejected' ? { body: { reason: 'Does not meet marketplace requirements' } } : {}) }); await loadRoleData(authUser); notify(`Vendor marked as ${status.toUpperCase()}`); }
    catch (error) { notify(error.message); }
  };

  const toggleProductApproval = async (productId) => {
    const product = products.find((item) => item.id === productId);
    try {
      if (product?.approved) await api(`/admin/products/${productId}`, { method: 'PATCH', body: { is_active: false } });
      else await api(`/admin/products/${productId}/approve`, { method: 'PATCH' });
      await loadRoleData(authUser); notify('Product visibility updated');
    }
    catch (error) { notify(error.message); }
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    if (!newCouponForm.code.trim()) return;
    try { await api('/admin/coupons', { method: 'POST', body: { code: newCouponForm.code.trim().toUpperCase(), type: newCouponForm.discountType === 'flat' ? 'fixed' : newCouponForm.discountType, value: Number(newCouponForm.value), min_order_amount: Number(newCouponForm.minOrder), max_discount: Number(newCouponForm.maxDiscount), is_active: true } }); await loadRoleData(authUser); setNewCouponForm({ code: '', discountType: 'percent', value: 15, minOrder: 1499, maxDiscount: 600 }); notify('Promotional coupon created'); }
    catch (error) { notify(error.message); }
  };

  const handleAddBanner = (e) => {
    e.preventDefault();
    if (!newBannerForm.title.trim()) return;
    setBanners((prev) => [
      {
        id: `b-${Date.now()}`,
        badge: newBannerForm.badge || 'FEATURED DROP',
        title: newBannerForm.title.trim(),
        subtitle: newBannerForm.subtitle.trim() || 'Curated styles live on VIBE // LOOM.',
        cta: 'Shop Now',
        discountText: newBannerForm.discountText || 'Special Offer',
        bgGradient: 'from-[#6C3CE9] via-[#451E9E] to-[#1E1B2E]',
        accentColor: '#FFB547',
        active: true,
        targetCategory: newBannerForm.targetCategory,
      },
      ...prev,
    ]);
    setNewBannerForm({ badge: 'WEEKEND EDIT', title: '', subtitle: '', discountText: 'Extra 25% OFF', targetCategory: 'All' });
    notify('Hero promotional banner published');
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try { await api('/admin/categories', { method: 'POST', body: { name: newCategoryName.trim(), is_active: true, sort_order: categories.length } }); await loadRoleData(authUser); setNewCategoryName(''); notify('Category added to storefront'); }
    catch (error) { notify(error.message); }
  };

  const handleAddBrand = (e) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    setBrands((prev) => [
      ...prev,
      {
        id: `br-${Date.now()}`,
        name: newBrandName.trim().toUpperCase(),
        origin: 'India',
        rating: 4.7,
        tagline: 'Verified marketplace brand partner',
      },
    ]);
    setNewBrandName('');
    notify('Brand added to marketplace');
  };

  // Switch role helper (simulates Supabase Auth session & RLS role)
  const switchRole = (role) => {
    setAuthForm((prev) => ({ ...prev, role }));
    setAuthTab('login');
    setApiError('');
    setShowAuthModal(true);
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    try {
      const panel = authForm.role === 'admin' ? 'admin' : authForm.role === 'vendor' ? 'vendor' : 'website';
      const path = authTab === 'login' ? '/auth/login' : authForm.role === 'vendor' ? '/auth/vendor/register' : '/auth/register';
      const body = authTab === 'login'
        ? { email: authForm.email, password: authForm.password, panel }
        : authForm.role === 'vendor'
          ? { first_name: authForm.name.trim().split(/\s+/)[0], last_name: authForm.name.trim().split(/\s+/).slice(1).join(' ') || '-', email: authForm.email, phone: authForm.phone, password: authForm.password, password_confirmation: authForm.password, business_name: authForm.businessName.trim(), business_phone: authForm.phone, tax_number: authForm.taxNumber.trim() || undefined, address_line: authForm.address.trim(), city: authForm.city.trim(), state: authForm.state.trim(), postal_code: authForm.postalCode.trim() }
          : { first_name: authForm.name.trim().split(/\s+/)[0], last_name: authForm.name.trim().split(/\s+/).slice(1).join(' ') || '-', email: authForm.email, phone: authForm.phone, password: authForm.password, password_confirmation: authForm.password };
      const result = await api(path, { method: 'POST', body, auth: false });
      if (authTab !== 'login') {
        notify(authForm.role === 'vendor' ? 'Vendor application submitted. Sign in after admin approval.' : 'Account created. Sign in to continue.');
        setAuthTab('login');
        return;
      }
      const user = normalizeUser(result.user || unwrap(result).user);
      if (!result.token) throw new Error('The sign-in response did not include an access token.');
      saveSession({ token: result.token, user });
      setAuthToken(result.token);
      setAuthUser(user);
      setActivePortal(user.role === 'vendor' ? 'vendor_hub' : user.role === 'admin' ? 'admin_hub' : 'storefront');
      navigatePanel(user.role === 'vendor' ? 'vendor_hub' : user.role === 'admin' ? 'admin_hub' : 'storefront');
      setShowAuthModal(false);
      setAuthForm((prev) => ({ ...prev, password: '' }));
      notify(`Signed in as ${user.name}`);
    } catch (error) { setApiError(error.message || 'Unable to sign in.'); }
  };

  const handleLogout = async () => {
    try { if (authToken) await api('/auth/logout', { method: 'POST' }); } catch { /* local session is still cleared */ }
    clearSession(); setAuthToken(null); setAuthUser({ id: '', name: 'Guest', email: '', role: 'guest', vendorId: '' });
    setActivePortal('storefront'); navigatePanel('storefront'); setCart([]); setWishlist([]); setOrders([]); setCoupons([]); notify('Signed out'); loadCatalog();
  };

  // Derived collections for Storefront sections
  const newArrivals = publicCatalogProducts.filter((p) => p.isNew);
  const bestSellers = publicCatalogProducts.filter((p) => p.isBestSeller);
  const flashDeals = publicCatalogProducts.filter((p) => p.isFlashDeal);
  const approvedVendors = vendors.filter((v) => v.status === 'approved');
  const activeBanners = banners.filter((b) => b.active);
  const currentBanner = activeBanners[heroIdx % Math.max(1, activeBanners.length)] || banners[0];

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-[#FBF9F6] text-[#28231F] font-sans flex flex-col">
      {apiError && <div role="status" className="mx-auto mt-3 w-full max-w-7xl px-4"><div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{apiError}</div></div>}
      {loadingCatalog && <div className="mx-auto mt-2 w-full max-w-7xl px-4 text-xs text-gray-500">Loading live products…</div>}
      {/* Toast Notification */}
      {actionFeedback && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#222222] text-white px-4 py-3 rounded-xl shadow-xl border border-[#6C3CE9]/50 flex items-center gap-2.5 text-sm font-medium animate-fade-in">
          <Sparkles className="w-4 h-4 text-[#FFB547] shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* ==========================================
          1. TOP ANNOUNCEMENT BAR + RLS ROLE SANDBOX
      ========================================== */}
      <div className="bg-[#222222] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTickerIdx((i) => (i - 1 + announcements.length) % announcements.length)}
              className="p-1 hover:text-[#FFB547]"
              aria-label="Previous announcement"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-medium tracking-wide text-[#FAF9FC]">
              {announcements[tickerIdx]}
            </span>
            <button
              onClick={() => setTickerIdx((i) => (i + 1) % announcements.length)}
              className="p-1 hover:text-[#FFB547]"
              aria-label="Next announcement"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-gray-200">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FFB547]" />
            <span>{authToken ? `Connected: ${authUser.role}` : 'Marketplace API'}</span>
            {authToken && <button onClick={handleLogout} className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 font-semibold">Sign out</button>}
          </div>
        </div>
      </div>

      {/* ==========================================
          2. LOGO, SEARCH BAR, ACCOUNT, WISHLIST & CART
      ========================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#EEE7DE] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => {
              setActivePortal('storefront');
              navigatePanel('storefront');
              setSelectedCategory('All');
              setSelectedBrand('All');
              setSearchQuery('');
            }}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <img src="./vibeloom-mark.svg" alt="" className="w-10 h-10 rounded-xl shadow-md shadow-[#6C3CE9]/25" />
            <div>
              <div className="font-black text-xl tracking-tight text-[#222222] leading-none">
                VIBE <span className="text-[#6C3CE9]">//</span> LOOM
              </div>
            </div>
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activePortal !== 'storefront') { setActivePortal('storefront'); navigatePanel('storefront'); }
              }}
              placeholder="Search styles, designers, linen co-ords, sneakers..."
              className="w-full pl-10 pr-9 py-2.5 bg-[#FAF9FC] border border-purple-100 rounded-full text-sm focus:outline-none focus:border-[#6C3CE9] focus:ring-2 focus:ring-[#6C3CE9]/15"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Compare Trigger */}
            <button
              onClick={() => setShowCompareModal(true)}
              className="relative p-2.5 rounded-full bg-[#FAF9FC] hover:bg-purple-50 text-[#222222] border border-purple-100 transition"
              title="Compare Products"
            >
              <Scale className="w-4 h-4 text-[#6C3CE9]" />
              {compareIds.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFB547] text-[#222222] text-[10px] font-bold flex items-center justify-center">
                  {compareIds.length}
                </span>
              )}
            </button>

            {/* Wishlist Trigger */}
            <button
              onClick={() => {
                if (authToken && authUser.role === 'customer') {
                  setActivePortal('customer_hub');
                  setCustomerTab('wishlist');
                } else switchRole('customer');
              }}
              className="relative p-2.5 rounded-full bg-[#FAF9FC] hover:bg-purple-50 text-[#222222] border border-purple-100 transition"
              title="Wishlist"
            >
              <Heart className="w-4 h-4 text-rose-500" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#6C3CE9] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Account / Customer Hub */}
            <button
              onClick={() => authToken ? (setActivePortal(authUser.role === 'vendor' ? 'vendor_hub' : authUser.role === 'admin' ? 'admin_hub' : 'customer_hub'), setCustomerTab('orders')) : switchRole('customer')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FAF9FC] hover:bg-purple-50 border border-purple-100 text-xs font-semibold transition"
            >
              <User className="w-4 h-4 text-[#6C3CE9]" />
              <span className="hidden md:inline">{authUser.name.split(' ')[0]}</span>
            </button>

            {/* Cart Bag */}
            <button
              onClick={() => setShowCartDrawer(true)}
              className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#6C3CE9] hover:bg-[#582BD1] text-white text-xs font-bold shadow-md shadow-[#6C3CE9]/25 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag</span>
              <span className="bg-[#FFB547] text-[#222222] px-1.5 py-0.2 rounded-full text-[11px] font-black">
                {cart.reduce((s, i) => s + i.qty, 0)}
              </span>
            </button>
          </div>
        </div>

        {/* ==========================================
            3. MEGA NAVIGATION MENU
        ========================================== */}
        <nav
          className="border-t border-purple-50 bg-white relative"
          onMouseLeave={() => setActiveMegaMenu(null)}
        >
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between overflow-x-auto">
            <div className="flex items-center gap-6 py-2.5 text-xs font-bold tracking-wide">
              {[
                { label: 'NEW ARRIVALS', cat: 'New Arrivals', cols: ['Draped Midi Dresses', 'Boxy Streetwear', 'Silk Co-Ords', 'Retro Runners'] },
                { label: 'WOMEN EDIT', cat: 'Women Edit', cols: ['Evening & Resort', 'Co-Ord Sets', 'Linen Separates', 'Festive Drapes'] },
                { label: 'MEN TAILORED', cat: 'Men Tailored', cols: ['Wide-Leg Trousers', 'Utility Overshirts', 'Bandhgalas', 'Relaxed Tees'] },
                { label: 'MODERN ETHNIC', cat: 'Modern Ethnic', cols: ['Chanderi Silks', 'Hand-Block Prints', 'Embroidered Jackets', 'Festive Kurtas'] },
                { label: 'FOOTWEAR & BAGS', cat: 'Sneakers & Heels', cols: ['Chunky Runners', 'Vegan Crossbodies', 'Strappy Heels', 'Weekender Totes'] },
                { label: 'SPECIAL DISCOUNTS', cat: 'Special Discounts', cols: ['Up to 45% OFF', 'Flat ₹500 Off Deals', 'First-Order 30% Off', 'Bundle Offers'] },
              ].map((nav) => (
                <div
                  key={nav.label}
                  onMouseEnter={() => setActiveMegaMenu(nav)}
                  className="shrink-0"
                >
                  <button
                    onClick={() => {
                      setActivePortal('storefront');
                      navigatePanel('storefront');
                      setSelectedCategory(nav.cat);
                    }}
                    className={`flex items-center gap-1 py-1 border-b-2 transition ${
                      selectedCategory === nav.cat && activePortal === 'storefront'
                        ? 'border-[#6C3CE9] text-[#6C3CE9]'
                        : 'border-transparent text-[#222222] hover:text-[#6C3CE9]'
                    }`}
                  >
                    <span>{nav.label}</span>
                    <ChevronDown className="w-3 h-3 opacity-60" />
                  </button>
                </div>
              ))}
            </div>

          </div>

          {/* Mega Menu Dropdown Panel */}
          {activeMegaMenu && activePortal === 'storefront' && (
            <div className="absolute left-0 right-0 bg-white border-b border-purple-100 shadow-xl z-30">
              <div className="max-w-7xl mx-auto px-6 py-5 grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-2">
                  <p className="text-[11px] uppercase tracking-wider font-bold text-[#6C3CE9] mb-2">
                    Curated in {activeMegaMenu.label}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {activeMegaMenu.cols.map((sub) => (
                      <button
                        key={sub}
                        onClick={() => {
                          setSelectedCategory(activeMegaMenu.cat);
                          setSearchQuery(sub.split(' ')[0]);
                          setActiveMegaMenu(null);
                        }}
                        className="text-left text-sm text-gray-700 hover:text-[#6C3CE9] font-medium py-1"
                      >
                        → {sub}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 bg-gradient-to-r from-[#6C3CE9] to-[#8E65FF] rounded-2xl p-4 text-white flex items-center justify-between">
                  <div>
                    <span className="inline-block bg-[#FFB547] text-[#222222] text-[10px] font-black px-2 py-0.5 rounded-full mb-1.5">
                      MEMBER PERK
                    </span>
                    <h4 className="font-bold text-base">Find your next favorite</h4>
                    <p className="text-xs text-purple-100 mt-0.5">Explore current styles from marketplace vendors.</p>
                  </div>
                  <Sparkles className="w-10 h-10 text-[#FFB547] shrink-0" />
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* ==========================================
          PORTAL 1: CUSTOMER STOREFRONT (HOMEPAGE + CATALOG)
      ========================================== */}
      {activePortal === 'storefront' && (
        <main className="flex-1">
          {/* 4. HERO PROMOTIONAL SLIDER */}
          <section className="max-w-7xl mx-auto px-4 pt-5">
            <div
              className="relative isolate min-h-[440px] sm:min-h-[460px] overflow-hidden rounded-[28px] bg-[#E9DDCE] text-[#28231F] shadow-[0_18px_45px_-28px_rgba(56,39,22,0.42)]"
            >
              <img
                src={currentBanner.image || '/images/vibeloom-editorial-hero.jpg'}
                alt="Models wearing contemporary ivory and linen fashion in a sunlit courtyard"
                className="absolute inset-0 z-0 h-full w-full object-cover object-[58%_center]"
              />
              <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#F4EADF]/95 via-[#F4EADF]/78 to-transparent sm:via-[#F4EADF]/58" />
              <div className="relative z-10 flex min-h-[440px] sm:min-h-[460px] items-center px-6 py-10 sm:px-12 lg:px-14">
              <div className="max-w-[560px]">
                <div className="inline-flex items-center gap-2 bg-white/65 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide text-[#8A3E14] mb-4">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{currentBanner.badge}</span>
                  <span>•</span>
                  <span>{currentBanner.discountText}</span>
                </div>
                <h1 className="font-serif text-[2.6rem] sm:text-[3.3rem] lg:text-[3.6rem] font-semibold tracking-[-0.035em] leading-[1.02] text-[#2B211B]">
                  {currentBanner.title}
                </h1>
                <p className="text-sm sm:text-base text-[#45382E] mt-4 max-w-lg leading-relaxed">
                  {currentBanner.subtitle}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      setSelectedCategory(currentBanner.targetCategory || 'All');
                      document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-6 py-3 rounded-full bg-[#79320B] hover:bg-[#642806] text-white font-bold text-sm shadow-md transition"
                  >
                    {currentBanner.cta || 'Shop Collection'}
                  </button>
                  <button
                    onClick={() => setShowCompareModal(true)}
                    className="px-5 py-3 rounded-full border border-[#79320B]/45 bg-white/45 hover:bg-white/70 text-[#5E2B12] font-semibold text-sm flex items-center gap-2 transition"
                  >
                    <Scale className="w-4 h-4 text-[#79320B]" />
                    Compare Styles ({compareIds.length})
                  </button>
                </div>
              </div>

              </div>
              {/* Slider Arrows & Dots */}
              {activeBanners.length > 1 && (
                <div className="absolute inset-x-6 bottom-5 sm:inset-x-12 z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {activeBanners.map((b, idx) => (
                      <button
                        key={b.id}
                        onClick={() => setHeroIdx(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === heroIdx % activeBanners.length ? 'w-7 bg-[#79320B]' : 'w-2 bg-[#79320B]/30'
                        }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setHeroIdx((i) => (i - 1 + activeBanners.length) % activeBanners.length)}
                      className="p-2.5 rounded-full bg-white/80 hover:bg-white text-[#28231F] shadow-sm"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setHeroIdx((i) => (i + 1) % activeBanners.length)}
                      className="p-2.5 rounded-full bg-white/80 hover:bg-white text-[#28231F] shadow-sm"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Decorative Glow */}
              <div className="hidden md:block absolute right-8 lg:right-10 top-1/2 -translate-y-1/2 bg-[#F8F3ED]/85 backdrop-blur-md border border-white/70 rounded-2xl p-5 w-60 shadow-lg">
                <span className="text-[11px] uppercase tracking-widest text-[#79320B] font-bold">
                  Live Marketplace
                </span>
                <div className="text-3xl font-black mt-1 text-[#28231F]">{publicCatalogProducts.length} Styles</div>
                <p className="text-xs text-[#57483B] mt-1">
                  From {approvedVendors.length} RLS-verified independent vendors
                </p>
                <div className="mt-3 pt-3 border-t border-[#D9CABB] w-full flex items-center justify-between text-xs">
                  <span>Cash on Delivery</span>
                  <span className="text-[#79320B] font-bold">Easy Returns</span>
                </div>
              </div>
            </div>
          </section>

          {/* 5. SHOP BY CATEGORY */}
          <section className="max-w-7xl mx-auto px-4 mt-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#28231F]">Shop by Category</h2>
                <p className="text-xs text-gray-500">Tap a category card to filter live multi-vendor inventory</p>
              </div>
              {selectedCategory !== 'All' && (
                <button
                  onClick={() => setSelectedCategory('All')}
                  className="text-xs font-bold text-[#6C3CE9] hover:underline"
                >
                  Clear Filter ({selectedCategory})
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {categories.map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(active ? 'All' : cat.name);
                      document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group min-h-[128px] rounded-2xl p-4 text-left border transition ${
                      active
                        ? 'bg-[#F1E4D6] text-[#28231F] border-[#9D5A31] shadow-sm'
                        : 'bg-white text-[#28231F] border-[#E9E3DC] hover:border-[#B67B54] hover:-translate-y-0.5 hover:shadow-sm'
                    }`}
                  >
                    <Sparkles className={`w-5 h-5 mb-4 ${active ? 'text-[#79320B]' : 'text-[#39332D]'}`} />
                    <div className="font-bold text-sm">{cat.name}</div>
                    <div className={`text-xs mt-1 ${active ? 'text-[#71543F]' : 'text-gray-500'}`}>
                      {publicCatalogProducts.filter((product) => product.category?.toLowerCase().includes(cat.name.split(' ')[0].toLowerCase())).length}+ items
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 6. TRENDING BRANDS */}
          <section className="max-w-7xl mx-auto px-4 mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">Trending Brands</h2>
              {selectedBrand !== 'All' && (
                <button
                  onClick={() => setSelectedBrand('All')}
                  className="text-xs font-bold text-[#6C3CE9] hover:underline"
                >
                  Reset Brand ({selectedBrand})
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {brands.map((br) => {
                const isSelected = selectedBrand === br.name;
                return (
                  <button
                    key={br.id}
                    onClick={() => {
                      setSelectedBrand(isSelected ? 'All' : br.name);
                      document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`rounded-2xl p-4 text-left border transition ${
                      isSelected
                        ? 'border-[#6C3CE9] bg-purple-50/70 ring-2 ring-[#6C3CE9]/20'
                        : 'border-purple-100 bg-white hover:border-[#6C3CE9]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm tracking-wide text-[#222222]">{br.name}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold bg-[#FAF9FC] px-2 py-0.5 rounded-full text-[#222222]">
                        <Star className="w-3 h-3 fill-[#FFB547] text-[#FFB547]" />
                        {br.rating}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{br.tagline}</p>
                    <div className="text-[11px] font-semibold text-[#6C3CE9] mt-2.5">
                      {br.origin} • {isSelected ? 'Filtering Active' : 'Filter Brand →'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 7. NEW ARRIVALS & 9. SPECIAL DISCOUNTS HIGHLIGHTS */}
          <section className="max-w-7xl mx-auto px-4 mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* New Arrivals Strip */}
            <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#6C3CE9]">
                    Freshly Dropped
                  </span>
                  <h3 className="text-lg font-black">New Arrivals</h3>
                </div>
                <button
                  onClick={() => setSelectedCategory('New Arrivals')}
                  className="text-xs font-bold text-[#6C3CE9] hover:underline"
                >
                  View All ({newArrivals.length})
                </button>
              </div>
              <div className="space-y-3">
                {newArrivals.slice(0, 3).map((item) => (
                  <ProductRowCard
                    key={item.id}
                    product={item}
                    onAdd={() => addToCart(item)}
                    onWish={() => toggleWishlist(item.id)}
                    isWished={wishlist.includes(item.id)}
                  />
                ))}
              </div>
            </div>

            {/* Special Discounts / Flash Deals Strip */}
            <div className="bg-gradient-to-br from-[#222222] to-[#3A2275] text-white rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-[#FFB547]">
                    <Clock className="w-3.5 h-3.5" /> Limited Time Markdowns
                  </span>
                  <h3 className="text-lg font-black text-white">Special Discounts & Flash Deals</h3>
                </div>
                <button
                  onClick={() => setSelectedCategory('Special Discounts')}
                  className="text-xs font-bold text-[#FFB547] hover:underline"
                >
                  All Deals ({flashDeals.length})
                </button>
              </div>
              <div className="space-y-3">
                {flashDeals.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 bg-white/10 backdrop-blur rounded-2xl p-3 border border-white/10"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#FFB547]">{item.brand}</div>
                      <div className="text-sm font-bold truncate">{item.title}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-black text-sm text-white">₹{item.price.toLocaleString('en-IN')}</span>
                        <span className="text-xs line-through text-gray-400">₹{item.mrp.toLocaleString('en-IN')}</span>
                        <span className="text-[10px] font-bold bg-[#FFB547] text-[#222222] px-1.5 py-0.5 rounded">
                          {Math.round(((item.mrp - item.price) / item.mrp) * 100)}% OFF
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => addToCart(item)}
                      className="px-3.5 py-2 rounded-xl bg-[#FFB547] hover:bg-[#ffa51f] text-[#222222] text-xs font-extrabold shrink-0 transition"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8. BEST-SELLING PRODUCTS + FULL FILTERABLE CATALOG GRID */}
          <section id="catalog-grid" className="max-w-7xl mx-auto px-4 mt-12">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  {selectedCategory === 'All' ? 'Best-Selling & Curated Styles' : selectedCategory}
                </h2>
                <p className="text-xs text-gray-500">
                  Showing <strong className="text-[#222222]">{filteredProducts.length}</strong> approved marketplace items
                  {selectedBrand !== 'All' ? ` • Brand: ${selectedBrand}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setShowFiltersDrawer((f) => !f)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-purple-200 text-xs font-bold hover:border-[#6C3CE9] transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#6C3CE9]" />
                  <span>Filters</span>
                </button>
                <button
                  onClick={() => setShowCompareModal(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#6C3CE9]/10 text-[#6C3CE9] text-xs font-bold hover:bg-[#6C3CE9]/20 transition"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Compare ({compareIds.length})</span>
                </button>
              </div>
            </div>

            {/* Expandable Multi-Facet Filter Bar (Brand, Price, Size, Colour, Rating) */}
            {showFiltersDrawer && (
              <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Brand Filter */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1.5">Brand</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs font-semibold"
                  >
                    <option value="All">All Brands</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Size Filter */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1.5">Size</label>
                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs font-semibold"
                  >
                    <option value="All">All Sizes</option>
                    {['XS', 'S', 'M', 'L', 'XL', 'UK 7', 'UK 8', 'One Size'].map((sz) => (
                      <option key={sz} value={sz}>{sz}</option>
                    ))}
                  </select>
                </div>

                {/* Color Filter */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1.5">Colour</label>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs font-semibold"
                  >
                    <option value="All">All Colours</option>
                    {['Amethyst', 'Amber Gold', 'Ivory', 'Obsidian', 'Charcoal', 'Olive', 'Champagne'].map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1.5">
                    Max Price: <span className="text-[#6C3CE9]">₹{maxPrice.toLocaleString('en-IN')}</span>
                  </label>
                  <input
                    type="range"
                    min="800"
                    max="5000"
                    step="100"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-[#6C3CE9] mt-2"
                  />
                </div>

                {/* Minimum Rating */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1.5">Min Rating</label>
                  <div className="flex items-center gap-1.5 mt-1">
                    {[0, 4.5, 4.7, 4.8].map((r) => (
                      <button
                        key={r}
                        onClick={() => setMinRating(r)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                          minRating === r
                            ? 'bg-[#6C3CE9] text-white border-[#6C3CE9]'
                            : 'bg-[#FAF9FC] text-gray-700 border-purple-100'
                        }`}
                      >
                        {r === 0 ? 'Any' : `${r}★+`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Product Cards Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-purple-100">
                <p className="font-bold text-base">No products match your active filters.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedBrand('All');
                    setSelectedSize('All');
                    setSelectedColor('All');
                    setMaxPrice(5000);
                    setMinRating(0);
                  }}
                  className="mt-3 px-5 py-2 rounded-full bg-[#6C3CE9] text-white text-xs font-bold"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredProducts.map((prod) => {
                  const wished = wishlist.includes(prod.id);
                  const compared = compareIds.includes(prod.id);
                  const pctOff = Math.round(((prod.mrp - prod.price) / prod.mrp) * 100);
                  const vendorObj = vendors.find((v) => v.id === prod.vendorId);

                  return (
                    <div
                      key={prod.id}
                      onClick={() => trackViewed(prod.id)}
                      className="group bg-white rounded-2xl border border-purple-100 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div>
                        {/* Product photography */}
                        <div className={`h-56 bg-gradient-to-br ${prod.swatchBg} relative overflow-hidden text-white`}>
                          <img
                            src={prod.image || PRODUCT_IMAGES[prod.id]}
                            alt={prod.title}
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/25" />
                          <div className="absolute inset-0 p-4 flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <span className="bg-white/20 backdrop-blur text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full">
                              {prod.badge}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCompare(prod.id);
                                }}
                                title="Compare style"
                                className={`p-1.5 rounded-full backdrop-blur transition ${
                                  compared ? 'bg-[#FFB547] text-[#222222]' : 'bg-black/25 text-white hover:bg-black/40'
                                }`}
                              >
                                <Scale className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleWishlist(prod.id);
                                }}
                                title="Save to Wishlist"
                                className="p-1.5 rounded-full bg-black/25 hover:bg-black/40 text-white transition"
                              >
                                <Heart
                                  className={`w-3.5 h-3.5 ${wished ? 'fill-rose-500 text-rose-500' : ''}`}
                                />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-end justify-between">
                            <span className="text-[11px] font-medium bg-black/30 backdrop-blur px-2 py-0.5 rounded-md">
                              {prod.category}
                            </span>
                            <span className="inline-flex items-center gap-1 bg-white text-[#222222] text-xs font-extrabold px-2 py-0.5 rounded-md">
                              <Star className="w-3 h-3 fill-[#FFB547] text-[#FFB547]" />
                              {prod.rating} ({prod.reviews})
                            </span>
                          </div>
                          </div>
                        </div>

                        {/* Product Details */}
                        <div className="p-4">
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#6C3CE9]">
                            <span>{prod.brand}</span>
                            <span className="text-gray-400 font-medium">
                              {prod.stock > 0 ? `${prod.stock} left` : 'Out of stock'}
                            </span>
                          </div>
                          <h3 className="font-bold text-sm text-[#222222] mt-1 line-clamp-1">{prod.title}</h3>
                          <p className="text-[11px] text-gray-500 mt-0.5 truncate">{prod.fabric}</p>

                          <div className="flex items-baseline gap-2 mt-2.5">
                            <span className="font-black text-base text-[#222222]">
                              ₹{prod.price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs line-through text-gray-400">
                              ₹{prod.mrp.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                              {pctOff}% OFF
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1 mt-2.5">
                            {prod.sizes.slice(0, 4).map((sz) => (
                              <span
                                key={sz}
                                className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FAF9FC] border border-purple-100 text-gray-700"
                              >
                                {sz}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-gray-400 truncate">
                          Sold by {vendorObj?.storeName || 'Verified Seller'}
                        </span>
                        <button
                          disabled={prod.stock === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#6C3CE9] hover:bg-[#582BD1] disabled:bg-gray-300 text-white text-xs font-bold transition shrink-0"
                        >
                          Add to Bag
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 10. FEATURED VENDORS */}
          <section className="max-w-7xl mx-auto px-4 mt-12">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">Featured Verified Vendors</h2>
                <p className="text-xs text-gray-500">
                  Approved independent stores governed by Row Level Security & quality checks
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {approvedVendors.map((v) => {
                const vendorProdCount = publicCatalogProducts.filter((p) => p.vendorId === v.id).length;
                return (
                  <div
                    key={v.id}
                    className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-black text-base text-[#222222]">{v.storeName}</h3>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Approved
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1.5">{v.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-purple-50 flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-600">{vendorProdCount} Live Styles</span>
                      <button
                        onClick={() => { setSelectedBrand(v.name); setSelectedCategory('All'); document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' }); }}
                        className="font-bold text-[#6C3CE9] hover:underline"
                      >
                        Shop this brand →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 11. RECENTLY VIEWED PRODUCTS */}
          {recentlyViewed.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 mt-12">
              <h2 className="text-lg sm:text-xl font-black tracking-tight mb-3.5">Recently Viewed</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {recentlyViewed.map((pid) => {
                  const p = publicCatalogProducts.find((item) => item.id === pid);
                  if (!p) return null;
                  return (
                    <div
                      key={pid}
                      className="bg-white rounded-xl p-3 border border-purple-100 flex flex-col justify-between"
                    >
                      <div>
                    <img src={p.image || PRODUCT_IMAGES[p.id]} alt={p.title} className="h-16 w-full rounded-lg object-cover mb-2" loading="lazy" />
                        <div className="text-[10px] font-bold text-[#6C3CE9]">{p.brand}</div>
                        <div className="text-xs font-bold line-clamp-1">{p.title}</div>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs font-black">₹{p.price.toLocaleString('en-IN')}</span>
                        <button
                          onClick={() => addToCart(p)}
                          className="text-[11px] font-bold text-[#6C3CE9] hover:underline"
                        >
                          + Bag
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      )}

      {/* ==========================================
          PORTAL 2: CUSTOMER DASHBOARD (ORDERS, WISHLIST, PROFILE)
      ========================================== */}
      {activePortal === 'customer_hub' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-black">Customer Account & Orders</h1>
              <p className="text-xs text-gray-500">
                Signed in as <strong>{authUser.name}</strong> ({authUser.email}) • RLS Role: <span className="text-[#6C3CE9] font-bold">{authUser.role}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {['orders', 'wishlist', 'profile'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setCustomerTab(tab)}
                  className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition ${
                    customerTab === tab
                      ? 'bg-[#6C3CE9] text-white'
                      : 'bg-white text-gray-700 border border-purple-100'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {orderSuccessToast && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <div className="text-xs">
                  <div className="font-bold text-emerald-900">
                    Order {orderSuccessToast.id} Placed ({orderSuccessToast.paymentMethod})
                  </div>
                  <div className="text-emerald-700">
                    Order total: ₹{orderSuccessToast.total.toLocaleString('en-IN')} • Track live progress below.
                  </div>
                </div>
              </div>
              <button onClick={() => setOrderSuccessToast(null)} className="text-emerald-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {customerTab === 'orders' && (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord.id} className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-purple-50">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-base">Order #{ord.id}</span>
                        <span className="text-xs text-gray-400">• {ord.date}</span>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-[#6C3CE9]">
                          {ord.status}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Payment: <strong>{ord.paymentMethod}</strong> ({ord.paymentStatus})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-base">₹{ord.total.toLocaleString('en-IN')}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button onClick={() => openInvoice(ord.id)} className="px-3 py-1 rounded-lg text-[11px] font-bold bg-purple-50 text-[#6C3CE9] hover:bg-purple-100">Invoice</button>
                        {ord.can_cancel && (
                          <button
                            onClick={() => handleCancelOrder(ord.id)}
                            className="px-3 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-600 hover:bg-rose-100"
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Order Tracking Stepper */}
                  {ord.status !== 'Cancelled' && (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 my-4">
                      {ord.trackingSteps.map((step, idx) => {
                        const done = idx <= ord.currentStep;
                        return (
                          <div
                            key={step}
                            className={`rounded-xl p-2.5 text-xs border ${
                              done
                                ? 'bg-[#6C3CE9]/10 border-[#6C3CE9]/30 text-[#222222] font-bold'
                                : 'bg-[#FAF9FC] border-gray-100 text-gray-400'
                            }`}
                          >
                            <div className="text-[10px] uppercase">Step {idx + 1}</div>
                            <div>{step}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Line Items */}
                  <div className="space-y-2">
                    {ord.items.map((it, i) => (
                      <div key={i} className="flex items-center justify-between text-xs bg-[#FAF9FC] p-2.5 rounded-xl">
                        <div>
                          <span className="font-bold">{it.title}</span>{' '}
                          <span className="text-gray-500">
                            ({it.brand} • Size: {it.size} • {it.color} × {it.qty})
                          </span>
                        </div>
                        <span className="font-bold">₹{(it.price * it.qty).toLocaleString('en-IN')}</span>
                        {ord.status === 'Delivered' && ord.paymentStatus === 'paid' && it.orderItemId && <button onClick={() => handleReturnOrder(ord.id, it)} className="ml-3 inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800"><RotateCcw className="h-3 w-3" /> Return this item</button>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {customerTab === 'wishlist' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlist.length === 0 ? (
                <p className="text-sm text-gray-500">Your wishlist is empty.</p>
              ) : (
                wishlist.map((pid) => {
                  const p = products.find((item) => item.id === pid);
                  if (!p) return null;
                  return (
                    <div key={pid} className="bg-white rounded-2xl p-4 border border-purple-100">
                      <div className="flex items-center gap-3">
                        {p.image || PRODUCT_IMAGES[p.id] ? (
                          <img
                            src={p.image || PRODUCT_IMAGES[p.id]}
                            alt={p.title}
                            className="h-24 w-20 shrink-0 rounded-xl object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div
                            role="img"
                            aria-label={`${p.title} image unavailable`}
                            className="h-24 w-20 shrink-0 rounded-xl bg-purple-50"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-[#6C3CE9]">{p.brand}</div>
                          <div className="font-bold text-sm line-clamp-2">{p.title}</div>
                          <div className="font-black text-sm mt-1">₹{p.price.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => addToCart(p)}
                          className="flex-1 px-3 py-1.5 rounded-xl bg-[#6C3CE9] text-white text-xs font-bold"
                        >
                          Move to Bag
                        </button>
                        <button
                          onClick={() => toggleWishlist(p.id)}
                          className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-600 text-xs font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {customerTab === 'profile' && (
            <div className="bg-white rounded-2xl p-6 border border-purple-100 max-w-xl space-y-3 text-sm">
              <h3 className="font-black text-base">Saved Delivery Address & Profile</h3>
              <p><strong>Name:</strong> {shippingAddress.fullName}</p>
              <p><strong>Email:</strong> {authUser.email}</p>
              <p><strong>Phone:</strong> {shippingAddress.phone}</p>
              <p>
                <strong>Address:</strong> {shippingAddress.addressLine}, {shippingAddress.city} — {shippingAddress.pincode}
              </p>
            </div>
          )}
        </main>
      )}

      {/* ==========================================
          PORTAL 3: VENDOR DASHBOARD (RLS PROTECTED)
      ========================================== */}
      {activePortal === 'vendor_hub' && authToken && authUser.role === 'vendor' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
          {/* RLS Approval Banner */}
          <div
            className={`rounded-2xl p-4 mb-6 border flex flex-wrap items-center justify-between gap-4 ${
              currentVendor.status === 'approved'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-[#FFB547] text-[#222222]'
            }`}
          >
            <div className="flex items-start gap-3">
              {currentVendor.status === 'approved' ? (
                <Unlock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div className="text-xs">
                <div className="font-black text-sm">
                  Vendor Store: {currentVendor.storeName} — Status:{' '}
                  <span className="uppercase underline">{currentVendor.status}</span>
                </div>
                <p className="mt-0.5">
                  {currentVendor.status === 'approved'
                    ? 'Your approved vendor account can publish products and manage inventory through the API.'
                    : 'Your vendor account is awaiting approval. Product publishing stays locked until an administrator approves it.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-black">Vendor Studio & Earnings</h1>
              <p className="text-xs text-gray-500">
                {currentVendor.storeName} • Account status: {currentVendor.status}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'products', label: 'Products & Stock' },
                { id: 'orders', label: 'Customer Orders' },
                { id: 'earnings', label: 'Sales & Commission' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setVendorTab(t.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    vendorTab === t.id
                      ? 'bg-[#6C3CE9] text-white'
                      : 'bg-white text-gray-700 border border-purple-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vendor Earnings Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-2xl p-5 border border-purple-100">
              <div className="text-xs text-gray-500 font-semibold">Delivered Subtotal (30 days)</div>
              <div className="text-2xl font-black text-[#6C3CE9] mt-1">
                ₹{Number(vendorDashboard?.delivered_subtotal || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-purple-100">
              <div className="text-xs text-gray-500 font-semibold">Customer Refunds</div>
              <div className="text-2xl font-black text-[#222222] mt-1">
                ₹{Number(vendorDashboard?.customer_refunds || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-purple-100">
              <div className="text-xs text-gray-500 font-semibold">Active Products</div>
              <div className="text-2xl font-black text-amber-600 mt-1">
                {Number(vendorDashboard?.active_products || 0)}
              </div>
            </div>
          </div>

          {vendorTab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Add Product Form (RLS Enforced) */}
              <form
                onSubmit={handleVendorAddProduct}
                className="bg-white rounded-2xl p-5 border border-purple-100 space-y-3 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base">Publish New Product</h3>
                  {!canVendorPublish && <Lock className="w-4 h-4 text-amber-600" />}
                </div>
                <input
                  type="text"
                  required
                  disabled={!canVendorPublish}
                  value={newProductForm.title}
                  onChange={(e) => setNewProductForm({ ...newProductForm, title: e.target.value })}
                  placeholder="Product Title (e.g. Silk Organza Kurta)"
                  className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs disabled:opacity-50"
                />
                <select
                  disabled={!canVendorPublish}
                  value={newProductForm.category}
                  onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs disabled:opacity-50"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    disabled={!canVendorPublish}
                    value={newProductForm.price}
                    onChange={(e) => setNewProductForm({ ...newProductForm, price: e.target.value })}
                    placeholder="Selling Price (₹)"
                    className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs disabled:opacity-50"
                  />
                  <input
                    type="number"
                    disabled={!canVendorPublish}
                    value={newProductForm.mrp}
                    onChange={(e) => setNewProductForm({ ...newProductForm, mrp: e.target.value })}
                    placeholder="MRP (₹)"
                    className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs disabled:opacity-50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    disabled={!canVendorPublish}
                    value={newProductForm.stock}
                    onChange={(e) => setNewProductForm({ ...newProductForm, stock: e.target.value })}
                    placeholder="Initial Stock"
                    className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs disabled:opacity-50"
                  />
                  <input
                    type="text"
                    disabled={!canVendorPublish}
                    value={newProductForm.sizes}
                    onChange={(e) => setNewProductForm({ ...newProductForm, sizes: e.target.value })}
                    placeholder="Sizes (S, M, L)"
                    className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs disabled:opacity-50"
                  />
                </div>
                <input
                  type="text"
                  disabled={!canVendorPublish}
                  value={newProductForm.fabric}
                  onChange={(e) => setNewProductForm({ ...newProductForm, fabric: e.target.value })}
                  placeholder="Fabric / Material"
                  className="w-full px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC] text-xs disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!canVendorPublish}
                  className="w-full py-2.5 rounded-xl bg-[#6C3CE9] hover:bg-[#582BD1] disabled:bg-gray-300 text-white text-xs font-extrabold transition"
                >
                  {canVendorPublish ? 'Publish to Storefront' : 'Blocked by RLS (Pending Approval)'}
                </button>
              </form>

              {/* Vendor Product & Stock Table */}
              <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-purple-100 overflow-x-auto">
                <h3 className="font-black text-base mb-3">Your Store Inventory ({currentVendor.storeName})</h3>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-purple-100 text-gray-500">
                      <th className="py-2">Product</th>
                      <th className="py-2">Price</th>
                      <th className="py-2">RLS Status</th>
                      <th className="py-2">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-50">
                    {products
                      .filter((p) => p.vendorId === currentVendor.id)
                      .map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 font-bold">{p.title}</td>
                          <td className="py-3 font-semibold">₹{p.price.toLocaleString('en-IN')}</td>
                          <td className="py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.approved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {p.approved ? 'Live' : 'Restricted'}
                            </span>
                          </td>
                          <td className="py-3">
                            <input
                              type="number"
                              min="0"
                              defaultValue={p.stock}
                              onBlur={(e) => { if (Number(e.currentTarget.value) !== p.stock) handleVendorStockChange(p.id, e.currentTarget.value); }}
                              className="w-20 px-2 py-1 rounded-lg border border-purple-200 bg-[#FAF9FC] font-bold"
                            />
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {vendorTab === 'orders' && (
            <div className="bg-white rounded-2xl p-5 border border-purple-100 space-y-3">
              <h3 className="font-black text-base">Customer Orders Containing Your Items</h3>
              {orders.map((o) => {
                const matching = o.items.filter((it) => it.vendorId === currentVendor.id);
                if (matching.length === 0) return null;
                return (
                  <div key={o.id} className="p-3.5 rounded-xl bg-[#FAF9FC] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-black">#{o.id}</span> • {o.customerName} •{' '}
                      {matching.map((m) => `${m.title} (${m.size} × ${m.qty})`).join(', ')}
                    </div>
                    <span className="font-bold text-[#6C3CE9]">{o.status}</span>
                    {o.rawStatus === 'pending' && <button onClick={() => handleVendorOrderStatus(o, 'confirmed')} className="rounded-lg bg-[#6C3CE9] px-3 py-1.5 text-white font-bold">Confirm</button>}
                    {o.rawStatus === 'confirmed' && <button onClick={() => handleVendorOrderStatus(o, 'shipped')} className="rounded-lg bg-[#6C3CE9] px-3 py-1.5 text-white font-bold">Ship order</button>}
                    {o.rawStatus === 'shipped' && <button onClick={() => handleVendorOrderStatus(o, 'delivered')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-white font-bold">Mark delivered</button>}
                  </div>
                );
              })}
            </div>
          )}

          {vendorTab === 'earnings' && (
            <div className="bg-white rounded-2xl p-5 border border-purple-100 text-xs space-y-2">
              <h3 className="font-black text-base">Sales & Commission Breakdown</h3>
              <p className="text-gray-600">Sales totals are gross merchandise value before discounts, shipping, and tax. The API does not provide payout calculations.</p>
              <div className="p-4 rounded-xl bg-[#FAF9FC] mt-3 flex items-center justify-between">
                <span className="font-bold">Delivered Subtotal for {vendorDashboard?.range || '30d'}</span>
                <span className="text-base font-black text-[#6C3CE9]">
                  ₹{Number(vendorDashboard?.delivered_subtotal || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}

          {vendorTab === 'register' && (
            <form
              onSubmit={handleVendorRegistrationSubmit}
              className="bg-white rounded-2xl p-6 border border-purple-100 max-w-2xl space-y-4 text-xs"
            >
              <h3 className="font-black text-base">New Vendor Registration & KYC Documents</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={vendorRegForm.storeName}
                  onChange={(e) => setVendorRegForm({ ...vendorRegForm, storeName: e.target.value })}
                  placeholder="Brand / Store Name"
                  className="px-3 py-2.5 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                />
                <input
                  type="text"
                  required
                  value={vendorRegForm.ownerName}
                  onChange={(e) => setVendorRegForm({ ...vendorRegForm, ownerName: e.target.value })}
                  placeholder="Founder / Owner Name"
                  className="px-3 py-2.5 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                />
                <input
                  type="email"
                  value={vendorRegForm.email}
                  onChange={(e) => setVendorRegForm({ ...vendorRegForm, email: e.target.value })}
                  placeholder="Business Email"
                  className="px-3 py-2.5 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                />
                <input
                  type="text"
                  value={vendorRegForm.gstin}
                  onChange={(e) => setVendorRegForm({ ...vendorRegForm, gstin: e.target.value })}
                  placeholder="GSTIN (e.g. 27AABCV1234F1Z5)"
                  className="px-3 py-2.5 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                />
              </div>
              <input
                type="text"
                value={vendorRegForm.bankAccount}
                onChange={(e) => setVendorRegForm({ ...vendorRegForm, bankAccount: e.target.value })}
                placeholder="Settlement Bank Account / IFSC"
                className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-[#FAF9FC]"
              />
              <textarea
                rows={2}
                value={vendorRegForm.description}
                onChange={(e) => setVendorRegForm({ ...vendorRegForm, description: e.target.value })}
                placeholder="Describe your apparel/fashion line..."
                className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-[#FAF9FC]"
              />
              <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-[#6C3CE9]/40 bg-[#FAF9FC]">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#6C3CE9]" />
                  <span>KYC Document: <strong>{vendorRegForm.docFileName}</strong></span>
                </div>
                <input
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setVendorRegForm({ ...vendorRegForm, docFileName: f.name });
                  }}
                  className="text-[11px]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#6C3CE9] hover:bg-[#582BD1] text-white font-extrabold"
              >
                Submit Vendor Application
              </button>
            </form>
          )}
        </main>
      )}

      {/* ==========================================
          PORTAL 4: ADMIN DASHBOARD
      ========================================== */}
      {activePortal === 'admin_hub' && authToken && authUser.role === 'admin' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-black">Marketplace Admin Control Center</h1>
              <p className="text-xs text-gray-500">
                Manage vendor approvals, product visibility, orders, categories, and coupons
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'overview', label: 'Analytics & Commission' },
                { id: 'vendors', label: `Vendors (${vendors.length})` },
                { id: 'products', label: `Products (${products.length})` },
                { id: 'orders', label: `Orders (${orders.length})` },
                { id: 'catalog', label: 'Categories & Brands' },
                { id: 'promotions', label: 'Coupons & Banners' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setAdminTab(t.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold transition ${
                    adminTab === t.id
                      ? 'bg-[#222222] text-[#FFB547]'
                      : 'bg-white text-gray-700 border border-purple-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-purple-100">
                  <div className="text-xs text-gray-500 font-semibold">Gross Marketplace GMV</div>
                  <div className="text-2xl font-black text-[#6C3CE9] mt-1">
                    ₹{totalRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-purple-100">
                  <div className="text-xs text-gray-500 font-semibold">Approved Vendors</div>
                  <div className="text-2xl font-black mt-1">
                    {approvedVendors.length} / {vendors.length}
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-purple-100">
                  <div className="text-xs text-gray-500 font-semibold">Live Storefront SKUs</div>
                  <div className="text-2xl font-black mt-1">{publicCatalogProducts.length}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-purple-100">
                  <div className="text-xs text-gray-500 font-semibold">Total Orders</div>
                  <div className="text-2xl font-black text-emerald-600 mt-1">{orders.length}</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-purple-100">
                <h3 className="font-black text-base mb-3">Order Status Summary</h3>
                {orders.length === 0 ? <p className="text-xs text-gray-500">No orders are available for this account yet.</p> : <div className="flex flex-wrap gap-2">{Object.entries(orders.reduce((counts, order) => ({ ...counts, [order.status]: (counts[order.status] || 0) + 1 }), {})).map(([status, count]) => <div key={status} className="rounded-xl bg-[#FAF9FC] border border-purple-100 px-4 py-3 text-xs"><span className="font-bold">{status}</span><span className="ml-2 text-[#6C3CE9] font-black">{count}</span></div>)}</div>}
                <p className="mt-3 text-[11px] text-gray-500">Marketplace dashboard data is loaded from the admin API; this screen does not expose a commission settings endpoint.</p>
              </div>
            </div>
          )}

          {adminTab === 'vendors' && (
            <div className="bg-white rounded-2xl p-5 border border-purple-100 space-y-3">
              <h3 className="font-black text-base">Vendor Approval Queue (Controls Product Publishing RLS)</h3>
              {vendors.map((v) => (
                <div
                  key={v.id}
                  className="p-4 rounded-2xl bg-[#FAF9FC] border border-purple-100 flex flex-wrap items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm">{v.storeName}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          v.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : v.status === 'rejected'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>
                    <div className="text-gray-500 mt-1">Owner: {v.ownerName} • {v.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleVendorApproval(v.id, 'approved')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleVendorApproval(v.id, 'rejected')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold"
                    >
                      <Ban className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'products' && (
            <div className="bg-white rounded-2xl p-5 border border-purple-100 overflow-x-auto">
              <h3 className="font-black text-base mb-3">Product Moderation & Storefront Visibility</h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-purple-100 text-gray-500">
                    <th className="py-2">Product</th>
                    <th className="py-2">Brand</th>
                    <th className="py-2">Price</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 font-bold">{p.title}</td>
                      <td className="py-3">{p.brand}</td>
                      <td className="py-3">₹{p.price.toLocaleString('en-IN')}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.approved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.approved ? 'Approved' : 'Pending / Hidden'}
                        </span>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => toggleProductApproval(p.id)}
                          className="px-3 py-1 rounded-lg bg-[#6C3CE9] text-white font-bold"
                        >
                          {p.approved ? 'Hide' : 'Approve'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {adminTab === 'orders' && (
            <div className="bg-white rounded-2xl p-5 border border-purple-100 space-y-3 text-xs">
              <h3 className="font-black text-base">All Marketplace Orders</h3>
              {orders.map((o) => (
                <div key={o.id} className="p-3.5 rounded-xl bg-[#FAF9FC] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-black">#{o.id}</span> • {o.customerName} • {o.paymentMethod}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">₹{o.total.toLocaleString('en-IN')}</span>
                    <button onClick={() => openInvoice(o.id, true)} className="px-2.5 py-1 rounded-lg bg-purple-50 text-[#6C3CE9] font-bold">Invoice</button>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#6C3CE9] font-bold">
                      {o.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {adminTab === 'catalog' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <form onSubmit={handleAddCategory} className="bg-white rounded-2xl p-5 border border-purple-100 space-y-3">
                <h3 className="font-black text-base">Category Management</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name"
                    className="flex-1 px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                  />
                  <button className="px-4 py-2 rounded-xl bg-[#6C3CE9] text-white font-bold">Add</button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {categories.map((c) => (
                    <span key={c.id} className="px-2.5 py-1 rounded-full bg-[#FAF9FC] border border-purple-100 font-semibold">
                      {c.emoji} {c.name}
                    </span>
                  ))}
                </div>
              </form>

              <div className="bg-white rounded-2xl p-5 border border-purple-100 space-y-3">
                <h3 className="font-black text-base">Brands in the Live Catalog</h3>
                <p className="text-gray-500">Brand names come from approved vendor listings. The API has no standalone brand management endpoint.</p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {brands.map((b) => (
                    <span key={b.id} className="px-2.5 py-1 rounded-full bg-[#FAF9FC] border border-purple-100 font-bold">
                      {b.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {adminTab === 'promotions' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              {/* Coupons */}
              <div className="bg-white rounded-2xl p-5 border border-purple-100 space-y-4">
                <h3 className="font-black text-base">Coupon Management</h3>
                <form onSubmit={handleAddCoupon} className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={newCouponForm.code}
                    onChange={(e) => setNewCouponForm({ ...newCouponForm, code: e.target.value })}
                    placeholder="CODE (e.g. FEST25)"
                    className="px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                  />
                  <input
                    type="number"
                    value={newCouponForm.value}
                    onChange={(e) => setNewCouponForm({ ...newCouponForm, value: Number(e.target.value) })}
                    placeholder="Discount %"
                    className="px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                  />
                  <input
                    type="number"
                    value={newCouponForm.minOrder}
                    onChange={(e) => setNewCouponForm({ ...newCouponForm, minOrder: Number(e.target.value) })}
                    placeholder="Min Order ₹"
                    className="px-3 py-2 rounded-xl border border-purple-100 bg-[#FAF9FC]"
                  />
                  <button className="px-4 py-2 rounded-xl bg-[#6C3CE9] text-white font-bold">Create Coupon</button>
                </form>
                <div className="space-y-2">
                  {coupons.map((cp) => (
                    <div key={cp.code} className="p-2.5 rounded-xl bg-[#FAF9FC] flex items-center justify-between">
                      <span className="font-black text-[#6C3CE9]">{cp.code}</span>
                      <span>
                        {cp.discountType === 'flat' ? `₹${cp.value} OFF` : `${cp.value}% OFF`} (Min ₹{cp.minOrder})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Banners */}
              <div className="bg-white rounded-2xl p-5 border border-purple-100 space-y-4">
                <h3 className="font-black text-base">Promotional Hero Banners</h3>
                <p className="text-xs text-gray-500">Banner publishing is not available in the documented API. The current hero is a storefront presentation and cannot be saved from this panel.</p>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ==========================================
          12. NEWSLETTER & FOOTER
      ========================================== */}
      <footer className="bg-[#222222] text-white mt-14">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3 font-black text-xl">
              <img src="./vibeloom-mark.svg" alt="" className="h-10 w-10 rounded-xl" />
              <span>VIBE <span className="text-[#FFB547]">//</span> LOOM</span>
            </div>
            <p className="text-gray-400 max-w-md leading-relaxed">
              Multi-vendor fashion marketplace. Product, account, wishlist, cart, and order data are connected to the VibeLoom API.
            </p>
            <p className="text-gray-500 text-[11px]">Newsletter signup is not available through the current API.</p>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-[#FFB547] uppercase tracking-wider text-[11px]">Shopper</div>
            <button onClick={() => { setActivePortal('storefront'); navigatePanel('storefront'); }} className="block text-gray-300 hover:text-white">Storefront</button>
            <button onClick={() => setShowCompareModal(true)} className="block text-gray-300 hover:text-white">Compare Styles</button>
            <button onClick={() => { setActivePortal('customer_hub'); setCustomerTab('orders'); }} className="block text-gray-300 hover:text-white">Track Orders</button>
          </div>

        </div>
        <div className="border-t border-white/10 text-center py-4 text-[11px] text-gray-400">
          © 2026 VIBE // LOOM Marketplace. All rights reserved.
        </div>
      </footer>

      {/* ==========================================
          SHOPPING BAG DRAWER + COUPONS + CHECKOUT TRIGGER
      ========================================== */}
      {showCartDrawer && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between p-5 shadow-2xl overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-purple-100">
                <h2 className="font-black text-lg">Shopping Bag ({cart.reduce((s, i) => s + i.qty, 0)})</h2>
                <button onClick={() => setShowCartDrawer(false)} className="p-1.5 rounded-full hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cartDetailed.length === 0 ? (
                <div className="py-16 text-center text-sm text-gray-500">
                  Your bag is empty. Add styles from the storefront to begin.
                </div>
              ) : (
                <div className="space-y-3 my-4">
                  {cartDetailed.map((row) => (
                    <div key={row.itemId || `${row.productId}-${row.size}-${row.color}`} className="p-3.5 rounded-2xl bg-[#FAF9FC] border border-purple-100 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-[#6C3CE9]">{row.product.brand}</div>
                        <div className="font-bold text-xs truncate">{row.product.title}</div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          {row.size || row.variantLabel ? `Size: ${row.size || row.variantLabel}` : 'Standard item'}{row.color ? ` • ${row.color}` : ''}
                        </div>
                        <div className="font-black text-xs mt-1">
                          ₹{row.lineTotal.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => updateCartQty(row, -1)}
                          className="w-6 h-6 rounded-full bg-white border border-purple-200 font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold w-4 text-center">{row.qty}</span>
                        <button
                          onClick={() => updateCartQty(row, 1)}
                          className="w-6 h-6 rounded-full bg-white border border-purple-200 font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Coupon Box */}
              {cartDetailed.length > 0 && (
                <div className="mt-4 p-3.5 rounded-2xl bg-[#FAF9FC] border border-purple-100 space-y-2">
                  <div className="text-xs font-bold">Apply Coupon</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter a coupon code"
                      className="flex-1 px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs uppercase font-bold"
                    />
                    <button
                      onClick={() => handleApplyCoupon()}
                      className="px-4 py-2 rounded-xl bg-[#222222] text-[#FFB547] text-xs font-extrabold"
                    >
                      Apply
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {coupons.map((cp) => (
                      <button
                        key={cp.code}
                        onClick={() => handleApplyCoupon(cp.code)}
                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-[#6C3CE9]"
                      >
                        {cp.code}
                      </button>
                    ))}
                  </div>
                  {couponError && <p className="text-[11px] text-rose-600 font-semibold">{couponError}</p>}
                  {appliedCoupon && displayDiscount > 0 && (
                    <p className="text-[11px] text-emerald-700 font-bold">
                      ✓ {appliedCoupon.code} saved you ₹{displayDiscount.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              )}
            </div>

            {cartDetailed.length > 0 && (
              <div className="pt-4 border-t border-purple-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-bold">₹{displaySubtotal.toLocaleString('en-IN')}</span>
                </div>
                {displayDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Coupon Discount</span>
                    <span>-₹{displayDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery</span>
                  <span className="font-bold">{displayDelivery === 0 ? 'FREE' : `₹${displayDelivery.toLocaleString('en-IN')}`}</span>
                </div>
                {displayTax > 0 && <div className="flex justify-between"><span className="text-gray-500">Tax</span><span className="font-bold">₹{displayTax.toLocaleString('en-IN')}</span></div>}
                <div className="flex justify-between text-base font-black pt-2 border-t border-purple-100">
                  <span>Total Payable</span>
                  <span>₹{finalPayable.toLocaleString('en-IN')}</span>
                </div>
                <button
                  onClick={() => setShowCheckoutModal(true)}
                  className="w-full mt-2 py-3 rounded-xl bg-[#6C3CE9] hover:bg-[#582BD1] text-white font-extrabold text-sm shadow-md"
                >
                  Proceed to Checkout (Cash on Delivery)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          RAZORPAY & COD CHECKOUT MODAL
      ========================================== */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handlePlaceOrder}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-purple-100 pb-3">
              <h2 className="font-black text-lg">Checkout — ₹{finalPayable.toLocaleString('en-IN')}</h2>
              <button type="button" onClick={() => setShowCheckoutModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={shippingAddress.fullName}
                onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                placeholder="Full Name"
                className="px-3 py-2 rounded-xl border border-purple-200 bg-[#FAF9FC]"
              />
              <input
                type="text"
                required
                value={shippingAddress.phone}
                onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                placeholder="Phone Number"
                className="px-3 py-2 rounded-xl border border-purple-200 bg-[#FAF9FC]"
              />
              <input
                type="text"
                required
                value={shippingAddress.addressLine}
                onChange={(e) => setShippingAddress({ ...shippingAddress, addressLine: e.target.value })}
                placeholder="Street Address"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-purple-200 bg-[#FAF9FC]"
              />
              <input
                type="text"
                required
                value={shippingAddress.city}
                onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                placeholder="City"
                className="px-3 py-2 rounded-xl border border-purple-200 bg-[#FAF9FC]"
              />
              <input
                type="text"
                required
                value={shippingAddress.state}
                onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                placeholder="State"
                className="px-3 py-2 rounded-xl border border-purple-200 bg-[#FAF9FC]"
              />
              <input
                type="text"
                required
                value={shippingAddress.pincode}
                onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                placeholder="PIN Code"
                className="px-3 py-2 rounded-xl border border-purple-200 bg-[#FAF9FC]"
              />
            </div>

            {/* Payment method supported by the current order API */}
            <div className="space-y-2 pt-1">
              <div className="font-bold">Select Payment Method</div>
              <div className="p-3 rounded-2xl border border-[#6C3CE9] bg-purple-50">
                <div className="flex items-center gap-1.5 font-black text-[#222222]"><Truck className="w-4 h-4 text-[#FFB547]" /> Cash on Delivery</div>
                <div className="text-[11px] text-gray-500 mt-0.5">Pay when delivered</div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPlacingOrder}
              className="w-full py-3 rounded-xl bg-[#6C3CE9] hover:bg-[#582BD1] text-white font-extrabold text-sm"
            >
              {isPlacingOrder ? 'Placing order…' : `Place COD Order (₹${finalPayable.toLocaleString('en-IN')})`}
            </button>
          </form>
        </div>
      )}

      {/* ==========================================
          PRODUCT COMPARISON MODAL
      ========================================== */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-purple-100 mb-4">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#6C3CE9]" />
                <h2 className="font-black text-lg">Side-by-Side Style Comparison</h2>
              </div>
              <button onClick={() => setShowCompareModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {compareIds.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">
                Select up to 3 products using the scale icon on any product card to compare price, fabric, fit, and ratings.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr>
                      <th className="p-3 bg-[#FAF9FC] border border-purple-100">Attribute</th>
                      {compareIds.map((pid) => {
                        const p = products.find((item) => item.id === pid);
                        if (!p) return null;
                        return (
                          <th key={pid} className="p-3 bg-[#FAF9FC] border border-purple-100">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-black text-sm">{p.title}</span>
                              <button onClick={() => toggleCompare(pid)} className="text-gray-400 hover:text-rose-500">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: 'Brand', render: (p) => p.brand },
                      { label: 'Price', render: (p) => `₹${p.price.toLocaleString('en-IN')} (MRP ₹${p.mrp.toLocaleString('en-IN')})` },
                      { label: 'Rating', render: (p) => `${p.rating} ★ (${p.reviews} reviews)` },
                      { label: 'Fabric', render: (p) => p.fabric },
                      { label: 'Fit', render: (p) => p.fit },
                      { label: 'Sizes', render: (p) => p.sizes.join(', ') },
                      { label: 'Colours', render: (p) => p.colors.join(', ') },
                    ].map((row) => (
                      <tr key={row.label}>
                        <td className="p-3 font-bold border border-purple-100 bg-[#FAF9FC]">{row.label}</td>
                        {compareIds.map((pid) => {
                          const p = products.find((item) => item.id === pid);
                          return (
                            <td key={pid} className="p-3 border border-purple-100">
                              {p ? row.render(p) : '-'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    <tr>
                      <td className="p-3 font-bold border border-purple-100 bg-[#FAF9FC]">Action</td>
                      {compareIds.map((pid) => {
                        const p = products.find((item) => item.id === pid);
                        return (
                          <td key={pid} className="p-3 border border-purple-100">
                            {p && (
                              <button
                                onClick={() => addToCart(p)}
                                className="px-3.5 py-2 rounded-xl bg-[#6C3CE9] text-white font-bold"
                              >
                                Add to Bag
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          AUTH / USER REGISTRATION & LOGIN MODAL
      ========================================== */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-[#18151f]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) { setShowAuthModal(false); if (panelFromLocation()) { navigatePanel('storefront', true); setActivePortal('storefront'); } } }}>
          <div role="dialog" aria-modal="true" aria-labelledby="auth-title" className="grid grid-cols-1 md:grid-cols-5 bg-white rounded-3xl max-w-5xl w-full max-h-[94vh] overflow-y-auto shadow-2xl">
            <section className="relative overflow-hidden bg-gradient-to-br from-[#6C3CE9] via-[#5528C5] to-[#24105E] text-white p-6 sm:p-8 md:col-span-2 md:flex md:flex-col md:justify-between">
              <div className="absolute -right-16 -bottom-20 h-64 w-64 rounded-full border border-white/10" />
              <div className="relative z-10 flex items-center gap-3">
                <img src="./vibeloom-mark.svg" alt="" className="h-12 w-12 rounded-2xl" />
                <div className="font-black text-xl">VIBE <span className="text-[#FFB547]">//</span> LOOM</div>
              </div>
              <div className="relative z-10 mt-6 md:mt-12">
                <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#FFB547]">Your marketplace account</p>
                <h3 className="mt-3 text-2xl sm:text-3xl font-black leading-tight">Good style starts with a good fit.</h3>
                <p className="mt-3 text-sm text-purple-100">Save your favorites, manage your orders, and get back to the styles you love.</p>
                <div className="mt-6 space-y-2 text-xs text-purple-100">
                  <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#FFB547]" />Personalized account access</div>
                  <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#FFB547]" />Orders and saved styles in one place</div>
                </div>
              </div>
              <div className="relative z-10 mt-6 text-[10px] uppercase tracking-widest text-purple-200">{authForm.role} access</div>
            </section>

            <div className="p-5 sm:p-8 md:col-span-3 overflow-y-auto text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 id="auth-title" className="font-black text-2xl">{authTab === 'login' ? 'Welcome back' : authForm.role === 'vendor' ? 'Join as a vendor' : 'Create your account'}</h2>
                <p className="mt-1 text-xs text-gray-500">{authTab === 'login' ? 'Sign in to continue to your account.' : 'A few details and you’re ready to get started.'}</p>
              </div>
              <button onClick={() => { setShowAuthModal(false); if (panelFromLocation()) { navigatePanel('storefront', true); setActivePortal('storefront'); } }}>
                <X className="w-5 h-5" aria-label="Close account dialog" />
              </button>
            </div>

            <p className="text-xs text-gray-500">{authTab === 'login' ? 'Sign in to continue' : 'Create your VibeLoom account'} · {authForm.role === 'admin' ? 'Administrator' : authForm.role === 'vendor' ? 'Vendor' : 'Customer'}</p>
            <div className="flex gap-2 bg-[#FAF9FC] p-1 rounded-xl border border-purple-100">
              <button onClick={() => setAuthTab('login')} className={`flex-1 py-1.5 rounded-lg font-bold ${authTab === 'login' ? 'bg-[#6C3CE9] text-white' : ''}`}>Sign In</button>
              <button onClick={() => setAuthTab('register')} className={`flex-1 py-1.5 rounded-lg font-bold ${authTab === 'register' ? 'bg-[#6C3CE9] text-white' : ''}`}>Register</button>
            </div>

            <form
              onSubmit={handleAuthSubmit}
              className="space-y-3"
            >
              {authTab === 'login' ? (
                <>
                  <button type="button" onClick={() => setAuthForm((prev) => ({ ...prev, email: `${prev.role}@vibeloom.test`, password: 'Admin@12345' }))} className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-left text-[11px] font-bold text-[#6C3CE9]">Use {authForm.role} test account</button>
                  <input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="Email address" className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                  <input type="password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Password" className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                </>
              ) : authForm.role === 'admin' ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">Administrator accounts are provisioned by the platform owner. Public admin registration is not enabled by the backend.</div>
              ) : (
                <>
                  <input type="text" required value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} placeholder={authForm.role === 'vendor' ? 'Owner full name' : 'Full name'} className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                  <input type="tel" required value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} placeholder="Phone number" className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                  {authForm.role === 'vendor' && <>
                    <input type="text" required value={authForm.businessName} onChange={(e) => setAuthForm({ ...authForm, businessName: e.target.value })} placeholder="Store / business name" className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                    <input type="text" required value={authForm.address} onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })} placeholder="Street address" className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" required value={authForm.city} onChange={(e) => setAuthForm({ ...authForm, city: e.target.value })} placeholder="City" className="min-w-0 px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                      <input type="text" required value={authForm.state} onChange={(e) => setAuthForm({ ...authForm, state: e.target.value })} placeholder="State" className="min-w-0 px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" required value={authForm.postalCode} onChange={(e) => setAuthForm({ ...authForm, postalCode: e.target.value })} placeholder="Postal code" className="min-w-0 px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                      <input type="text" value={authForm.taxNumber} onChange={(e) => setAuthForm({ ...authForm, taxNumber: e.target.value })} placeholder="Tax number (optional)" className="min-w-0 px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                    </div>
                  </>}
                  <input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="Email address" className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                  <input type="password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Password" className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-[#FAF9FC]" />
                </>
              )}
              {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{apiError}</p>}
              {!(authTab === 'register' && authForm.role === 'admin') && <button type="submit" className="w-full py-2.5 rounded-xl bg-[#6C3CE9] text-white font-extrabold text-sm">{authTab === 'login' ? 'Sign In' : authForm.role === 'vendor' ? 'Submit vendor application' : 'Create customer account'}</button>}
            </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper compact product row for New Arrivals strip
function ProductRowCard({ product, onAdd, onWish, isWished }) {
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF9FC] border border-purple-100">
      <img
        src={product.image || PRODUCT_IMAGES[product.id]}
        alt={product.title}
        loading="lazy"
        className="w-16 h-16 rounded-xl object-cover shrink-0"
      />
      <div className="min-w-0">
        <div className="text-[11px] font-bold text-[#6C3CE9]">{product.brand}</div>
        <div className="text-sm font-bold truncate">{product.title}</div>
        <div className="text-xs font-black mt-0.5">₹{product.price.toLocaleString('en-IN')}</div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={onWish}
          className="p-2 rounded-xl bg-white border border-purple-100 text-rose-500"
          title="Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-rose-500' : ''}`} />
        </button>
        <button
          onClick={onAdd}
          className="px-3 py-2 rounded-xl bg-[#6C3CE9] hover:bg-[#582BD1] text-white text-xs font-bold"
        >
          Add
        </button>
      </div>
    </div>
  );
}

function normalizeOrder(order) {
  const statusMap = { pending: 'Order Placed', confirmed: 'Vendor Packed', shipped: 'In Transit', delivered: 'Delivered', cancelled: 'Cancelled' };
  const vendorOrders = order.vendor_orders || [];
  const statuses = vendorOrders.map((row) => row.status);
  const rawStatus = statuses.includes('shipped') ? 'shipped' : statuses.includes('confirmed') ? 'confirmed' : statuses.includes('delivered') ? 'delivered' : order.status;
  const status = statusMap[rawStatus] || rawStatus || 'Order Placed';
  const rawItems = order.items || order.order_items || vendorOrders.flatMap((part) => part.items || part.order_items || []);
  const items = rawItems.map((line) => ({
    orderItemId: line.id, productId: String(line.product_id || line.product?.id || ''),
    title: line.product?.name || line.product_name || line.name || 'Product', brand: line.vendor?.business_name || line.product?.vendor?.business_name || 'VibeLoom',
    vendorId: String(line.vendor_id || line.vendor?.id || line.product?.vendor_id || ''), size: line.variant_size || line.product?.variant_size || line.variant_label || '', color: line.variant_color || line.product?.variant_color || '', qty: Number(line.quantity || 1), price: Number(line.unit_price || line.price || 0),
  }));
  return {
    ...order, id: String(order.id), rawStatus, date: order.created_at ? new Date(order.created_at).toLocaleDateString() : '',
    total: Number(order.total || order.total_amount || 0), status,
    can_cancel: order.can_cancel === true,
    customerName: [order.customer?.first_name, order.customer?.last_name].filter(Boolean).join(' ') || order.customer?.name || order.user?.name || 'Customer',
    paymentMethod: order.payment_method === 'cod' ? 'Cash on Delivery (COD)' : order.payment_method || 'COD',
    paymentStatus: order.payment_status || 'pending', items,
    trackingSteps: ['Order Placed', 'Vendor Packed', 'In Transit', 'Delivered'],
    currentStep: Math.max(0, ['pending', 'confirmed', 'shipped', 'delivered'].indexOf(rawStatus)),
  };
}

function readQuoteTotals(quote) {
  const source = quote?.summary || quote?.totals || quote || {};
  const value = (...keys) => {
    for (const key of keys) {
      const number = Number(source[key]);
      if (source[key] !== undefined && Number.isFinite(number)) return number;
    }
    return null;
  };
  return {
    subtotal: value('subtotal', 'subtotal_amount'),
    discount: value('discount', 'discount_amount', 'coupon_discount'),
    delivery: value('shipping', 'shipping_amount', 'shipping_fee', 'delivery_fee'),
    tax: value('tax', 'tax_amount'),
    total: value('total', 'total_amount', 'grand_total', 'payable_amount'),
  };
}

function normalizeVendor(vendor) {
  const user = vendor.user || {};
  return {
    ...vendor, id: String(vendor.id), storeName: vendor.business_name || vendor.store_name || 'Vendor',
    ownerName: [user.first_name, user.last_name].filter(Boolean).join(' ') || vendor.owner_name || 'Vendor Partner',
    email: user.email || vendor.email || '', status: vendor.status || (vendor.is_approved ? 'approved' : 'pending'),
    commissionRate: Number(vendor.commission_rate || 0), totalEarnings: 0, pendingPayout: 0,
  };
}

function asList(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
}

function normalizeCoupon(coupon) {
  return {
    ...coupon,
    code: String(coupon.code || '').toUpperCase(),
    discountType: coupon.type === 'fixed' ? 'flat' : coupon.type || 'percent',
    value: Number(coupon.value || 0), minOrder: Number(coupon.min_order_amount || 0),
    maxDiscount: Number(coupon.max_discount || 0),
  };
}
