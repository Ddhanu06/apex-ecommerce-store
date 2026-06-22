import React, { useState, useEffect } from 'react';
import { Product, Category, Brand, Review, Coupon, Order, ThemeSettings, User, CartItem, OrderItem, HeroBanner } from '../types';
import { INITIAL_USERS } from '../data';
import { 
  ShoppingBag, Search, Star, Heart, Trash2, ArrowRight, CheckCircle, 
  MapPin, Phone, CreditCard, ChevronLeft, ChevronRight, Package, RefreshCw, X, Download, User as UserIcon, LogOut,
  HelpCircle, ChevronDown, ChevronUp, FileText, Truck, RotateCcw, Shield, Check, Info, Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  password_hash, password_verify, 
  get_login_attempts_state, increment_login_attempts, reset_login_attempts, 
  generate_csrf_token 
} from '../lib/auth';


interface CustomerPortalProps {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  orders: Order[];
  reviews: Review[];
  coupons: Coupon[];
  settings: ThemeSettings;
  cart: CartItem[];
  wishlist: string[];
  currentUser: User | null;
  heroBanners: HeroBanner[];
  users: User[];
  onAddToCart: (id: string, qty: number) => void;
  onRemoveFromCart: (id: string) => void;
  onUpdateCartQuantity: (id: string, qty: number) => void;
  onPlaceOrder: (order: Order) => void;
  onAddReview: (review: Review) => void;
  onCancelOrder: (orderId: string) => void;
  onToggleWishlist: (id: string) => void;
  onSetCurrentUser: (user: User | null) => void;
  onSetUsers: React.Dispatch<React.SetStateAction<User[]>>;
  browserUrl?: string;
  onNavigate?: (url: string) => void;
}

export default function CustomerPortal({
  products,
  categories,
  brands,
  orders,
  reviews,
  coupons,
  settings,
  cart,
  wishlist,
  currentUser,
  heroBanners,
  users,
  onAddToCart,
  onRemoveFromCart,
  onUpdateCartQuantity,
  onPlaceOrder,
  onAddReview,
  onCancelOrder,
  onToggleWishlist,
  onSetCurrentUser,
  onSetUsers,
  browserUrl,
  onNavigate
}: CustomerPortalProps) {
  
  // Navigation & Page State
  const [activeSubTab, setActiveSubTab] = useState<'home' | 'catalog' | 'wishlist' | 'orders' | 'profile' | 'help' | 'cart' | 'checkout'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Helper function to manage synced browser navigation redirections
  const navigateTo = (tabName: 'home' | 'catalog' | 'wishlist' | 'orders' | 'profile' | 'help' | 'cart' | 'checkout') => {
    setActiveSubTab(tabName);
    setSelectedProductId(null);
    if (tabName === 'checkout') {
      setCheckoutStep('shipping'); // default to shipping step on dedicated checkout page
    } else {
      setCheckoutStep('cart');
    }
    
    // Notify browser URL bar
    if (onNavigate) {
      if (tabName === 'home') onNavigate('https://www.apexstore.com/');
      else if (tabName === 'cart') onNavigate('https://www.apexstore.com/cart.php');
      else if (tabName === 'checkout') onNavigate('https://www.apexstore.com/checkout.php');
      else if (tabName === 'wishlist') onNavigate('https://www.apexstore.com/wishlist.php');
      else if (tabName === 'orders') onNavigate('https://www.apexstore.com/orders.php');
      else if (tabName === 'profile') onNavigate('https://www.apexstore.com/profile.php');
      else if (tabName === 'help') onNavigate('https://www.apexstore.com/help.php');
      else if (tabName === 'catalog') onNavigate('https://www.apexstore.com/catalog.php');
    }
  };

  // Synchronize on urlInput changes inside browser
  useEffect(() => {
    if (!browserUrl) return;
    const path = browserUrl.trim().toLowerCase();
    
    if (path.includes('cart.php') || path.endsWith('/cart') || path.includes('/cart.php')) {
      setActiveSubTab('cart');
      setSelectedProductId(null);
    } else if (path.includes('checkout.php') || path.endsWith('/checkout') || path.includes('/checkout.php')) {
      setActiveSubTab('checkout');
      setCheckoutStep('shipping');
      setSelectedProductId(null);
    } else if (path.includes('orders.php') || path.includes('my-orders') || path.endsWith('/orders')) {
      setActiveSubTab('orders');
      setSelectedProductId(null);
    } else if (path.includes('wishlist.php') || path.endsWith('/wishlist')) {
      setActiveSubTab('wishlist');
      setSelectedProductId(null);
    } else if (path.includes('profile.php') || path.endsWith('/profile')) {
      setActiveSubTab('profile');
      setSelectedProductId(null);
    } else if (path.includes('help.php') || path.endsWith('/help')) {
      setActiveSubTab('help');
      setSelectedProductId(null);
    } else if (path.includes('catalog.php') || path.endsWith('/catalog') || path.endsWith('/shop')) {
      setActiveSubTab('catalog');
      setSelectedProductId(null);
    } else if (path === 'https://www.apexstore.com/' || path === 'https://www.apexstore.com/index.php' || path.endsWith('/index.php') || path.endsWith('apexstore.com/')) {
      setActiveSubTab('home');
      setSelectedProductId(null);
    }
  }, [browserUrl]);

  // Responsive / Dropdown / Live Search / Mini-Cart States
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<Product[]>([]);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const [activeHelpSection, setActiveHelpSection] = useState<'contact' | 'faq' | 'shipping' | 'returns' | 'privacy' | 'terms'>('contact');

  // Interactive Payment States
  const [razorpayModalOpen, setRazorpayModalOpen] = useState(false);
  const [rzpLoading, setRzpLoading] = useState(false);
  const [uploadedUpiScreengrab, setUploadedUpiScreengrab] = useState<string>('');
  const [enteredUpiTxId, setEnteredUpiTxId] = useState('');
  const [rzpCardName, setRzpCardName] = useState('');
  const [rzpCardNum, setRzpCardNum] = useState('');
  const [rzpCardExpiry, setRzpCardExpiry] = useState('');
  const [rzpCardCvv, setRzpCardCvv] = useState('');
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  
  // Real-time recommendation indexer (AJAX-like response simulation)
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchSuggestions([]);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    const hits = products.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.sku.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q)
    );
    setSearchSuggestions(hits.slice(0, 5));
  }, [searchQuery, products]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<number>(1500);
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'rating' | 'latest'>('latest');
  
  // Checkout & Cart State
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'payment' | 'completed'>('cart');
  const [isAjaxSyncing, setIsAjaxSyncing] = useState(false);
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  
  // Form input states
  const [shippingForm, setShippingForm] = useState({
    fullName: currentUser?.fullName || '',
    address: currentUser?.address || '',
    city: currentUser?.city || '',
    state: currentUser?.state || '',
    zipCode: currentUser?.zipCode || '',
    phone: currentUser?.phone || ''
  });
  
  const [billingForm, setBillingForm] = useState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: ''
  });
  
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi' | 'stripe' | 'razorpay'>('cod');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);

  // Review fields
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    username: currentUser?.fullName || '',
    email: currentUser?.email || '',
    comment: ''
  });
  const [reviewToast, setReviewToast] = useState(false);

  // Hero section slider indexing
  const [activeSlide, setActiveSlide] = useState(0);
  const [openInternalPage, setOpenInternalPage] = useState<string | null>(null);

  // Helper for real-time quantity validation and simulated AJAX latency synced totals
  const triggerAjaxValueUpdate = (productId: string, qtyInput: number, stock: number) => {
    setIsAjaxSyncing(true);
    let validatedQty = Math.max(1, qtyInput);
    if (validatedQty > stock) {
      validatedQty = stock;
    }
    onUpdateCartQuantity(productId, validatedQty);
    setTimeout(() => {
      setIsAjaxSyncing(false);
    }, 450); // simulated latency
  };

  // Stateful manual traditional authentication configurations
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authType, setAuthType] = useState<'login' | 'register' | 'forgot'>('login');
  
  // Login input state fields
  const [loginEmailOrPhone, setLoginEmailOrPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Registration input state fields
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  
  // Forgot password input state fields
  const [forgotEmail, setForgotEmail] = useState('');
  
  // Validation status, locks feedback, success banners
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [customerLockoutState, setCustomerLockoutState] = useState<{ isLocked: boolean; remainingSeconds: number }>({ isLocked: false, remainingSeconds: 0 });

  // Handle standard login submit
  const handleCustomerLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!loginEmailOrPhone || !loginPassword) {
      setAuthError('Both validation fields are strictly mandatory.');
      return;
    }

    const cacheKey = loginEmailOrPhone.trim().toLowerCase();
    
    // Check account-per lockout
    const checkLimit = get_login_attempts_state(cacheKey);
    if (checkLimit.isLocked) {
      setAuthError(`shopper security block active. Please retry in ${checkLimit.remainingSeconds} seconds.`);
      setCustomerLockoutState({ isLocked: true, remainingSeconds: checkLimit.remainingSeconds });
      return;
    }

    // Lookup user by email or mobile phone number
    const matchedUser = users.find(u => 
      u.email.trim().toLowerCase() === cacheKey || 
      u.phone.trim().replace(/\s+/g, '') === loginEmailOrPhone.trim().replace(/\s+/g, '')
    );

    if (matchedUser) {
      const isCorrectPassword = password_verify(loginPassword, matchedUser.password || '');
      
      if (isCorrectPassword) {
        if (matchedUser.status === 'blocked') {
          setAuthError('This shopper account is currently blocked by administration staff.');
          return;
        }

        // Successfully authenticated! Lockout reset
        reset_login_attempts(cacheKey);
        onSetCurrentUser(matchedUser);
        setAuthSuccess('Validate Identity: Success! Welcome back.');
        setTimeout(() => {
          setIsAuthModalOpen(false);
          setAuthSuccess('');
          // Clear forms
          setLoginEmailOrPhone('');
          setLoginPassword('');
        }, 1200);
      } else {
        const updated = increment_login_attempts(cacheKey);
        if (updated.isLocked) {
          setAuthError(`shopper account locked due to too many failed attempts. Please retry in ${updated.remainingSeconds} seconds.`);
          setCustomerLockoutState({ isLocked: true, remainingSeconds: updated.remainingSeconds });
        } else {
          setAuthError(`Invalid email address/mobile or validation password credentials. Attempt ${updated.attempts}/5.`);
        }
      }
    } else {
      // General increment for security harvesting prevention
      const updated = increment_login_attempts(cacheKey);
      if (updated.isLocked) {
        setAuthError(`shopper account locked due to too many failed attempts. Please retry in ${updated.remainingSeconds} seconds.`);
        setCustomerLockoutState({ isLocked: true, remainingSeconds: updated.remainingSeconds });
      } else {
        setAuthError('Invalid email address/mobile or validation password credentials.');
      }
    }
  };

  // Handle standard customer registration
  const handleCustomerRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!regFullName || !regEmail || !regPhone || !regPassword || !regConfirmPassword) {
      setAuthError('All registration fields are strictly mandatory.');
      return;
    }

    // Length check
    if (regPassword.length < 6) {
      setAuthError('Security password must span at least 6 characters.');
      return;
    }

    // Confirm watch
    if (regPassword !== regConfirmPassword) {
      setAuthError('Confirm password field must exactly match.');
      return;
    }

    // Email uniqueness check
    const emailUnique = !users.some(u => u.email.trim().toLowerCase() === regEmail.trim().toLowerCase());
    if (!emailUnique) {
      setAuthError('Email identifier is registered already with another customer.');
      return;
    }

    // Phone mobile uniqueness check
    const trimmedPhone = regPhone.trim().replace(/\s+/g, '');
    const phoneUnique = !users.some(u => u.phone.trim().replace(/\s+/g, '') === trimmedPhone);
    if (!phoneUnique) {
      setAuthError('Mobile number is registered already with another customer.');
      return;
    }

    // Create user object
    const createdHash = password_hash(regPassword);
    const newShopperUser: User = {
      id: 'usr-' + Math.random().toString(36).substring(2, 9),
      fullName: regFullName.trim(),
      email: regEmail.trim().toLowerCase(),
      phone: regPhone.trim(),
      password: createdHash,
      address: '102 Innovation Drive, Tech City',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      status: 'active',
      role: 'customer'
    };

    onSetUsers(prev => [...prev, newShopperUser]);
    setAuthSuccess('★ Registration completed! Proceeding to Sign In tab.');
    
    // Clear registration fields
    setRegFullName('');
    setRegEmail('');
    setRegPhone('');
    setRegPassword('');
    setRegConfirmPassword('');

    setTimeout(() => {
      setAuthSuccess('');
      setAuthType('login');
    }, 1800);
  };

  // Handle forgot password mock trigger
  const handleCustomerForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!forgotEmail) {
      setAuthError('Email address is strictly mandatory.');
      return;
    }

    const existingUser = users.find(u => u.email.trim().toLowerCase() === forgotEmail.trim().toLowerCase());
    if (!existingUser) {
      setAuthError('No customer profile handles that email address.');
    } else {
      setAuthSuccess('★ Password reset instructions dispatched to your inbox!');
      setForgotEmail('');
      setTimeout(() => {
        setAuthSuccess('');
        setAuthType('login');
      }, 2500);
    }
  };

  const activeBanners = React.useMemo(() => {
    const active = heroBanners.filter(b => b.status === 'active');
    if (active.length > 0) {
      return [...active].sort((a, b) => a.display_order - b.display_order);
    }
    return [
      {
        id: 'fallback-1',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&auto=format&fit=crop&q=80',
        main_heading: 'The Apex Peak Performance Gear',
        sub_heading: 'Premium workspaces, laptops, and ultra-comfortable ergonomic components structured for professional creators.',
        button_text: 'Browse Store Items',
        link_type: 'internal' as const,
        link_target: 'Offers',
        display_order: 1,
        status: 'active' as const,
        created_at: '2026-06-20',
        updated_at: '2026-06-20'
      }
    ];
  }, [heroBanners]);

  useEffect(() => {
    if (activeSlide >= activeBanners.length) {
      setActiveSlide(0);
    }
  }, [activeBanners, activeSlide]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % activeBanners.length);
    }, 5000); // Auto-slide every 5 seconds
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  const handleHeroButtonClick = (banner: any) => {
    if (banner.link_type === 'product') {
      const prod = products.find(p => p.id === banner.link_target || p.sku === banner.link_target);
      if (prod) {
        setSelectedProductId(prod.id);
        setActiveSubTab('catalog');
      } else {
        setActiveSubTab('catalog');
      }
    } else if (banner.link_type === 'category') {
      setSelectedCategory(banner.link_target);
      setActiveSubTab('catalog');
    } else if (banner.link_type === 'custom') {
      if (banner.link_target) {
        window.open(banner.link_target, '_blank');
      }
    } else if (banner.link_type === 'internal') {
      if (banner.link_target === 'Offers') {
        setActiveSubTab('catalog');
        setSearchQuery('Apex');
      } else if (banner.link_target === 'New Arrivals') {
        setActiveSubTab('catalog');
        setSelectedCategory(null);
        setSortBy('latest');
      } else {
        setOpenInternalPage(banner.link_target);
      }
    }
  };

  // Sync shipping form if user switches or loads
  useEffect(() => {
    if (currentUser) {
      setShippingForm({
        fullName: currentUser.fullName,
        address: currentUser.address,
        city: currentUser.city,
        state: currentUser.state,
        zipCode: currentUser.zipCode,
        phone: currentUser.phone
      });
      setReviewForm(prev => ({
        ...prev,
        username: currentUser.fullName,
        email: currentUser.email
      }));
    }
  }, [currentUser]);

  // Catalog item listing parameters
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory ? p.category === selectedCategory : true;
    const matchesBrand = selectedBrand ? p.brand === selectedBrand : true;
    const effectivePrice = p.discountPrice || p.price;
    const matchesPrice = effectivePrice <= priceRange;
    return matchesSearch && matchesCat && matchesBrand && matchesPrice;
  }).sort((a, b) => {
    const priceA = a.discountPrice || a.price;
    const priceB = b.discountPrice || b.price;
    if (sortBy === 'price-asc') return priceA - priceB;
    if (sortBy === 'price-desc') return priceB - priceA;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 1; // latest
  });

  const featuredList = products.filter(p => p.isFeatured);
  const latestList = [...products].reverse().slice(0, 4);

  // Cart operations
  const cartWithProductDetails = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product
    };
  }).filter(item => item.product !== undefined) as { productId: string; quantity: number; product: Product }[];

  const cartSubtotal = cartWithProductDetails.reduce((sum, item) => {
    const price = item.product.discountPrice || item.product.price;
    return sum + (price * item.quantity);
  }, 0);

  const appliedDiscount = appliedCoupon
    ? appliedCoupon.discountType === 'percentage'
      ? (cartSubtotal * appliedCoupon.discountValue) / 100
      : appliedCoupon.discountValue
    : 0;

  const shippingCharges = cartSubtotal > 1500 || cartSubtotal === 0 ? 0 : 15;
  const taxAmount = Math.round(cartSubtotal * 0.1);
  const cartGrandTotal = Math.max(0, cartSubtotal + shippingCharges + taxAmount - appliedDiscount);

  // Coupon helper
  const handleApplyCoupon = () => {
    const found = coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());
    if (found) {
      setAppliedCoupon(found);
      alert(`Coupon "${found.code}" applied! You save $${found.discountType === 'percentage' ? found.discountValue + '%' : '$' + found.discountValue}`);
    } else {
      alert('Invalid check token or coupon has expired.');
    }
  };

  // Submit Review Flow
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    const newRev: Review = {
      id: 'rev-' + Math.random().toString(36).substr(2, 9),
      productId: selectedProductId,
      userName: reviewForm.username || 'Anonymous',
      email: reviewForm.email,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
      status: 'approved', // Auto approved for high-fidelity interactive simulation sandbox
      date: new Date().toISOString().split('T')[0]
    };
    onAddReview(newRev);
    setReviewForm(prev => ({ ...prev, comment: '' }));
    setReviewToast(true);
    setTimeout(() => setReviewToast(false), 3000);
  };

  // Checkout Placement Handler
  const handlePlaceOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Must be authenticated to finalize checkout.');
      return;
    }

    // Capture the items
    const orderItems: OrderItem[] = cartWithProductDetails.map(item => ({
      productId: item.productId,
      productName: item.product.name,
      price: item.product.discountPrice || item.product.price,
      quantity: item.quantity,
      image: item.product.images[0]
    }));

    if (paymentMethod === 'razorpay') {
      // Open simulated Razorpay popup screen instead of instant order placement
      setRazorpayModalOpen(true);
      return;
    }

    const newOrder: Order = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      userId: currentUser.id,
      userEmail: currentUser.email,
      shippingAddress: shippingForm,
      billingAddress: billingSameAsShipping ? shippingForm : billingForm,
      items: orderItems,
      subtotal: cartSubtotal,
      discount: appliedDiscount,
      couponCode: appliedCoupon?.code,
      total: cartGrandTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : paymentMethod === 'upi' ? 'pending' : 'completed',
      orderStatus: paymentMethod === 'cod' ? 'Processing' : paymentMethod === 'upi' ? 'Pending Payment' : 'Paid',
      paymentDetails: paymentMethod === 'upi' ? {
        transactionId: enteredUpiTxId || 'TXN-' + Math.floor(100000 + Math.random() * 900000),
        upiScreenshot: uploadedUpiScreengrab || 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80'
      } : undefined,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    onPlaceOrder(newOrder);
    setPlacedOrder(newOrder);
    setCheckoutStep('completed');
    setAppliedCoupon(null);
    setCouponCode('');
  };

  // Helper trigger to place the Razorpay order when simulation succeeds
  const handleCompleteRazorpayPayment = (simulatedTxId: string, customStatus: 'Paid' | 'Pending Payment' = 'Paid') => {
    if (!currentUser) return;
    
    const orderItems: OrderItem[] = cartWithProductDetails.map(item => ({
      productId: item.productId,
      productName: item.product.name,
      price: item.product.discountPrice || item.product.price,
      quantity: item.quantity,
      image: item.product.images[0]
    }));

    const newOrder: Order = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      userId: currentUser.id,
      userEmail: currentUser.email,
      shippingAddress: shippingForm,
      billingAddress: billingSameAsShipping ? shippingForm : billingForm,
      items: orderItems,
      subtotal: cartSubtotal,
      discount: appliedDiscount,
      couponCode: appliedCoupon?.code,
      total: cartGrandTotal,
      paymentMethod: 'razorpay',
      paymentStatus: customStatus === 'Paid' ? 'completed' : 'pending',
      orderStatus: customStatus === 'Paid' ? 'Paid' : 'Pending Payment',
      paymentDetails: {
        transactionId: simulatedTxId,
        upiScreenshot: ''
      },
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    onPlaceOrder(newOrder);
    setPlacedOrder(newOrder);
    setCheckoutStep('completed');
    setAppliedCoupon(null);
    setCouponCode('');
    setRazorpayModalOpen(false);
  };

  // Guest Account Quick Loader Helper
  const handleGuestLogin = () => {
    onSetCurrentUser(INITIAL_USERS[0]);
  };

  // Image zoom toggle references in detail view
  const [detailActiveImage, setDetailActiveImage] = useState<string>('');

  const handleProductDetailOpen = (pId: string) => {
    setSelectedProductId(pId);
    const prod = products.find(p => p.id === pId);
    if (prod) {
      setDetailActiveImage(prod.images[0]);
    }
  };

  const selectedProductDetails = products.find(p => p.id === selectedProductId);
  const selectedProductReviews = reviews.filter(r => r.productId === selectedProductId && r.status === 'approved');

  // Dynamic cart indicators helper
  const totalItemsCount = cart.reduce((tot, item) => tot + item.quantity, 0);

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans leading-normal">
      
      {/* 1. TOP GLOBAL NAVIGATION HEADER */}
      <header className="bg-white border-b border-slate-100 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between relative">
                  {/* Logo Brand Title */}
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => navigateTo('home')}
              className="text-2xl font-black text-indigo-600 tracking-tight flex items-center space-x-2 shrink-0"
              id="header-brand-logo"
            >
              <ShoppingBag className="w-7 h-7 text-indigo-600" />
              <span className="bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">{settings.websiteName}</span>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-6 text-xs font-bold uppercase tracking-wider relative">
              <button 
                onClick={() => navigateTo('home')}
                className={`transition-colors py-2 ${activeSubTab === 'home' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
                id="nav-home"
              >
                Home
              </button>
              
              <button 
                onClick={() => navigateTo('catalog')}
                className={`transition-colors py-2 ${activeSubTab === 'catalog' && !selectedCategory ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
                id="nav-shop"
              >
                Shop
              </button>

              {/* Departments Trigger Dropdown */}
              <div 
                className="relative"
                onMouseEnter={() => setIsCategoriesDropdownOpen(true)}
                onMouseLeave={() => setIsCategoriesDropdownOpen(false)}
              >
                <button 
                  onClick={() => { setActiveSubTab('catalog'); setSelectedProductId(null); }}
                  className={`transition-colors py-2 flex items-center space-x-1 ${activeSubTab === 'catalog' && selectedCategory ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
                  id="nav-categories"
                >
                  <span>Categories</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {/* Categories Dropdown Panel */}
                <AnimatePresence>
                  {isCategoriesDropdownOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute left-0 top-full mt-1 bg-white border border-slate-100 rounded-2xl shadow-xl p-3 w-64 z-50 grid grid-cols-1 gap-1"
                    >
                      <div className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider px-3 py-1.5 border-b border-slate-50 mb-1">
                        Select Department
                      </div>
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSelectedCategory(cat.name);
                            setActiveSubTab('catalog');
                            setSelectedProductId(null);
                            setCheckoutStep('cart');
                            setIsCategoriesDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-50/50 hover:text-indigo-600 flex items-center justify-between transition ${selectedCategory === cat.name ? 'text-indigo-600 bg-indigo-50/30' : 'text-slate-600'}`}
                        >
                          <span>{cat.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button 
                onClick={() => { setActiveSubTab('help'); setSelectedProductId(null); }}
                className={`transition-colors py-2 flex items-center space-x-1 ${activeSubTab === 'help' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
                id="nav-help"
              >
                <HelpCircle className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
                <span>Help</span>
              </button>

              <button 
                onClick={() => setOpenInternalPage('Offers')}
                className="text-slate-500 hover:text-slate-800 transition-colors py-2"
                id="nav-offers"
              >
                Offers
              </button>
            </nav>
          </div>

          {/* Interactive Live Search Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-sm mx-6 relative" id="header-search-bar">
            <div className="relative w-full">
              <input 
                type="text" 
                placeholder="Search products, SKU, brand..." 
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSuggestionsOpen(true);
                }}
                onFocus={() => setIsSuggestionsOpen(true)}
                className="w-full bg-slate-50 border border-slate-200 text-xs px-4 py-2.5 pl-10 pr-4 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 font-bold"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* AJAX-like Auto-complete Recommendations Panel */}
            <AnimatePresence>
              {isSuggestionsOpen && searchQuery.trim() !== '' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl overflow-hidden z-50"
                >
                  <div className="p-3 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 flex items-center justify-between">
                    <span>Live Suggestions</span>
                    <span className="text-slate-400 font-mono text-[9px]">{searchSuggestions.length} found</span>
                  </div>
                  {searchSuggestions.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 italic">
                      No matching products found. Try typing another term!
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                      {searchSuggestions.map((prod) => (
                        <button
                          key={prod.id}
                          onClick={() => {
                            handleProductDetailOpen(prod.id);
                            setIsSuggestionsOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-left p-3 hover:bg-indigo-50/30 flex items-center gap-3 transition"
                        >
                          <img src={prod.images[0]} alt={prod.name} className="w-9 h-9 object-contain bg-slate-50 rounded-lg shrink-0 border" />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-slate-800 truncate">{prod.name}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">SKU: {prod.sku} • {prod.brand}</p>
                          </div>
                          <div className="text-right shrink-0">
                            {prod.discountPrice < prod.price ? (
                              <>
                                <p className="text-xs font-extrabold text-rose-600">${prod.discountPrice}</p>
                                <p className="text-[9px] text-slate-400 line-through">${prod.price}</p>
                              </>
                            ) : (
                              <p className="text-xs font-extrabold text-slate-700">${prod.price}</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                    <button
                      onClick={() => {
                        setSelectedCategory(null);
                        setActiveSubTab('catalog');
                        setIsSuggestionsOpen(false);
                      }}
                      className="text-[10px] font-extrabold text-indigo-600 hover:underline"
                    >
                      Browse All Catalog Products
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Operations Area (Cart, Wishlist, Profile etc.) */}
          <div className="flex items-center space-x-3.5 shrink-0">
            
            {/* Wishlist Button Link */}
            <button 
              onClick={() => { setActiveSubTab('wishlist'); setSelectedProductId(null); }}
              className="relative p-2.5 hover:bg-slate-50 text-slate-500 hover:text-rose-500 rounded-full transition hidden sm:inline-flex"
              title="My Wishlist"
              id="header-wishlist-button"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Icon with Hoverable/Clickable Mini-Cart Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setIsMiniCartOpen(true)}
              onMouseLeave={() => setIsMiniCartOpen(false)}
            >
              <button 
                onClick={() => navigateTo('cart')}
                className="relative p-2.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 rounded-full transition"
                title="View Shoppings Cart"
                id="header-cart-icon"
              >
                <ShoppingBag className="w-5 h-5 text-indigo-600" />
                {totalItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[9px] font-bold rounded-full w-4.5 h-4.5 flex items-center justify-center border border-white">
                    {totalItemsCount}
                  </span>
                )}
              </button>

              {/* Mini Cart Dropdown Panel */}
              <AnimatePresence>
                {isMiniCartOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-full mt-2 bg-white border border-slate-150 rounded-2xl shadow-2xl w-80 z-50 p-4 font-sans text-left"
                  >
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
                      <span className="text-xs font-black text-slate-800">Shopping Cart ({totalItemsCount})</span>
                      <button 
                        onClick={() => { navigateTo('cart'); setIsMiniCartOpen(false); }}
                        className="text-[10px] font-bold text-indigo-600 hover:underline"
                      >
                        View Full Basket
                      </button>
                    </div>

                    {cartWithProductDetails.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 italic text-xs">
                        Your cart basket is empty.
                      </div>
                    ) : (
                      <>
                        <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                          {cartWithProductDetails.map((item) => {
                            const price = item.product.discountPrice || item.product.price;
                            return (
                              <div key={item.productId} className="flex gap-3 text-xs items-center">
                                <img src={item.product.images[0]} alt={item.product.name} className="w-10 h-10 object-contain bg-slate-50 rounded-lg border border-slate-100/60 grow-0 shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-bold text-slate-800 truncate">{item.product.name}</h4>
                                  <p className="text-slate-400 text-[10px] mt-0.5">{item.quantity} x ${price}</p>
                                </div>
                                <button
                                  onClick={() => onRemoveFromCart(item.productId)}
                                  className="text-slate-300 hover:text-rose-500 transition p-1 shrink-0"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                          <button
                            onClick={() => {
                              navigateTo('cart');
                              setIsMiniCartOpen(false);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-center text-[11px] py-2 px-4 rounded-xl transition shadow"
                          >
                            View Full Basket
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Custom Account Drawer / Controls */}
            {currentUser ? (
              <div className="relative flex items-center space-x-2 pl-3 border-l border-slate-150">
                <button 
                  onClick={() => { setActiveSubTab('profile'); setSelectedProductId(null); }}
                  className="flex items-center space-x-1.5 text-slate-700 hover:text-indigo-600 transition"
                  title="My Account Settings"
                  id="header-my-account-tab"
                >
                  <UserIcon className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-bold max-w-[80px] truncate hidden md:inline">{currentUser.fullName.split(' ')[0]}</span>
                </button>
                <button 
                  onClick={() => onSetCurrentUser(null)}
                  className="text-slate-400 hover:text-rose-500 p-1 rounded-full transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => { setIsAuthModalOpen(true); setAuthType('login'); setAuthError(''); setAuthSuccess(''); }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-full transition shadow-sm"
                id="header-login-register-button"
              >
                Sign In
              </button>
            )}

            {/* Responsive Mobile Hamburgers Menu Trigger */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-800 focus:outline-none"
              title="Toggle Menu"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Sub-menu panels */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden bg-slate-50 border-t border-slate-100 divide-y divide-slate-100 overflow-hidden"
            >
              <div className="p-4 space-y-2">
                {/* Mobile Search bar */}
                <div className="relative mb-3">
                  <input 
                    type="text" 
                    placeholder="Search query..." 
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsSuggestionsOpen(true);
                    }}
                    className="w-full bg-white border text-xs px-4 py-2.5 pl-10 rounded-xl"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                </div>

                <button 
                  onClick={() => { navigateTo('home'); setIsMobileMenuOpen(false); }}
                  className="w-full text-left py-2 px-3 text-xs font-bold text-slate-700 hover:bg-white rounded-xl"
                >
                  Home
                </button>
                <button 
                  onClick={() => { navigateTo('catalog'); setIsMobileMenuOpen(false); }}
                  className="w-full text-left py-2 px-3 text-xs font-bold text-slate-700 hover:bg-white rounded-xl"
                >
                  Shop Catalog
                </button>
                <button 
                  onClick={() => { navigateTo('help'); setIsMobileMenuOpen(false); }}
                  className="w-full text-left py-2 px-3 text-xs font-bold text-slate-700 hover:bg-white rounded-xl"
                >
                  Help Center
                </button>
                <button 
                  onClick={() => { setOpenInternalPage('Offers'); setIsMobileMenuOpen(false); }}
                  className="w-full text-left py-2 px-3 text-xs font-bold text-slate-700 hover:bg-white rounded-xl"
                >
                  Discount Offers
                </button>
                
                {currentUser && (
                  <>
                    <button 
                      onClick={() => { setActiveSubTab('orders'); setSelectedProductId(null); setIsMobileMenuOpen(false); }}
                      className="w-full text-left py-2 px-3 text-xs font-bold text-indigo-650 hover:bg-white rounded-xl"
                    >
                      My Orders ({orders.filter(o => o.userId === currentUser.id).length})
                    </button>
                    <button 
                      onClick={() => { setActiveSubTab('profile'); setSelectedProductId(null); setIsMobileMenuOpen(false); }}
                      className="w-full text-left py-2 px-3 text-xs font-bold text-slate-700 hover:bg-white rounded-xl"
                    >
                      My Account Profile
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. LIVE SANDBOX STOREFRONT HOMEPAGE TAB */}
      {activeSubTab === 'home' && !selectedProductId && (
        <div>
          {/* Automatic Infinite Slides Slider banner */}
          <div className="relative w-full overflow-hidden bg-slate-900 text-white h-[380px] md:h-[460px] group shadow-inner">
            <AnimatePresence mode="wait">
              {activeBanners[activeSlide] && (
                <motion.div
                  key={activeSlide}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url(${activeBanners[activeSlide].image})` }}
                >
                  <div className="max-w-7xl mx-auto px-6 md:px-12 h-full flex items-center">
                    <div className="max-w-xl text-left">
                      <motion.span 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="bg-indigo-500/30 border border-indigo-400/40 text-indigo-300 font-bold text-[10px] tracking-widest uppercase px-3 py-1 rounded-full mb-4 inline-block"
                      >
                        Premium Equipment Shop
                      </motion.span>
                      <motion.h1 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4"
                      >
                        {activeBanners[activeSlide].main_heading}
                      </motion.h1>
                      <motion.p 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-200 text-sm md:text-md mb-8 leading-relaxed font-light"
                      >
                        {activeBanners[activeSlide].sub_heading}
                      </motion.p>
                      <motion.button 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        onClick={() => handleHeroButtonClick(activeBanners[activeSlide])}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3.5 rounded-full shadow transition-all hover:translate-x-1"
                      >
                        {activeBanners[activeSlide].button_text || 'View Details'}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Slider Arrows */}
            {activeBanners.length > 1 && (
              <>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveSlide((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/25 hover:bg-indigo-600 border border-white/10 flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100 backdrop-blur-xs"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveSlide((prev) => (prev + 1) % activeBanners.length);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/25 hover:bg-indigo-600 border border-white/10 flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100 backdrop-blur-xs"
                  aria-label="Next Slide"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Slide Navigation Dots */}
            {activeBanners.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
                {activeBanners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${activeSlide === idx ? 'bg-indigo-500 w-6' : 'bg-white/45 hover:bg-white/70'}`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-16">
            
            {/* Category Badges Filter Trigger Buttons */}
            <section>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6 flex items-center">
                <ChevronRight className="w-5 h-5 mr-1 text-indigo-500" />
                Featured Categories
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {categories.map((cat) => (
                  <button 
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.name); setActiveSubTab('catalog'); }}
                    className="group block relative rounded-2xl overflow-hidden shadow-sm h-44 hover:shadow-md transition text-left"
                  >
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-4">
                      <div>
                        <h3 className="text-white font-bold text-base">{cat.name}</h3>
                        <p className="text-slate-300 text-[11px] truncate max-w-[200px] mt-0.5">{cat.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Featured Section Grid */}
            <section>
              <div className="flex justify-between items-end mb-6">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">Featured Releases</h2>
                <button onClick={() => setActiveSubTab('catalog')} className="text-indigo-600 hover:text-indigo-800 text-xs font-bold flex items-center">
                  <span>View Full Listing</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredList.map((prod) => {
                  const isWish = wishlist.includes(prod.id);
                  return (
                    <div key={prod.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/50 hover:shadow-md transition flex flex-col justify-between h-full relative">
                      {/* Heart Wishlist absolute toggle */}
                      <button 
                        onClick={() => onToggleWishlist(prod.id)}
                        className={`absolute top-4 right-4 p-2.5 rounded-full shadow-sm z-10 transition-colors ${isWish ? 'bg-rose-50 text-rose-500' : 'bg-white text-slate-400 hover:text-rose-500'}`}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>

                      <button onClick={() => handleProductDetailOpen(prod.id)} className="block text-left group">
                        <div className="h-44 w-full rounded-xl bg-slate-50 overflow-hidden mb-4 p-2 flex items-center justify-center">
                          <img src={prod.images[0]} alt={prod.name} className="max-h-full max-w-full object-contain group-hover:scale-103 transition-transform duration-300" />
                        </div>
                        <span className="text-[10px] text-indigo-600 bg-indigo-50 font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">{prod.brand}</span>
                        <h3 className="font-bold text-sm text-slate-800 leading-snug mt-2 group-hover:text-indigo-600 transition-colors line-clamp-2 min-h-[40px]">{prod.name}</h3>
                      </button>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                        <div>
                          {prod.discountPrice ? (
                            <div className="flex items-baseline space-x-1.5">
                              <span className="text-sm font-extrabold text-indigo-600">${prod.discountPrice}</span>
                              <span className="text-[11px] text-slate-400 line-through">${prod.price}</span>
                            </div>
                          ) : (
                            <span className="text-sm font-extrabold text-slate-800">${prod.price}</span>
                          )}
                          <p className={`text-[9.5px] font-bold mt-0.5 ${prod.stock > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                            {prod.stock > 0 ? `${prod.stock} left` : 'Out of Stock'}
                          </p>
                        </div>
                        <button 
                          onClick={() => onAddToCart(prod.id, 1)}
                          disabled={prod.stock < 1}
                          className="bg-slate-150 hover:bg-indigo-600 hover:text-white text-slate-700 p-2 rounded-full transition disabled:opacity-40"
                          title="Add to Cart"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Banner Promotional layout with code Copy tool */}
            <section className="bg-indigo-950 rounded-3xl overflow-hidden p-8 md:p-12 text-white relative flex flex-col md:flex-row items-center justify-between shadow-md border-0">
              <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800)' }} />
              <div className="relative z-10 max-w-xl text-left">
                <span className="bg-indigo-500/30 border border-indigo-400 text-indigo-300 font-bold text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full mb-3 inline-block">Grand Opening Benefit</span>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">Claim 10% storewide deduction</h2>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed mb-6">Enjoy immediate discount deductions on your computer set-up gears. Register a profile, fill your shopping cart, and type the validation token below.</p>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-sm bg-white/10 px-3 py-1 rounded border border-white/20 font-bold text-indigo-200">WELCOME10</span>
                  <button 
                    onClick={() => { navigator.clipboard.writeText('WELCOME10'); alert('Promo coupon "WELCOME10" copied!'); }}
                    className="hover:underline text-indigo-400 font-bold text-xs"
                  >
                    Copy Token
                  </button>
                </div>
              </div>
              <div className="mt-8 md:mt-0 flex-shrink-0 z-10">
                <button 
                  onClick={() => { setActiveSubTab('catalog'); setSelectedCategory('Electronics'); }}
                  className="bg-white hover:bg-slate-100 text-indigo-950 font-bold text-xs px-6 py-4 rounded-full shadow transition-all duration-300"
                >
                  Shop Laptops & Phones
                </button>
              </div>
            </section>

            {/* Latest Products list */}
            <section className="pb-8">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6">Latest Arrivals</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {latestList.map((prod) => {
                  const isWish = wishlist.includes(prod.id);
                  return (
                    <div key={prod.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/50 hover:shadow-md transition flex flex-col justify-between h-full relative">
                      <button 
                        onClick={() => onToggleWishlist(prod.id)}
                        className={`absolute top-4 right-4 p-2.5 rounded-full shadow-sm z-10 transition-colors ${isWish ? 'bg-rose-50 text-rose-500' : 'bg-white text-slate-400 hover:text-rose-500'}`}
                      >
                        <Heart className="w-4 h-4 fill-current animate-hover" />
                      </button>

                      <button onClick={() => handleProductDetailOpen(prod.id)} className="block text-left group">
                        <div className="h-44 w-full rounded-xl bg-slate-50 overflow-hidden mb-4 p-2 flex items-center justify-center">
                          <img src={prod.images[0]} alt={prod.name} className="max-h-full max-w-full object-contain group-hover:scale-103 transition-transform duration-300" />
                        </div>
                        <span className="text-[10px] text-indigo-600 bg-indigo-50 font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">{prod.brand}</span>
                        <h3 className="font-bold text-sm text-slate-800 leading-snug mt-2 group-hover:text-indigo-600 transition-colors line-clamp-2 min-h-[40px]">{prod.name}</h3>
                      </button>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                        <div>
                          {prod.discountPrice ? (
                            <div className="flex items-baseline space-x-1.5">
                              <span className="text-sm font-extrabold text-indigo-600">${prod.discountPrice}</span>
                              <span className="text-[11px] text-slate-400 line-through">${prod.price}</span>
                            </div>
                          ) : (
                            <span className="text-sm font-extrabold text-slate-800">${prod.price}</span>
                          )}
                          <p className={`text-[9.5px] font-bold mt-0.5 ${prod.stock > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                            {prod.stock > 0 ? `${prod.stock} left` : 'Out of Stock'}
                          </p>
                        </div>
                        <button 
                          onClick={() => onAddToCart(prod.id, 1)}
                          disabled={prod.stock < 1}
                          className="bg-slate-150 hover:bg-indigo-600 hover:text-white text-slate-700 p-2 rounded-full transition disabled:opacity-40"
                          title="Add to Cart"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 3. CATALOG GRID LIST PAGE */}
      {activeSubTab === 'catalog' && !selectedProductId && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Catalog Filters Sideboards */}
            <div className="space-y-6">
              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 border-b border-slate-50 pb-3.5 mb-4 text-xs uppercase tracking-widest text-slate-400">Search Query</h3>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search name, brand..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs px-4 py-3 pl-9 rounded-xl focus:ring-1 focus:ring-indigo-500"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 border-b border-slate-50 pb-3.5 mb-4 text-xs uppercase tracking-widest text-slate-400">Categories</h3>
                <div className="space-y-2">
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between ${!selectedCategory ? 'bg-indigo-50/85 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    <span>All Products</span>
                    <span className="text-[10px] bg-white border px-1.5 py-0.5 rounded text-slate-400">{products.length}</span>
                  </button>
                  {categories.map(cat => {
                    const count = products.filter(p => p.category === cat.name).length;
                    return (
                      <button 
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between ${selectedCategory === cat.name ? 'bg-indigo-50/85 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`}
                      >
                        <span>{cat.name}</span>
                        <span className="text-[10px] bg-white border px-1.5 py-0.5 rounded text-slate-400">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 border-b border-slate-50 pb-3.5 mb-4 text-xs uppercase tracking-widest text-slate-400">Brands</h3>
                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={() => setSelectedBrand(null)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${!selectedBrand ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                  >
                    All Brands
                  </button>
                  {brands.map(brand => (
                    <button 
                      key={brand.id}
                      onClick={() => setSelectedBrand(brand.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${selectedBrand === brand.name ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                    >
                      {brand.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 border-b border-slate-50 pb-3.5 mb-4 text-xs uppercase tracking-widest text-slate-400">Max Wallet Cap</h3>
                <input 
                  type="range" 
                  min="50" 
                  max="1500" 
                  step="50"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-bold mt-2">
                  <span>$50</span>
                  <span className="text-indigo-600 font-black">${priceRange}</span>
                </div>
              </div>
            </div>

            {/* Catalog list grid body */}
            <div className="lg:col-span-3 space-y-6">
              {/* Toolbar */}
              <div className="bg-white border border-slate-100 rounded-2xl px-6 py-4 flex items-center justify-between shadow-sm">
                <span className="text-xs text-slate-400 font-semibold">{filteredProducts.length} premium gears match specifications</span>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Sort:</span>
                  <select 
                    value={sortBy}
                    onChange={(e: any) => setSortBy(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold px-3 py-2 text-slate-700"
                  >
                    <option value="latest">Latest Models</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>

              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {filteredProducts.map(prod => {
                    const isWish = wishlist.includes(prod.id);
                    return (
                      <div key={prod.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/50 hover:shadow-md transition flex flex-col justify-between h-full relative">
                        <button 
                          onClick={() => onToggleWishlist(prod.id)}
                          className={`absolute top-4 right-4 p-2.5 rounded-full shadow-sm z-10 transition-colors ${isWish ? 'bg-rose-50 text-rose-500' : 'bg-white text-slate-400 hover:text-rose-500'}`}
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </button>

                        <button onClick={() => handleProductDetailOpen(prod.id)} className="block text-left group">
                          <div className="h-40 w-full rounded-xl bg-slate-50 overflow-hidden mb-4 p-2 flex items-center justify-center">
                            <img src={prod.images[0]} alt={prod.name} className="max-h-full max-w-full object-contain group-hover:scale-103 transition-transform duration-300" />
                          </div>
                          <span className="text-[10px] text-indigo-600 bg-indigo-50 font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">{prod.brand}</span>
                          <h3 className="font-bold text-xs text-slate-800 leading-snug mt-2 group-hover:text-indigo-600 transition-colors line-clamp-2 min-h-[36px]">{prod.name}</h3>
                        </button>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                          <div>
                            {prod.discountPrice ? (
                              <div className="flex items-baseline space-x-1">
                                <span className="text-sm font-extrabold text-indigo-600">${prod.discountPrice}</span>
                                <span className="text-[10px] text-slate-400 line-through">${prod.price}</span>
                              </div>
                            ) : (
                              <span className="text-sm font-extrabold text-slate-800">${prod.price}</span>
                            )}
                            <p className={`text-[9px] font-bold mt-0.5 ${prod.stock > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                              {prod.stock > 0 ? `${prod.stock} in stock` : 'Sold out'}
                            </p>
                          </div>
                          <button 
                            onClick={() => onAddToCart(prod.id, 1)}
                            disabled={prod.stock < 1}
                            className="bg-slate-150 hover:bg-indigo-600 hover:text-white text-slate-700 p-2 rounded-full transition disabled:opacity-40"
                            title="Add to Cart"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white border rounded-2xl p-16 text-center text-slate-400 italic text-sm">
                  No products matched the active filtering parameters. Reset parameters and retry.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. PRODUCT DETAILS VIEW MODAL/PAGE */}
      {selectedProductId && selectedProductDetails && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <button 
            onClick={() => setSelectedProductId(null)}
            className="mb-6 text-slate-500 hover:text-indigo-600 text-xs font-bold flex items-center"
          >
            <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
            <span>Return to storefront index</span>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
            {/* Gallery panels */}
            <div>
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm h-96 flex items-center justify-center mb-4">
                <img src={detailActiveImage} alt="display" className="max-h-full max-w-full object-contain rounded-2xl" />
              </div>
              
              <div className="grid grid-cols-4 gap-4">
                {selectedProductDetails.images.map((img, i) => (
                  <button 
                    key={i}
                    onClick={() => setDetailActiveImage(img)}
                    className={`border rounded-2xl p-2 bg-white flex items-center justify-center aspect-square transition-all ${detailActiveImage === img ? 'border-indigo-600 group-shadow shadow-md' : 'border-slate-200 hover:border-slate-400'}`}
                  >
                    <img src={img} alt="thumb" className="max-h-full object-contain" />
                  </button>
                ))}
              </div>
            </div>

            {/* General parameters */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <span className="text-[10px] text-rose-600 bg-rose-50 font-bold uppercase tracking-widest px-3 py-1 rounded-full">{selectedProductDetails.brand}</span>
                  <span className="text-xs text-slate-400 font-mono">SKU: {selectedProductDetails.sku}</span>
                </div>
                <h1 className="text-2xl md:text-3.5xl font-extrabold text-slate-900 leading-tight mb-2">{selectedProductDetails.name}</h1>
                
                <div className="flex items-center space-x-2.5 mb-6">
                  <div className="flex text-amber-400 items-center">
                    <Star className="w-4 h-4 fill-current text-amber-400" />
                    <span className="text-xs font-extrabold text-slate-700 ml-1 mt-0.5">{selectedProductDetails.rating}</span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">( {selectedProductReviews.length} approved verified ratings )</span>
                </div>

                <div className="border-t border-b border-slate-100 py-6 mb-6">
                  {selectedProductDetails.discountPrice ? (
                    <div className="flex items-baseline space-x-3">
                      <span className="text-3xl font-black text-indigo-600">${selectedProductDetails.discountPrice}</span>
                      <span className="text-base text-slate-400 line-through">${selectedProductDetails.price}</span>
                    </div>
                  ) : (
                    <span className="text-3xl font-black text-slate-950">${selectedProductDetails.price}</span>
                  )}
                  <p className="text-xs font-bold text-emerald-600 mt-2">
                    {selectedProductDetails.stock > 0 ? `✓ Shelf active stock: ${selectedProductDetails.stock} units physical` : '⚠️ Temporarily out of storage stock'}
                  </p>
                </div>

                <div className="mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Item overview</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-light">{selectedProductDetails.description}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={() => onAddToCart(selectedProductDetails.id, 1)}
                    disabled={selectedProductDetails.stock < 1}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-4 rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-40"
                  >
                    Add Premium to Basket
                  </button>
                  <button 
                    onClick={() => onToggleWishlist(selectedProductDetails.id)}
                    className="p-3.5 bg-slate-150 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <Heart className="w-4.5 h-4.5 fill-current" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 border-t border-slate-150 pt-10">
            {/* Specs */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Technical Specifications</h3>
              <div className="bg-white border rounded-2xl p-6 shadow-sm">
                <dl className="divide-y divide-slate-100">
                  {selectedProductDetails.specifications.split('\n').map((spec, sI) => {
                    if (spec.includes(':')) {
                      const [l, v] = spec.split(':');
                      return (
                        <div key={sI} className="py-3 flex justify-between text-xs">
                          <dt className="text-slate-400 font-semibold">{l.trim()}</dt>
                          <dd className="text-slate-800 font-bold text-right">{v.trim()}</dd>
                        </div>
                      );
                    }
                    return (
                      <div key={sI} className="py-2 text-xs text-slate-600 font-mono font-medium">{spec}</div>
                    );
                  })}
                </dl>
              </div>
            </div>

            {/* Custom Reviews list & Input Box */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Customer Experience Log</h3>
              
              <AnimatePresence>
                {reviewToast && (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-emerald-50 text-emerald-800 p-4 border border-emerald-200/50 rounded-2xl text-xs font-semibold mb-6 flex items-center space-x-2"
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span>Review registered instantly! Thank you for the verified details.</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-4 mb-8 max-h-72 overflow-y-auto pr-2">
                {selectedProductReviews.length > 0 ? (
                  selectedProductReviews.map((rev) => (
                    <div key={rev.id} className="bg-white border rounded-2xl p-4 shadow-sm">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{rev.userName}</span>
                        <span className="text-slate-400 font-mono">{rev.date}</span>
                      </div>
                      <div className="flex text-amber-400 text-xs mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3 h-3 fill-current ${i < rev.rating ? 'text-amber-400' : 'text-slate-200'}`} />
                        ))}
                      </div>
                      <p className="text-[11.5px] text-slate-600 font-light italic leading-normal">{rev.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No ratings yet. Share your experience with our quality engineers below!</p>
                )}
              </div>

              {/* Review submit boxes */}
              <form onSubmit={handleReviewSubmit} className="bg-slate-100 rounded-3xl p-6 border border-slate-200/50">
                <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider mb-4">Write a Verified Review</h4>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Name</label>
                    <input 
                      type="text" 
                      required
                      value={reviewForm.username}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, username: e.target.value }))}
                      className="w-full bg-white border border-slate-200 rounded-xl text-xs px-3 py-2.5" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Email</label>
                    <input 
                      type="email" 
                      required
                      value={reviewForm.email}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full bg-white border border-slate-200 rounded-xl text-xs px-3 py-2.5" 
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Dials Rating</label>
                  <select 
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                    className="w-full bg-white border border-slate-200 rounded-xl text-xs px-3 py-2.5 font-bold"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ 5 Stars - Outstanding</option>
                    <option value={4}>⭐⭐⭐⭐ 4 Stars - Exceptional</option>
                    <option value={3}>⭐⭐⭐ 3 Stars - Average</option>
                    <option value={2}>⭐⭐ 2 Stars - Disappointing</option>
                    <option value={1}>⭐ 1 Star - Poor quality</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Comment</label>
                  <textarea 
                    rows={3}
                    required
                    placeholder="Provide detailed comments regarding the equipment's finish, weight, thermal cooling metrics..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl text-xs p-3" 
                  />
                </div>

                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-full transition shadow-sm"
                >
                  Publish Log Review
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. WISHLIST MANAGEMENT TAB */}
      {activeSubTab === 'wishlist' && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <h2 className="text-2.5xl font-black text-slate-900 mb-8 flex items-center">
            <Heart className="w-6 h-6 mr-2 text-rose-500 fill-current animate-pulse" />
            <span>My Premium Wishlist</span>
          </h2>
          {wishlist.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              {products.filter(p => wishlist.includes(p.id)).map(prod => (
                <div key={prod.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-150 flex flex-col justify-between">
                  <div>
                    <div className="h-40 w-full bg-slate-50 rounded-xl overflow-hidden p-2 flex items-center justify-center mb-3">
                      <img src={prod.images[0]} alt="wish" className="max-h-full max-w-full object-contain" />
                    </div>
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full uppercase">{prod.brand}</span>
                    <h4 className="font-bold text-xs mt-1.5 leading-snug line-clamp-2 min-h-[32px]">{prod.name}</h4>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800">${prod.discountPrice || prod.price}</span>
                    <div className="flex space-x-1">
                      <button 
                        onClick={() => onToggleWishlist(prod.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => { onAddToCart(prod.id, 1); onToggleWishlist(prod.id); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg flex items-center"
                      >
                        <span>Move</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-16 text-center border text-slate-400 italic text-sm">
              Your wishlist container is empty. Navigate back and tag favorites!
            </div>
          )}
        </div>
      )}

      {/* 6. ORDERS VIEW AND HISTORY TRACKING */}
      {activeSubTab === 'orders' && currentUser && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <h2 className="text-2.5xl font-black text-slate-900 mb-8 flex items-center">
            <Package className="w-6 h-6 mr-2 text-indigo-500" />
            <span>Order History & Invoice Vault</span>
          </h2>

          <div className="space-y-6">
            {orders.filter(o => o.userId === currentUser.id).length > 0 ? (
              orders.filter(o => o.userId === currentUser.id).reverse().map((order) => (
                <div key={order.id} className="bg-white border rounded-3xl overflow-hidden shadow-sm">
                  {/* Order summary bar */}
                  <div className="bg-slate-50 border-b border-slate-100 p-6 flex flex-col md:flex-row justify-between items-center text-xs md:text-sm">
                    <div className="flex flex-wrap gap-4 md:gap-8 mb-4 md:mb-0">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Purchased ID</p>
                        <span className="font-mono font-bold text-indigo-600 text-[12.5px] uppercase">{order.id}</span>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Order Placed</p>
                        <span className="font-medium text-slate-700">{order.date}</span>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Total Amount</p>
                        <span className="font-extrabold text-slate-800">${order.total}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className={`text-[10.5px] font-bold px-3 py-1 rounded-full uppercase border ${
                        order.orderStatus === 'Delivered' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        order.orderStatus === 'Cancelled' ? 'bg-rose-50 text-rose-500 border-rose-100' :
                        'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        Status: {order.orderStatus}
                      </span>
                      <button 
                        onClick={() => setSelectedInvoiceOrder(order)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center space-x-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Receipt</span>
                      </button>
                    </div>
                  </div>

                  {/* Order Item List details */}
                  <div className="p-6 divide-y divide-slate-50">
                    {order.items.map((item, index) => (
                      <div key={index} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-4">
                          <img src={item.image} alt={item.productName} className="w-12 h-12 object-contain bg-slate-50 rounded" />
                          <div>
                            <h5 className="font-bold text-slate-800">{item.productName}</h5>
                            <p className="text-slate-400 mt-0.5">${item.price} each ( volume x{item.quantity} )</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shipment Tracking Progress and Cancel Button */}
                  <div className="bg-slate-50/50 px-6 py-4 border-t border-slate-100 flex justify-between items-center">
                    <div className="flex space-x-4 text-xs font-semibold text-slate-400">
                      <span className={order.orderStatus !== 'Cancelled' ? 'text-indigo-600' : ''}>Pending</span>
                      <span className={['Processing', 'Shipped', 'Delivered'].includes(order.orderStatus) ? 'text-indigo-600' : ''}>➔ Processing</span>
                      <span className={['Shipped', 'Delivered'].includes(order.orderStatus) ? 'text-indigo-600' : ''}>➔ Shipped</span>
                      <span className={order.orderStatus === 'Delivered' ? 'text-emerald-600' : ''}>➔ Delivered</span>
                    </div>

                    {['Pending Payment', 'Processing'].includes(order.orderStatus) && (
                      <button 
                        onClick={() => onCancelOrder(order.id)}
                        className="text-rose-500 hover:text-rose-700 font-bold text-xs"
                      >
                        Cancel Shipment
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border rounded-3xl p-16 text-center text-slate-400 italic text-sm">
                You have not initiated any customer orders yet. Add items to checkout!
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7. CUSTOMER ADDRESS / PROFILE PORTAL */}
      {activeSubTab === 'profile' && currentUser && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <div className="max-w-2xl mx-auto bg-white border border-slate-100 p-8 rounded-3xl shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
              <UserIcon className="w-6 h-6 mr-2 text-indigo-500" />
              <span>Customer Profile Summary</span>
            </h2>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Full Legal Name</h4>
                  <p className="bg-slate-50 p-3 rounded-xl font-bold text-slate-700">{currentUser.fullName}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Email</h4>
                  <p className="bg-slate-50 p-3 rounded-xl font-medium text-slate-700">{currentUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Contact Phone</h4>
                  <p className="bg-slate-50 p-3 rounded-xl font-medium text-slate-700">{currentUser.phone}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Registered ZIP Code</h4>
                  <p className="bg-slate-50 p-3 rounded-xl font-bold text-slate-700">{currentUser.zipCode}</p>
                </div>
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Shipping address</h4>
                <p className="bg-slate-50 p-3 rounded-xl text-slate-700 font-light leading-relaxed">{currentUser.address}, {currentUser.city}, {currentUser.state}</p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 font-extrabold uppercase rounded-full">ACTIVE SUITE</span>
                </div>
                <button 
                  onClick={() => onSetCurrentUser(null)}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs px-5 py-2.5 rounded-full transition"
                >
                  Sign-out customer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7.5. COMPREHENSIVE DEDICATED HELP CENTER PAGE */}
      {activeSubTab === 'help' && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10" id="help-center-page">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
              <HelpCircle className="w-8 h-8 text-indigo-600" />
              <span>Dedicated Help Center</span>
            </h1>
            <p className="text-sm text-slate-500 mt-2 font-light">
              Welcome to our professional Customer Care Hub. Select a segment below to find instant answers or get in touch with our operating coordinators.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Sections Selector */}
            <div className="lg:col-span-1 space-y-2">
              {[
                { id: 'contact', label: 'Contact Us', icon: Phone },
                { id: 'faq', label: 'Frequently Asked Questions (FAQ)', icon: HelpCircle },
                { id: 'shipping', label: 'Shipping Information', icon: Truck },
                { id: 'returns', label: 'Return Policy', icon: RotateCcw },
                { id: 'privacy', label: 'Privacy Policy', icon: Shield },
                { id: 'terms', label: 'Terms & Conditions', icon: FileText }
              ].map((section) => {
                const IconComp = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveHelpSection(section.id as any)}
                    className={`w-full text-left px-5 py-3.5 rounded-2xl text-xs font-bold leading-normal flex items-center space-x-3 transition-all ${
                      activeHelpSection === section.id
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-100'
                    }`}
                  >
                    <IconComp className="w-4 h-4 flex-shrink-0" />
                    <span>{section.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-3 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm min-h-[450px]">
              {activeHelpSection === 'contact' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 mb-1">Direct Contact Hub</h3>
                    <p className="text-xs text-slate-500 font-light font-sans">Reach our Silicon Valley or global support coordinators directly for rapid troubleshooting.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <Phone className="w-5 h-5 text-indigo-500 mb-2" />
                      <h4 className="font-bold text-slate-800 text-xs">Hotline Support</h4>
                      <p className="text-[11px] text-slate-500 mt-1">{settings.contactPhone}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <ShoppingBag className="w-5 h-5 text-indigo-500 mb-2" />
                      <h4 className="font-bold text-slate-800 text-xs">Inquiries Email</h4>
                      <p className="text-[11px] text-slate-500 mt-1">{settings.contactEmail}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <MapPin className="w-5 h-5 text-indigo-500 mb-2" />
                      <h4 className="font-bold text-slate-800 text-xs">Headquarters Address</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-normal">{settings.contactAddress}</p>
                    </div>
                  </div>

                  {/* Contact Form */}
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    alert('Thank you! Your inquiries have been submitted and a support ticket was generated successfully.');
                    (e.target as HTMLFormElement).reset();
                  }} className="space-y-4 pt-4 border-t border-slate-100">
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Leave a Message</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Full Name</label>
                        <input required type="text" placeholder="Your name" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-indigo-500" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Email Address</label>
                        <input required type="email" placeholder="Your email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-indigo-500" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Subject</label>
                      <input required type="text" placeholder="How can we help?" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Message Content</label>
                      <textarea required rows={4} placeholder="Describe your inquiry in detail..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-indigo-500"></textarea>
                    </div>
                    <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl transition">
                      Submit Support Ticket
                    </button>
                  </form>
                </div>
              )}

              {activeHelpSection === 'faq' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 mb-1">Frequently Asked Questions (FAQ)</h3>
                    <p className="text-xs text-slate-500 font-light font-sans">Find instant answers to common administrative, operating, and shipping queries.</p>
                  </div>

                  <div className="space-y-3.5">
                    {[
                      {
                        q: "How can I track my shipment dispatch progress?",
                        a: "Once an order is authorized, track its real-time operating metrics under the 'My Orders' portal on your customer navbar dashboard."
                      },
                      {
                        q: "Which product categories are covered by the 30-day money back guarantee?",
                        a: "All of our listed devices and standing desks are subject to a standard 30-day return window, provided hardware seals remain intact."
                      },
                      {
                        q: "Do you offer international shipping options or customs clearances?",
                        a: "Yes! We operate direct freight systems across North America, Europe, and major Asia-Pacific zones. Customs papers are cleared automatically at ports."
                      },
                      {
                        q: "How do I request an official B2B invoice with corporate taxation IDs?",
                        a: "Email our fiscal desk directly at support@apexstore.com including your registered Order ID and corporate registration certificates."
                      },
                      {
                        q: "Are credit card networks and UPI codes secured against theft?",
                        a: "Absolutely. All transactions utilize 256-bit secure SSL end-to-end encryption. No financial credentials are ever stored inside our workspace database tables."
                      }
                    ].map((faq, idx) => (
                      <div key={idx} className="border border-slate-100 bg-slate-50/50 p-4.5 rounded-2xl">
                        <div className="flex items-start gap-2.5">
                          <HelpCircle className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm">{faq.q}</h4>
                            <p className="text-xs text-slate-500 mt-2 font-light leading-relaxed">{faq.a}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeHelpSection === 'shipping' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900">Shipping & Dispersal Information</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-light font-sans">
                    We deploy high-precision supply chains. Our main warehouses are located across 6 global ports for lightning-fast courier packaging:
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2 font-light leading-relaxed">
                    <li><strong className="font-bold text-slate-800 font-sans">Processing Timeframe:</strong> All orders undergo visual inspection and are dispatched in 24-48 business hours.</li>
                    <li><strong className="font-bold text-slate-800 font-sans">Free Courier Logistics:</strong> Standard dispatch is entirely free of charge for overall order totals exceeding $200.</li>
                    <li><strong className="font-bold text-slate-800 font-sans">Delivery Schedules:</strong> Domestic ground transports deliver in 3 days, while international ocean or air cargo dispatches arrive in 5 - 7 business days.</li>
                  </ul>
                  <div className="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100/30 flex items-start gap-3 mt-4">
                    <Truck className="w-5 h-5 text-indigo-600 mt-1" />
                    <p className="text-[11px] text-slate-600 leading-normal font-light">
                      Note: Custom heavy shipments (like motorized standing desks) are dispatched on premium wooden pallets to prevent bumps during transit.
                    </p>
                  </div>
                </div>
              )}

              {activeHelpSection === 'returns' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900">Return & Reverse Logistics Guidelines</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-light font-sans">
                    Your extreme satisfaction with Apex hardware is primary. If flat-panel parameters do not meet your visual needs, enjoy our frictionless reverse support:
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2 font-light leading-relaxed">
                    <li><strong className="font-bold text-slate-800 font-sans">30-Day Window:</strong> File a return request through your 'My Orders' ledger within 30 days of receiving your device.</li>
                    <li><strong className="font-bold text-slate-800 font-sans">Full Refund Assurance:</strong> Returns inside original, un-tampered packaging receive 100% money-back refunds without re-stocking fees.</li>
                    <li><strong className="font-bold text-slate-800 font-sans">Return Labels:</strong> Our coordinators supply printable pre-paid labels. Drop the carton at any nearest carrier center.</li>
                  </ul>
                </div>
              )}

              {activeHelpSection === 'privacy' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900">Customer Data Privacy Protocol</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-light font-sans">
                    Apex Premium utilizes elite secure measures to manage subscriber identity and authentication directories securely:
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2 font-light leading-relaxed">
                    <li><strong className="font-bold text-slate-800 font-sans">Data Crypts:</strong> Login passwords undergo strict salt bcrypt encoding inside administrative SQL structures.</li>
                    <li><strong className="font-bold text-slate-800 font-sans">No Key Exposure:</strong> Commercial payment credentials (UPI files, card inputs) utilize point-to-point token routing.</li>
                    <li><strong className="font-bold text-slate-800 font-sans">Compliance Standards:</strong> Full compliance is maintained under CCPA and GDPR constraints; you may request permanent deletion of accounts from records.</li>
                  </ul>
                </div>
              )}

              {activeHelpSection === 'terms' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900">Retail Terms & Conditions</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-light font-sans">
                    By operating Apex Store or checking out bills, you agree to comply with standard retail terms:
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2 font-light leading-relaxed">
                    <li>Products provided here are for private or authorized commercial applications under legal specifications.</li>
                    <li>Prices, inventory stocks, and discount vouchers are dynamically synchronized and could undergo adjustment during market variations.</li>
                    <li>Disputes arising under purchase events are governed by standard merchant trade laws of our headquarters' state jurisdiction.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 8. SHOPPING CART / CHECKOUT SEQUENCE OVERLAY PANEL */}
      {activeSubTab === 'checkout' && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          
          {checkoutStep === 'completed' && placedOrder ? (
            <div className="max-w-md mx-auto bg-white p-8 border border-emerald-200/50 rounded-3xl text-center py-12 shadow-sm">
              <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
              <h1 className="text-2.5xl font-black text-slate-900 mb-1">Order Authorized!</h1>
              <p className="text-xs text-slate-400 leading-normal mb-8">Your delivery parameters are locked under billing ledger: <code className="bg-slate-50 text-indigo-600 px-1.5 py-0.5 rounded font-mono font-bold uppercase">{placedOrder.id}</code>.</p>
              
              <div className="space-y-4">
                <button 
                  onClick={() => { navigateTo('orders'); }}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3.5 rounded-xl transition shadow"
                >
                  Track Shipments Status
                </button>
                <button 
                  onClick={() => { navigateTo('home'); }}
                  className="text-xs text-indigo-600 hover:underline font-bold"
                >
                  Return to Store index
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrderSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column Address parameters forms */}
              <div className="lg:col-span-8 space-y-6">
                
                {checkoutStep === 'shipping' && (
                  <div className="bg-white border rounded-3xl p-8 shadow-sm space-y-6">
                    <div className="flex items-center space-x-2 pb-4 border-b border-slate-50">
                      <MapPin className="text-indigo-600 w-5 h-5 animate-bounce" />
                      <h2 className="text-lg font-extrabold text-slate-950">Shipping Details</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Full Legal Name</label>
                        <input 
                          type="text" 
                          required
                          value={shippingForm.fullName}
                          onChange={(e) => setShippingForm(prev => ({ ...prev, fullName: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" 
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone</label>
                        <input 
                          type="text" 
                          required
                          value={shippingForm.phone}
                          onChange={(e) => setShippingForm(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" 
                        />
                      </div>
                    </div>

                    <div className="text-xs">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Street address</label>
                      <textarea 
                        rows={3}
                        required
                        value={shippingForm.address}
                        onChange={(e) => setShippingForm(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4" 
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">City</label>
                        <input 
                          type="text" 
                          required
                          value={shippingForm.city}
                          onChange={(e) => setShippingForm(prev => ({ ...prev, city: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" 
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">State / Prov</label>
                        <input 
                          type="text" 
                          required
                          value={shippingForm.state}
                          onChange={(e) => setShippingForm(prev => ({ ...prev, state: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" 
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Zip Code</label>
                        <input 
                          type="text" 
                          required
                          value={shippingForm.zipCode}
                          onChange={(e) => setShippingForm(prev => ({ ...prev, zipCode: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" 
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t text-xs">
                      <input 
                        type="checkbox" 
                        checked={billingSameAsShipping} 
                        onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-0" 
                      />
                      <span className="font-semibold text-slate-500">My Billing Address is Same as Shipping</span>
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      <button 
                        type="button"
                        onClick={() => setCheckoutStep('cart')}
                        className="text-slate-400 hover:text-slate-700 font-bold text-xs"
                      >
                        Return to Cart
                      </button>
                      <button 
                        type="button"
                        onClick={() => setCheckoutStep('payment')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3.5 rounded-xl transition"
                      >
                        Proceed to Payment Choice
                      </button>
                    </div>
                  </div>
                )}

                {checkoutStep === 'payment' && (
                  <div className="bg-white border rounded-3xl p-8 shadow-sm space-y-6">
                    <div className="flex items-center space-x-2 pb-4 border-b border-slate-50">
                      <CreditCard className="text-indigo-600 w-5 h-5" />
                      <h2 className="text-lg font-extrabold text-slate-950">Authorize Shipping Billing Parameters</h2>
                    </div>

                    <div className="space-y-3 text-xs">
                      {settings.enableCod && (
                        <label className="border border-slate-200 hover:border-indigo-500 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition">
                          <span className="flex items-center">
                            <input 
                              type="radio" 
                              name="pay-opt"
                              checked={paymentMethod === 'cod'}
                              onChange={() => setPaymentMethod('cod')}
                              className="text-indigo-600 focus:ring-0 mr-3 animate-hover" 
                            />
                            <span>
                              <span className="font-bold text-sm block">Cash On Delivery (COD)</span>
                              <span className="text-[10.5px] text-slate-400 mt-0.5">Pay in physical cash upon premium parcel drop to your address.</span>
                            </span>
                          </span>
                        </label>
                      )}

                      {settings.enableUpi && (
                        <label className="border border-slate-200 hover:border-indigo-500 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition">
                          <span className="flex items-center">
                            <input 
                              type="radio" 
                              name="pay-opt"
                              checked={paymentMethod === 'upi'}
                              onChange={() => setPaymentMethod('upi')}
                              className="text-indigo-600 focus:ring-0 mr-3 animate-hover" 
                            />
                            <span>
                              <span className="font-bold text-sm block">Digital BHIM UPI (Manual QR)</span>
                              <span className="text-[10.5px] text-slate-400 mt-0.5">Scan UPI address QR to pay instantly. Fast admin verification process.</span>
                            </span>
                          </span>
                        </label>
                      )}

                      {settings.enableRazorpay && (
                        <label className="border border-slate-200 hover:border-indigo-500 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition">
                          <span className="flex items-center">
                            <input 
                              type="radio" 
                              name="pay-opt"
                              checked={paymentMethod === 'razorpay'}
                              onChange={() => setPaymentMethod('razorpay')}
                              className="text-indigo-600 focus:ring-0 mr-3" 
                            />
                            <span>
                              <span className="font-bold text-sm block flex items-center gap-1.5">
                                <span>Razorpay Standard Gateway</span>
                                <span className="bg-indigo-100 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded-full font-bold">Recommended</span>
                              </span>
                              <span className="text-[10.5px] text-slate-400 mt-0.5">Simulates interactive popup overlay & supports sandbox card testing.</span>
                            </span>
                          </span>
                        </label>
                      )}

                      {settings.enableStripe && (
                        <label className="border border-slate-200 hover:border-indigo-500 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition">
                          <span className="flex items-center">
                            <input 
                              type="radio" 
                              name="pay-opt"
                              checked={paymentMethod === 'stripe'}
                              onChange={() => setPaymentMethod('stripe')}
                              className="text-indigo-600 focus:ring-0 mr-3 animate-hover" 
                            />
                            <span>
                              <span className="font-bold text-sm block">Stripe Credit / Debit Card Gateways</span>
                              <span className="text-[10.5px] text-slate-400 mt-0.5">Authorize international Visa, Mastercard transactions securely.</span>
                            </span>
                          </span>
                        </label>
                      )}
                    </div>

                    {paymentMethod === 'upi' && (
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
                        <div className="bg-white p-3.5 border rounded-2xl shadow-inner max-w-[170px] mx-auto">
                          <img 
                            src={settings.upiQrCode || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=160&auto=format&fit=crop&q=60"} 
                            alt="Merchant UPI QR Code" 
                            className="w-32 h-32 object-contain" 
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">Scan Merchant QR</span>
                          <p className="text-xs font-mono font-bold mt-2 text-slate-700">UPI ID: {settings.upiId || "apex-pay@upi"}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Total Amount: <strong className="text-slate-800">${cartGrandTotal}</strong></p>
                        </div>

                        <div className="w-full border-t border-slate-100 pt-4 space-y-3 text-left">
                          <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Enter transaction ID / Ref No</label>
                            <input 
                              type="text" 
                              required
                              placeholder="e.g. UPI3948293810235" 
                              value={enteredUpiTxId}
                              onChange={(e) => setEnteredUpiTxId(e.target.value)}
                              className="w-full bg-white border border-slate-250 rounded-xl px-4 py-2.5 text-xs text-slate-800"
                            />
                          </div>
                          <div>
                            <span className="block text-[10px] font-black text-slate-400 uppercase mb-1">Upload Payment Screenshot Receipt</span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setUploadedUpiScreengrab('https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80');
                                  alert('Simulated UPI Payment Screenshot receipt successfully uploaded! Ready for order submission.');
                                }}
                                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition"
                              >
                                <Upload className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Simulate Receipt Upload</span>
                              </button>
                              {uploadedUpiScreengrab && (
                                <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                                  <span>✓ Received</span>
                                </div>
                              )}
                            </div>
                            {uploadedUpiScreengrab && (
                              <img src={uploadedUpiScreengrab} alt="screengrab preview" className="w-16 h-16 object-cover rounded-xl mt-2 border" />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'razorpay' && (
                      <div className="bg-slate-50 border border-indigo-100/60 rounded-2xl p-5 space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-indigo-600">
                          <HelpCircle className="w-5 h-5 flex-shrink-0 animate-bounce" />
                          <h4 className="font-bold text-slate-800 text-xs">Interactive Razorpay System Active</h4>
                        </div>
                        <p className="text-slate-500 text-[11px] leading-relaxed font-light">
                          Our active simulator automatically detects key credentials. Placing this order launches a custom checkout pop-up with simulated card verification, handling success callback routes.
                        </p>
                        <div className="font-mono text-[9px] text-slate-400 bg-white p-2.5 rounded-xl border border-slate-100">
                          Key ID: {settings.razorpayKeyId || 'rzp_test_stubkey101'}
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'stripe' && (
                      <div className="bg-slate-50 border rounded-2xl p-6 space-y-4 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Card Number</label>
                          <input type="text" placeholder="4242 •••• •••• 4242" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 font-mono" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Exp Date</label>
                            <input type="text" placeholder="MM / YY" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 font-mono" />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">CVC / CVV</label>
                            <input type="text" placeholder="123" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 font-mono" />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 flex items-center justify-between">
                      <button 
                        type="button"
                        onClick={() => setCheckoutStep('shipping')}
                        className="text-slate-400 hover:text-slate-700 font-bold text-xs"
                      >
                        Return to Address
                      </button>
                      <button 
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-755 text-white font-bold text-xs px-6 py-3.5 rounded-xl transition"
                      >
                        Place Order Submissions
                      </button>
                    </div>
                  </div>
                )}

              </div>

              {/* Right Column Checkout Ledger panel */}
              <div className="lg:col-span-4">
                <div className="bg-white border border-slate-200 text-slate-800 rounded-xl p-6 shadow-sm space-y-6">
                  <h3 className="font-bold text-indigo-650 border-b border-slate-200 pb-3">Checkout Ledger</h3>
                  
                  <div className="space-y-4 max-h-56 overflow-y-auto pr-1">
                    {cartWithProductDetails.map((item, index) => {
                      const price = item.product.discountPrice || item.product.price;
                      return (
                        <div key={index} className="flex justify-between items-center text-xs">
                          <div className="flex items-center space-x-3 pr-2">
                            <img src={item.product.images[0]} alt="p" className="w-10 h-10 object-contain bg-slate-50 border border-slate-100 rounded-lg p-0.5" />
                            <div className="truncate max-w-[120px]">
                              <p className="font-bold text-slate-800 truncate">{item.product.name}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5 font-bold font-mono">Amt x{item.quantity}</p>
                            </div>
                          </div>
                          <span className="font-mono text-indigo-600 font-semibold">${price * item.quantity}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-500 font-medium">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="text-slate-800 font-mono font-bold">${cartSubtotal}</span>
                    </div>
                    {appliedCoupon && (
                      <div className="flex justify-between text-emerald-600">
                        <span>Coupon ({appliedCoupon.code})</span>
                        <span className="font-mono">-${appliedDiscount}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-250 pt-4 flex justify-between items-baseline mb-2">
                    <span className="font-bold text-indigo-600 text-xs uppercase tracking-wider">Grand Total</span>
                    <span className="font-mono text-2xl font-extrabold text-slate-900">${cartGrandTotal}</span>
                  </div>
                </div>
              </div>

            </form>
          )}

        </div>
      )}

      {/* ===== 9. DEDICATED CART PAGE (/cart.php) ===== */}
      {activeSubTab === 'cart' && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10" id="cart-page-view">
          {/* Breadcrumb & Navigation Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-8">
            <div>
              <div className="flex items-center space-x-2 text-xs text-slate-400 font-bold uppercase tracking-wider">
                <button onClick={() => navigateTo('home')} className="hover:text-indigo-600 transition">Home</button>
                <span>/</span>
                <span className="text-slate-600">Shopping Cart</span>
              </div>
              <h1 className="text-2xl md:text-3.5xl font-black text-slate-900 mt-1 flex items-center gap-3">
                <ShoppingBag className="text-indigo-600 w-8 h-8" />
                <span>Your Shopping Cart</span>
                <span className="text-[10px] bg-slate-100 border text-slate-500 font-mono font-black px-2 py-0.5 rounded-md uppercase tracking-wide">/cart.php</span>
              </h1>
            </div>
            
            {cart.length > 0 && (
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to completely empty your shopping cart?")) {
                    cart.forEach(item => onRemoveFromCart(item.productId));
                  }
                }}
                className="text-xs font-bold text-rose-500 hover:text-rose-700 border border-rose-100 bg-rose-50/50 hover:bg-rose-50 py-2.5 px-4 rounded-xl transition flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Empty Cart</span>
              </button>
            )}
          </div>

          {/* Sync status alert strip */}
          {isAjaxSyncing && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-indigo-50 text-indigo-700 font-bold text-xs p-3.5 rounded-xl mb-6 flex items-center gap-2 border border-indigo-100 shadow-sm"
            >
              <div className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
              </div>
              <span className="font-mono">AJAX real-time query synchronizing with database... recalculating total indices.</span>
            </motion.div>
          )}

          {cartWithProductDetails.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Cart Items List */}
              <div className="lg:col-span-8 space-y-4">
                <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-sm divide-y divide-slate-100">
                  {cartWithProductDetails.map(item => {
                    const price = item.product.discountPrice || item.product.price;
                    const itemSubtotal = price * item.quantity;
                    return (
                      <div key={item.productId} className="py-6 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        {/* Thumbnail & Product Details */}
                        <div className="flex gap-4 md:flex-1 min-w-0">
                          <img 
                            src={item.product.images[0]} 
                            alt={item.product.name} 
                            className="w-20 h-20 md:w-24 md:h-24 object-contain bg-slate-50 border border-slate-100/60 rounded-2xl p-2 shrink-0 hover:scale-[1.03] transition duration-200" 
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded uppercase">
                                {item.product.brand}
                              </span>
                              <span className="text-[9px] font-mono text-slate-400 font-bold">
                                SKU: {item.product.sku}
                              </span>
                            </div>
                            <h3 className="font-extrabold text-slate-900 mt-1.5 text-sm md:text-base leading-snug truncate">
                              {item.product.name}
                            </h3>
                            
                            <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                              Variant: <span className="text-slate-600 font-black">Standard Edition</span> • Color: Metallic Grey
                            </p>

                            <div className="text-xs text-slate-400 mt-2 font-bold font-mono">
                              Unit Price: <span className="text-slate-700">${price}</span>
                              <span className="text-[10px] text-slate-400 ml-2 font-sans font-medium hover:underline cursor-pointer" onClick={() => setSelectedProductId(item.productId)}>
                                (Qty In Stock: {item.product.stock})
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Quantity Change, Subtotal & Actions */}
                        <div className="flex flex-col sm:flex-row items-baseline sm:items-center justify-between md:justify-end gap-4 md:gap-8 shrink-0">
                          {/* Rich Quantity Management */}
                          <div className="flex items-center border border-slate-200 bg-slate-50/50 rounded-xl p-1 shadow-inner">
                            <button
                              type="button"
                              onClick={() => triggerAjaxValueUpdate(item.productId, item.quantity - 1, item.product.stock)}
                              disabled={item.quantity <= 1}
                              className="w-8 h-8 flex items-center justify-center font-extrabold font-mono text-slate-500 hover:bg-white active:bg-slate-100 rounded-lg transition disabled:opacity-30"
                              title="Decrease Quantity"
                            >
                              -
                            </button>
                            
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => {
                                const parsedVal = parseInt(e.target.value) || 1;
                                triggerAjaxValueUpdate(item.productId, parsedVal, item.product.stock);
                              }}
                              className="w-10 text-center font-black font-mono text-sm bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-slate-800"
                              min="1"
                              max={item.product.stock}
                            />

                            <button
                              type="button"
                              onClick={() => triggerAjaxValueUpdate(item.productId, item.quantity + 1, item.product.stock)}
                              disabled={item.quantity >= item.product.stock}
                              className="w-8 h-8 flex items-center justify-center font-extrabold font-mono text-indigo-650 hover:bg-white active:bg-slate-100 rounded-lg transition disabled:opacity-30"
                              title="Increase Quantity"
                            >
                              +
                            </button>
                          </div>

                          {/* Price Subtotal Area */}
                          <div className="text-left sm:text-right shrink-0">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Subtotal</p>
                            <p className="font-mono font-black text-slate-900 text-sm md:text-base">${itemSubtotal.toLocaleString()}</p>
                          </div>
                        </div>

                        {/* Direct Removal & Save For Later Action Options */}
                        <div className="flex md:flex-col gap-2 shrink-0 md:border-l border-slate-100 md:pl-5">
                          <button
                            onClick={() => {
                              onRemoveFromCart(item.productId);
                              alert('Product removed successfully.');
                            }}
                            className="flex-1 md:flex-initial text-rose-500 hover:text-rose-700 bg-rose-50/20 hover:bg-rose-50 border border-rose-100/35 p-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition"
                            title="Remove from Basket"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="md:hidden lg:inline">Remove</span>
                          </button>
                          
                          <button
                            onClick={() => {
                              // If already in wishlist, don't duplicate, but notify
                              if (!wishlist.includes(item.productId)) {
                                onToggleWishlist(item.productId);
                              }
                              onRemoveFromCart(item.productId);
                              alert('Moved! Item saved to your Wishlist successfully.');
                            }}
                            className="flex-1 md:flex-initial text-emerald-600 hover:text-emerald-800 bg-emerald-50/20 hover:bg-emerald-50 border border-emerald-100/35 p-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition"
                            title="Save for Later"
                          >
                            <Heart className="w-3.5 h-3.5" />
                            <span className="md:hidden lg:inline">Save for Later</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Order Summary Card */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-sm space-y-6">
                  <h2 className="font-black text-slate-900 text-lg border-b border-slate-50 pb-4">Order Summary</h2>
                  
                  <div className="divide-y divide-slate-100 text-xs font-bold text-slate-500">
                    <div className="py-3.5 flex justify-between">
                      <span>Total Items count</span>
                      <span className="text-slate-800 font-mono italic">{totalItemsCount} items</span>
                    </div>
                    
                    <div className="py-3.5 flex justify-between">
                      <span>Item Subtotal</span>
                      <span className="text-slate-800 font-mono">${cartSubtotal.toLocaleString()}</span>
                    </div>

                    <div className="py-3.5 flex justify-between">
                      <span>Shipping & Handling</span>
                      <span className={`${shippingCharges === 0 ? 'text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded' : 'text-slate-800 font-mono'}`}>
                        {shippingCharges === 0 ? 'FREE Shipping' : `$${shippingCharges}`}
                      </span>
                    </div>

                    <div className="py-3.5 flex justify-between">
                      <span>Sales Tax / GST (10%)</span>
                      <span className="text-slate-800 font-mono">${taxAmount.toLocaleString()}</span>
                    </div>

                    {appliedCoupon && (
                      <div className="py-3.5 flex justify-between text-emerald-600 font-bold bg-emerald-50/30 px-2 rounded-lg">
                        <span className="flex items-center gap-1">
                          Coupon ({appliedCoupon.code})
                        </span>
                        <span className="font-mono">-${appliedDiscount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Promobox coupon validator */}
                  <div className="bg-slate-50 p-3.5 rounded-2xl flex flex-col gap-2">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Apply Promo Code</p>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="WELCOME10 / APEX50" 
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="bg-white border border-slate-250 focus:outline-none focus:ring-1 focus:ring-indigo-505 rounded-xl px-3 py-2 flex-grow text-xs text-slate-800 font-extrabold placeholder:text-slate-400 uppercase" 
                      />
                      <button 
                        type="button"
                        onClick={handleApplyCoupon}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 rounded-xl transition shadow-sm"
                      >
                        Apply
                      </button>
                    </div>
                    <p className="text-[9px] text-indigo-650 italic font-medium">Use APEX50 to receive $50 off your totals!</p>
                  </div>

                  {/* Final Calculation Ledger */}
                  <div className="flex justify-between items-baseline mb-4 border-t border-slate-200 pt-6">
                    <span className="font-black text-indigo-600 text-xs uppercase tracking-wider">Grand Total</span>
                    <span className="font-mono text-3.5xl font-black text-slate-950">${cartGrandTotal.toLocaleString()}</span>
                  </div>

                  {/* Checkout buttons */}
                  <div className="space-y-3 pt-2">
                    <button 
                      onClick={() => {
                        if (!currentUser) {
                          setAuthType('login');
                          setAuthError('Authentication Required: Please sign in or register to complete your order checkout.');
                          setAuthSuccess('');
                          setIsAuthModalOpen(true);
                        } else {
                          navigateTo('checkout');
                        }
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm py-4 rounded-2xl shadow-md transition flex items-center justify-center gap-1"
                    >
                      <span>Proceed to Checkout</span>
                      <ChevronDown className="w-4 h-4 -rotate-90" />
                    </button>

                    <button
                      onClick={() => navigateTo('catalog')}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 rounded-2xl transition text-center"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Empty Cart Module Rendering */
            <div className="text-center py-16 bg-white border border-slate-150 rounded-3xl p-8 max-w-2xl mx-auto shadow-sm">
              <div className="bg-indigo-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="w-10 h-10 text-indigo-600" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">Your shopping cart is currently empty!</h2>
              <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
                You haven't added any products to your shopping cart yet. Browse our list of premium curated product categories or return to the main catalog.
              </p>
              
              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => navigateTo('catalog')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 px-6 rounded-xl transition"
                >
                  Browse Store Catalog
                </button>
                <button
                  onClick={() => navigateTo('home')}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs py-3 px-6 rounded-xl transition"
                >
                  Return to Homepage
                </button>
              </div>

              {/* Browse Categories Mini Row */}
              <div className="mt-12 border-t border-slate-100 pt-8">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Quick Department Links</h3>
                <div className="flex flex-wrap gap-2 justify-center">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        navigateTo('catalog');
                      }}
                      className="text-[11px] font-bold text-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/50 py-1.5 px-3 rounded-xl transition"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Featured items bento panel widget */}
          <div className="mt-16 border-t border-slate-100 pt-12">
            <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
              <span>Trending Gear Highlights</span>
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {products.slice(0, 4).map(prod => {
                const price = prod.discountPrice || prod.price;
                return (
                  <div key={prod.id} className="bg-white border border-slate-150 rounded-2xl p-4 flex flex-col justify-between group hover:shadow-lg transition">
                    <div>
                      <div className="relative overflow-hidden rounded-xl bg-slate-50 mb-4 h-36 flex items-center justify-center p-2">
                        <img src={prod.images[0]} alt={prod.name} className="max-h-full max-w-full object-contain group-hover:scale-105 transition" />
                      </div>
                      <span className="text-[9px] uppercase font-bold text-slate-400">{prod.brand}</span>
                      <h4 className="text-xs font-black text-slate-800 line-clamp-1 mt-1">{prod.name}</h4>
                      <p className="text-xs text-indigo-600 font-extrabold mt-1.5">${price}</p>
                    </div>
                    <button
                      onClick={() => {
                        onAddToCart(prod.id, 1);
                        alert(`${prod.name} added successfully!`);
                      }}
                      className="w-full mt-4 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-bold text-[10px] py-2 rounded-lg transition"
                    >
                      Quick Add to Cart
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 10. LIGHTWEIGHT PDF INVOICE RECEIPT SIMULATION POPUP */}
      <AnimatePresence>
        {selectedInvoiceOrder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto text-slate-800"
            >
              <div className="flex justify-between items-start pb-6 border-b border-slate-100 mb-6">
                <div>
                  <h3 className="text-xl font-black text-indigo-600 uppercase tracking-tight flex items-center space-x-1">
                    <ShoppingBag className="w-5 h-5" />
                    <span>{settings.websiteName}</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1 font-bold font-mono">Invoice Reference Code: {selectedInvoiceOrder.id}</p>
                </div>
                <button 
                  onClick={() => setSelectedInvoiceOrder(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-6 text-xs mb-8">
                <div>
                  <p className="font-bold text-slate-400 uppercase tracking-wider mb-1.5 text-[10px]">Recipient details</p>
                  <p className="font-bold text-slate-800">{selectedInvoiceOrder.shippingAddress.fullName}</p>
                  <p className="text-slate-500 font-light mt-0.5 leading-relaxed">{selectedInvoiceOrder.shippingAddress.address}, {selectedInvoiceOrder.shippingAddress.city}, {selectedInvoiceOrder.shippingAddress.state} ({selectedInvoiceOrder.shippingAddress.zipCode})</p>
                  <p className="text-slate-500 mt-0.5"><Phone className="w-3 h-3 inline-block mr-1.5 text-slate-400" />{selectedInvoiceOrder.shippingAddress.phone}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-400 uppercase tracking-wider mb-1.5 text-[10px]">Invoice summary</p>
                  <p className="text-slate-500">Invoice date: {selectedInvoiceOrder.date}</p>
                  <p className="text-slate-500 font-bold capitalize">Method: {selectedInvoiceOrder.paymentMethod.toUpperCase()}</p>
                  <p className="text-emerald-600 font-extrabold bg-emerald-50 px-3 py-1 rounded border border-emerald-100 mt-2 inline-block">Payments Captured</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-100 rounded-2xl overflow-hidden mb-6 text-xs text-left">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b font-bold text-slate-600 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3 text-center">Qty</th>
                      <th className="px-4 py-3 text-right">Unit Price</th>
                      <th className="px-4 py-3 text-right">Sum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-slate-700">
                    {selectedInvoiceOrder.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3.5 font-bold">{item.productName}</td>
                        <td className="px-4 py-3.5 text-center font-mono font-bold text-slate-400">{item.quantity}</td>
                        <td className="px-4 py-3.5 text-right font-mono">${item.price}</td>
                        <td className="px-4 py-3.5 text-right font-mono font-bold">${item.price * item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Ledger ledger block summaries */}
              <div className="flex justify-end text-xs text-slate-600 space-y-2 flex-col items-end border-t pt-4">
                <div className="w-1/2 flex justify-between pr-2">
                  <span>Subtotal sum</span>
                  <span className="font-mono font-bold tracking-tight text-slate-700">${selectedInvoiceOrder.subtotal}</span>
                </div>
                {selectedInvoiceOrder.discount > 0 && (
                  <div className="w-1/2 flex justify-between text-emerald-600 pr-2">
                    <span>Discount subtracted ({selectedInvoiceOrder.couponCode})</span>
                    <span className="font-mono font-extrabold">-${selectedInvoiceOrder.discount}</span>
                  </div>
                )}
                <div className="w-1/2 flex justify-between items-baseline border-t border-slate-200 pt-3 pr-2 text-slate-900 font-extrabold text-sm">
                  <span className="text-indigo-600 uppercase tracking-widest text-[10px]">Grand total</span>
                  <span className="font-mono text-lg text-slate-950">${selectedInvoiceOrder.total}</span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t flex space-x-3 text-xs leading-normal">
                <button 
                  onClick={() => alert('Sending ledger simulation print to system logs successfully!')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl transition"
                >
                  Print PDF Receipt
                </button>
                <p className="text-[10px] text-slate-400">This invoice simulates precise delivery records used by XAMPP Apache templates to draft client invoice PDFs.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic Internal Pages Dialog Modal */}
      <AnimatePresence>
        {openInternalPage && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl relative border border-slate-100 overflow-hidden"
            >
              <button 
                onClick={() => setOpenInternalPage(null)}
                className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 p-1 bg-slate-50 hover:bg-slate-100 rounded-full transition"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>

              {openInternalPage === 'About Us' ? (
                <div className="space-y-6 text-slate-700 font-sans">
                  <div className="flex items-center space-x-3 text-indigo-600">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-lg font-mono">A</div>
                    <h3 className="font-extrabold text-xl tracking-tight text-slate-900">About Our Company</h3>
                  </div>

                  <p className="text-sm font-light leading-relaxed">
                    Welcome to <strong className="font-extrabold text-slate-900">Apex Premium Inc.</strong>, where we design, build, and deliver high-precision engineering gear and desk utilities designed to support professional workflows worldwide.
                  </p>

                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs space-y-3">
                    <p className="font-bold text-slate-900 uppercase tracking-widest text-[10px]">Company Ethos & Metrics</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-slate-400">Founded</p>
                        <p className="font-bold text-slate-800 text-sm">2021 | Silicon Valley</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Operating Capacity</p>
                        <p className="font-bold text-slate-800 text-sm">6 Global Warehouses</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-normal font-light">
                    Every hardware module, standing desk adjustment motor, and smart wearable we distribute undergoes rigorous testing under industry standards before dispatch.
                  </p>
                </div>
              ) : openInternalPage === 'Contact Us' ? (
                <div className="space-y-6 text-slate-700 font-sans">
                  <div className="flex items-center space-x-3 text-indigo-600">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-lg font-mono">C</div>
                    <h3 className="font-extrabold text-xl tracking-tight text-slate-900">Direct Contact Hub</h3>
                  </div>

                  <p className="text-sm font-light leading-relaxed">
                    Need support with your orders, hardware parameters, or specifications? Our professional workspace coordinators are available to help you build your dream setup.
                  </p>

                  <div className="space-y-3.5 text-xs text-slate-600 font-sans">
                    <div className="flex items-center space-x-3.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <Phone className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                      <div>
                        <p className="font-bold text-slate-800">Support Hotline</p>
                        <p className="text-slate-500 mt-0.5">{settings.contactPhone || '+1 (555) 300-4500'}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <ShoppingBag className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                      <div>
                        <p className="font-bold text-slate-800">Inquiries Email</p>
                        <p className="text-slate-500 mt-0.5">{settings.contactEmail || 'support@apexstore.com'}</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <MapPin className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-800">Global Headquarters</p>
                        <p className="text-slate-500 mt-0.5 leading-relaxed">{settings.contactAddress || '742 Silicon Valley Blvd, Suite 200, San Jose, CA'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : openInternalPage === 'Offers' ? (
                <div className="space-y-6 text-slate-700 font-sans">
                  <div className="flex items-center space-x-3 text-indigo-600">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-lg font-mono">🎁</div>
                    <h3 className="font-extrabold text-xl tracking-tight text-slate-900">Active Deals & Store Coupons</h3>
                  </div>

                  <p className="text-sm font-light leading-relaxed text-slate-500">
                    Apply these exclusive voucher codes during checkout to avail verified discounts on premium gear, high-precision peripherals, and support desk packages.
                  </p>

                  <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
                    {coupons.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">No active promotional vouchers found right now. Check back soon!</p>
                    ) : (
                      coupons.map((coupon) => (
                        <div key={coupon.id} className="border border-dashed border-indigo-200 bg-indigo-50/30 p-4 rounded-2xl flex items-center justify-between gap-4">
                          <div className="text-left w-2/3">
                            <span className="font-mono bg-indigo-100/80 text-indigo-700 font-extrabold text-xs px-2.5 py-1 rounded border border-indigo-200/50">
                              {coupon.code}
                            </span>
                            <div className="text-xs font-bold text-slate-800 mt-2">
                              {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `$${coupon.discountValue} OFF`} on all cart items
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">Expires: {coupon.expiryDate}</div>
                          </div>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(coupon.code);
                              alert(`Code "${coupon.code}" successfully copied to clipboard!`);
                            }}
                            className="bg-indigo-600 hover:bg-slate-900 text-white font-bold text-[10px] px-3.5 py-2 rounded-xl transition uppercase tracking-wider"
                          >
                            Copy Code
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="font-bold text-lg text-slate-900">{openInternalPage}</h3>
                  <p className="text-sm text-slate-500">Welcome to our dedicated page for {openInternalPage}. Explore elite discounts, custom seasonal offers, and fresh product batches curated just for you!</p>
                </div>
              )}

              <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setOpenInternalPage(null)}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition"
                >
                  Dismiss Overview
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 11. SECURE MANUAL TRADITIONAL AUTHENTICATION OVERLAY */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full relative border border-slate-100 text-slate-800"
            >
              {/* Close Button */}
              <button 
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 rounded-full p-1 transition"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title Section */}
              <div className="text-center mb-6">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                  {authType === 'login' ? 'Welcome Back' : authType === 'register' ? 'Create Account' : 'Recover Password'}
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-medium">
                  {authType === 'login' ? 'Log into your customer account credentials' : authType === 'register' ? 'Build your verified shopper profile' : 'Enter your email to recover your credentials'}
                </p>
              </div>

              {/* Success & Error Banners */}
              {authSuccess && (
                <div className="bg-emerald-50 text-emerald-800 text-[11px] p-3 rounded-xl font-bold mb-4 border border-emerald-100 leading-relaxed">
                  ★ {authSuccess}
                </div>
              )}
              {authError && (
                <div className="bg-rose-50 text-rose-700 text-[11px] p-3 rounded-xl font-bold mb-4 border border-rose-100 leading-relaxed">
                  ⚠️ {authError}
                </div>
              )}

              {/* FORMS */}
              {authType === 'login' && (
                <form onSubmit={handleCustomerLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Email Address or Mobile Number</label>
                    <input 
                      type="text" 
                      required
                      placeholder="name@domain.com or +91 9876543210"
                      value={loginEmailOrPhone}
                      onChange={(e) => setLoginEmailOrPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Security Password</label>
                    <input 
                      type="password" 
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center space-x-2 text-slate-500 select-none cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                      />
                      <span>Remember Me</span>
                    </label>
                    <button 
                      type="button"
                      onClick={() => { setAuthType('forgot'); setAuthError(''); setAuthSuccess(''); }}
                      className="text-indigo-600 hover:underline font-semibold"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm mt-4"
                  >
                    Authorize Customer Session
                  </button>

                  <div className="border-t border-slate-100 pt-4 mt-4 text-center text-xs text-slate-400 font-semibold">
                    New shopper here? <button type="button" onClick={() => { setAuthType('register'); setAuthError(''); setAuthSuccess(''); }} className="text-indigo-600 underline font-extrabold ml-1">Register profile</button>
                  </div>
                </form>
              )}

              {authType === 'register' && (
                <form onSubmit={handleCustomerRegisterSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Full Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Dhanush Kotian"
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Email Address</label>
                    <input 
                      type="email" 
                      required
                      placeholder="shopper@apex.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Mobile Number</label>
                    <input 
                      type="text" 
                      required
                      placeholder="+91 9876543210"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Password</label>
                    <input 
                      type="password" 
                      required
                      placeholder="Minimum 6 characters"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Confirm Password</label>
                    <input 
                      type="password" 
                      required
                      placeholder="••••••••"
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm mt-4"
                  >
                    Build profile credentials
                  </button>

                  <div className="border-t border-slate-100 pt-4 mt-4 text-center text-xs text-slate-400 font-semibold">
                    Already registered? <button type="button" onClick={() => { setAuthType('login'); setAuthError(''); setAuthSuccess(''); }} className="text-indigo-600 underline font-extrabold ml-1">Sign In Here</button>
                  </div>
                </form>
              )}

              {authType === 'forgot' && (
                <form onSubmit={handleCustomerForgotSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2">Registered Email Address</label>
                    <input 
                      type="email" 
                      required
                      placeholder="shopper@apex.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-250 focus:border-indigo-500 text-xs px-4 py-3 rounded-xl focus:ring-0 text-slate-800"
                    />
                  </div>

                  <button 
                  type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-sm"
                  >
                    Recover Password Instructions
                  </button>

                  <div className="border-t border-slate-100 pt-4 mt-4 text-center text-xs text-slate-500">
                    Back to <button type="button" onClick={() => { setAuthType('login'); setAuthError(''); setAuthSuccess(''); }} className="text-indigo-600 underline font-bold ml-1">Secure Sign In</button>
                  </div>
                </form>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RAZORPAY SANDBOX POPUP INTERACTIVE SIMULATION MODAL */}
      <AnimatePresence>
        {razorpayModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0B1B3D] text-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-[#276FFF]/20"
            >
              {/* Razorpay Slate Header */}
              <div className="bg-[#08122B] px-6 py-5 flex items-center justify-between border-b border-[#276FFF]/10">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-[#276FFF] flex items-center justify-center text-white font-black text-sm select-none shadow-md shadow-[#276FFF]/20">
                    R
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs tracking-wider uppercase text-[#276FFF]">Razorpay Checkout</h3>
                    <p className="text-[10px] text-slate-400 font-bold">{settings.websiteName || 'Apex Mall'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-[#276FFF] uppercase tracking-widest font-black">Total Payment</p>
                  <p className="font-mono text-base font-extrabold text-emerald-400">${cartGrandTotal}</p>
                </div>
              </div>

              {/* Sandbox Alert Tag */}
              <div className="bg-indigo-950/80 border-b border-[#276FFF]/10 px-6 py-3 flex items-center justify-between text-[11px]">
                <div className="flex items-center space-x-1.5 text-indigo-400">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Sandbox Testing Environment</span>
                </div>
                <span className="bg-[#276FFF] text-white text-[9px] px-2 py-0.5 rounded font-black font-mono">RZP-STUB</span>
              </div>

              {/* Modal Core Area */}
              <div className="p-6 space-y-4">
                {rzpLoading ? (
                  <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                    <RefreshCw className="w-10 h-10 text-[#276FFF] animate-spin" />
                    <div>
                      <p className="font-bold text-sm">Authorizing Payment Gateway Callback...</p>
                      <p className="text-[10px] text-slate-400 mt-1">Contacting Razorpay Secure Server API</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3 text-[10.5px] leading-relaxed text-slate-300">
                      You are simulating a checkout with credentials: <br/>
                      <strong className="text-[#276FFF]">Key ID:</strong> <span className="font-mono text-[9.5px]">{settings.razorpayKeyId || 'rzp_test_stubkey101'}</span>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Cardholder Name (Testing)</label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Dhanush Kotian"
                          value={rzpCardName || currentUser?.fullName || ''}
                          onChange={(e) => setRzpCardName(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#276FFF] text-xs font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Dummy Card Number</label>
                        <input 
                          type="text"
                          required
                          maxLength={19}
                          placeholder="4242 4242 4242 4242"
                          value={rzpCardNum}
                          onChange={(e) => setRzpCardNum(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#276FFF] text-xs font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Expiry Date</label>
                          <input 
                            type="text"
                            required
                            placeholder="MM/YY"
                            value={rzpCardExpiry}
                            onChange={(e) => setRzpCardExpiry(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#276FFF] text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">CVV / Security Code</label>
                          <input 
                            type="password"
                            required
                            maxLength={3}
                            placeholder="***"
                            value={rzpCardCvv}
                            onChange={(e) => setRzpCardCvv(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#276FFF] text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Supported Cards: Visa, MasterCard, RuPay</span>
                      <Shield className="w-4 h-4 text-[#276FFF]" />
                    </div>
                  </div>
                )}
              </div>

              {/* RZP Dialog Footer */}
              {!rzpLoading && (
                <div className="bg-[#08122B] px-6 py-4 flex gap-3 border-t border-[#276FFF]/10">
                  <button
                    type="button"
                    onClick={() => setRazorpayModalOpen(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs py-3 rounded-xl transition"
                  >
                    Cancel Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRzpLoading(true);
                      setTimeout(() => {
                        setRzpLoading(false);
                        const dummyTxId = 'PAYID-' + Math.floor(1000000 + Math.random() * 9000000);
                        alert(`Razorpay Payment Succeeds!\nSandbox Transaction Reference: ${dummyTxId}`);
                        handleCompleteRazorpayPayment(dummyTxId, 'Paid');
                      }, 1800);
                    }}
                    className="flex-1 bg-[#276FFF] hover:bg-[#1a5bce] text-white font-extrabold text-xs py-3 rounded-xl shadow-lg shadow-[#276FFF]/15 transition"
                  >
                    Pay Secures ${cartGrandTotal}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
