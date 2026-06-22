import React, { useState, useEffect } from 'react';
import { Product, Category, Brand, Review, Coupon, Order, ThemeSettings, User, CartItem, HeroBanner } from './types';
import { 
  getSavedData, saveData, 
  INITIAL_PRODUCTS, INITIAL_CATEGORIES, INITIAL_BRANDS, 
  INITIAL_ORDERS, INITIAL_REVIEWS, INITIAL_COUPONS, 
  DEFAULT_SETTINGS, INITIAL_USERS, INITIAL_HERO_BANNERS
} from './data';

import CustomerPortal from './components/CustomerPortal';
import AdminPanel from './admin/AdminPanel';
import CodeExplorer from './components/CodeExplorer';

import { ShoppingCart, LayoutGrid, FileCode2, Info, Star, ArrowLeft, ArrowRight, RotateCw, Lock, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Global Workspace Tabs
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'customer' | 'admin' | 'code'>('customer');
  const [urlInput, setUrlInput] = useState('https://www.apexstore.com/');

  useEffect(() => {
    if (activeWorkspaceTab === 'customer') {
      setUrlInput('https://www.apexstore.com/');
    } else if (activeWorkspaceTab === 'admin') {
      // Keep it synced to secure admin gates
      setUrlInput('https://www.apexstore.com/admin/login.php');
    } else if (activeWorkspaceTab === 'code') {
      setUrlInput('https://www.apexstore.com/database.sql');
    }
  }, [activeWorkspaceTab]);

  // Core synchronized persistent states
  const [products, setProducts] = useState<Product[]>(() => getSavedData('products', INITIAL_PRODUCTS));
  const [categories, setCategories] = useState<Category[]>(() => getSavedData('categories', INITIAL_CATEGORIES));
  const [brands] = useState<Brand[]>(() => getSavedData('brands', INITIAL_BRANDS));
  const [orders, setOrders] = useState<Order[]>(() => getSavedData('orders', INITIAL_ORDERS));
  const [reviews, setReviews] = useState<Review[]>(() => getSavedData('reviews', INITIAL_REVIEWS));
  const [coupons, setCoupons] = useState<Coupon[]>(() => getSavedData('coupons', INITIAL_COUPONS));
  const [settings, setSettings] = useState<ThemeSettings>(() => getSavedData('settings', DEFAULT_SETTINGS));
  const [users, setUsers] = useState<User[]>(() => getSavedData('users', INITIAL_USERS));
  const [heroBanners, setHeroBanners] = useState<HeroBanner[]>(() => getSavedData('hero_banners', INITIAL_HERO_BANNERS));
  
  // Interaction client-level states
  const [cart, setCart] = useState<CartItem[]>(() => getSavedData('cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => getSavedData('wishlist', []));
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    return getSavedData<User | null>('current_user', null);
  });

  // Load user-specific cart from simulated MySQL database upon login / logout
  useEffect(() => {
    if (currentUser) {
      const userDbRecord = users.find(u => u.id === currentUser.id);
      if (userDbRecord && userDbRecord.savedCart) {
        setCart(userDbRecord.savedCart);
      } else {
        // Transfer current cart to user's new session upon first-time login
        const currentActiveCart = cart;
        setUsers(prevUsers => prevUsers.map(u => 
          u.id === currentUser.id ? { ...u, savedCart: currentActiveCart } : u
        ));
      }
    } else {
      // Guest users: store cart in session (simulated via cart_guest key)
      const guestCart = getSavedData<CartItem[]>('cart_guest', []);
      setCart(guestCart);
    }
  }, [currentUser?.id]);

  // Synchronize cart changes to physical guest session or MySQL db of users
  useEffect(() => {
    if (currentUser) {
      setUsers(prevUsers => prevUsers.map(u => 
        u.id === currentUser.id ? { ...u, savedCart: cart } : u
      ));
    } else {
      saveData('cart_guest', cart);
    }
    saveData('cart', cart);
  }, [cart, currentUser]);

  // Keep state collections persistently synchronized
  useEffect(() => { saveData('products', products); }, [products]);
  useEffect(() => { saveData('categories', categories); }, [categories]);
  useEffect(() => { saveData('orders', orders); }, [orders]);
  useEffect(() => { saveData('reviews', reviews); }, [reviews]);
  useEffect(() => { saveData('coupons', coupons); }, [coupons]);
  useEffect(() => { saveData('settings', settings); }, [settings]);
  useEffect(() => { saveData('users', users); }, [users]);
  useEffect(() => { saveData('hero_banners', heroBanners); }, [heroBanners]);
  useEffect(() => { saveData('wishlist', wishlist); }, [wishlist]);
  useEffect(() => { saveData('current_user', currentUser); }, [currentUser]);

  // =========================================================================
  // CUSTOMER STOREFRONT ACTION INTERACTION HANDLERS
  // =========================================================================
  const handleAddToCart = (productId: string, quantity: number) => {
    const productDef = products.find(p => p.id === productId);
    if (!productDef) return;

    setCart(prevCart => {
      const existing = prevCart.find(item => item.productId === productId);
      if (existing) {
        // limit additions to available physical stocks
        const resolvedQty = Math.min(productDef.stock, existing.quantity + quantity);
        return prevCart.map(item => 
          item.productId === productId ? { ...item, quantity: resolvedQty } : item
        );
      }
      return [...prevCart, { productId, quantity: Math.min(productDef.stock, quantity) }];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.productId !== productId));
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    setCart(prevCart => prevCart.map(item => 
      item.productId === productId ? { ...item, quantity } : item
    ));
  };

  const handlePlaceOrder = (newOrder: Order) => {
    setOrders(prev => [...prev, newOrder]);
    
    // deduct quantities physically from warehouse stocks
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        const itemPurchased = newOrder.items.find(it => it.productId === p.id);
        if (itemPurchased) {
          return {
            ...p,
            stock: Math.max(0, p.stock - itemPurchased.quantity)
          };
        }
        return p;
      });
    });

    // Wipe cart
    setCart([]);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          orderStatus: 'cancelled' as const
        };
      }
      return o;
    }));

    // Refund stocks back to catalog
    const revertedOrder = orders.find(o => o.id === orderId);
    if (revertedOrder) {
      setProducts(prevProducts => {
        return prevProducts.map(p => {
          const itemReverted = revertedOrder.items.find(it => it.productId === p.id);
          if (itemReverted) {
            return {
              ...p,
              stock: p.stock + itemReverted.quantity
            };
          }
          return p;
        });
      });
    }
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  // =========================================================================
  // ENTERPRISE MANAGEMENT PORTAL HANDLERS
  // =========================================================================
  const handleAddProduct = (prod: Product) => {
    setProducts(prev => [...prev, prod]);
  };

  const handleEditProduct = (prod: Product) => {
    setProducts(prev => prev.map(p => p.id === prod.id ? prod : p));
  };

  const handleDeleteProduct = (pId: string) => {
    setProducts(prev => prev.filter(p => p.id !== pId));
    // clean cart also if product is gone
    setCart(prev => prev.filter(item => item.productId !== pId));
  };

  const handleDeleteProductsBulk = (pIds: string[]) => {
    setProducts(prev => prev.filter(p => !pIds.includes(p.id)));
    setCart(prev => prev.filter(item => !pIds.includes(item.productId)));
  };

  const handleUpdateOrderStatus = (oId: string, orderStatus: Order['orderStatus']) => {
    setOrders(prev => prev.map(o => o.id === oId ? { ...o, orderStatus } : o));
  };

  const handleAddCategory = (cat: Category) => {
    setCategories(prev => [...prev, cat]);
  };

  const handleAddCoupon = (coupon: Coupon) => {
    setCoupons(prev => [...prev, coupon]);
  };

  const handleUpdateSettings = (set: ThemeSettings) => {
    setSettings(set);
  };

  const handleAddReview = (review: Review) => {
    setReviews(prev => [...prev, review]);
  };

  return (
    <div className="bg-[#F8F9FA] min-h-screen text-[#1A1C1E] font-sans flex flex-col">
      
      {/* DYNAMIC SIMULATED HIGH-FIDELITY WEB BROWSER TOP BAR */}
      <div id="simulated-browser-frame" className="bg-[#E2E8F0] border-b border-slate-300 p-2 select-none z-40 font-sans shadow-sm">
        {/* macOS Style Window Circles of Virtual Operating Container */}
        <div className="flex items-center justify-between px-3 pb-2">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 bg-rose-400 rounded-full inline-block border border-rose-500/10"></span>
            <span className="w-3 h-3 bg-amber-400 rounded-full inline-block border border-amber-500/10"></span>
            <span className="w-3 h-3 bg-emerald-400 rounded-full inline-block border border-emerald-500/10"></span>
            <div className="h-5 w-[1px] bg-slate-300 mx-2"></div>
            {/* Active Browser Tab representation */}
            <div className="bg-white/90 text-slate-750 text-[10.5px] font-bold px-3.5 py-1.5 rounded-t-lg border-t border-x border-slate-300 flex items-center space-x-1.5 -mb-[9px] relative z-10 select-none shadow-sm">
              <Globe className="w-3 h-3 text-indigo-500" />
              <span className="max-w-[150px] truncate">
                {activeWorkspaceTab === 'customer' ? '✨ Apex Gear Store' : activeWorkspaceTab === 'admin' ? '🛡️ Apex Secure Console' : '🗃️ database.sql Explorer'}
              </span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hidden sm:block">
            Apex Secure Sandbox Proxy
          </div>
        </div>

        {/* Browser URL Input Address Row */}
        <div className="bg-slate-100 p-2 rounded-lg flex items-center space-x-2 border border-slate-200">
          {/* Navigation Controls */}
          <div className="flex items-center space-x-1 flex-shrink-0 text-slate-400">
            <button 
              onClick={() => {
                setActiveWorkspaceTab('customer');
                setUrlInput('https://www.apexstore.com/');
              }}
              className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-600 transition" 
              title="Return to storefront: https://www.apexstore.com/"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button 
              onClick={() => {
                setActiveWorkspaceTab('admin');
                setUrlInput('https://www.apexstore.com/admin/login.php');
              }}
              className="p-1.5 hover:bg-slate-200 rounded-lg hover:text-slate-700 transition" 
              title="Forward to secure console: https://www.apexstore.com/admin/login.php"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => {
                alert('Refreshing sandbox cache. Active state retained.');
              }}
              className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition" 
              title="Reload sandbox virtual tab"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Core Interactive URL Input Block */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const cleanVal = urlInput.trim().toLowerCase();
              if (cleanVal.includes('/admin')) {
                setActiveWorkspaceTab('admin');
              } else if (cleanVal.includes('code') || cleanVal.includes('sql') || cleanVal.includes('.sql') || cleanVal.includes('database')) {
                setActiveWorkspaceTab('code');
              } else {
                setActiveWorkspaceTab('customer');
              }
            }}
            className="flex-grow flex items-center bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-inner"
          >
            <div className="flex items-center space-x-2 text-emerald-600 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100 uppercase tracking-wide mr-2 select-none">
              <Lock className="w-3 h-3" />
              <span>SECURE</span>
            </div>
            <input 
              type="text" 
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://www.apexstore.com/" 
              className="w-full text-slate-700 text-xs bg-transparent border-none focus:outline-none focus:ring-0 font-sans" 
            />
          </form>

          {/* Autocomplete Hint help tip */}
          <div className="text-[10px] text-slate-400 font-medium px-2 hidden md:block select-none">
            {activeWorkspaceTab === 'customer' ? (
              <span>Type <strong className="font-mono text-indigo-600 bg-slate-200 px-1 py-0.5 rounded">/admin/login.php</strong> for console access</span>
            ) : activeWorkspaceTab === 'admin' ? (
              <span>Type <strong className="font-mono text-indigo-600 bg-slate-200 px-1 py-0.5 rounded">/</strong> to go back to store</span>
            ) : (
              <span>Security audited directory representation</span>
            )}
          </div>
        </div>
      </div>

      {/* DYNAMIC COMPONENT LOADER WITH MOTION TRANSITION ANIMS */}
      <div className="flex-grow flex flex-col justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeWorkspaceTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="flex-grow"
          >
            {activeWorkspaceTab === 'customer' && (
              <CustomerPortal 
                products={products}
                categories={categories}
                brands={brands}
                orders={orders}
                reviews={reviews}
                coupons={coupons}
                settings={settings}
                cart={cart}
                wishlist={wishlist}
                currentUser={currentUser}
                heroBanners={heroBanners}
                users={users}
                onAddToCart={handleAddToCart}
                onRemoveFromCart={handleRemoveFromCart}
                onUpdateCartQuantity={handleUpdateCartQuantity}
                onPlaceOrder={handlePlaceOrder}
                onAddReview={handleAddReview}
                onCancelOrder={handleCancelOrder}
                onToggleWishlist={handleToggleWishlist}
                onSetCurrentUser={setCurrentUser}
                onSetUsers={setUsers}
                browserUrl={urlInput}
                onNavigate={setUrlInput}
              />
            )}

            {activeWorkspaceTab === 'admin' && (
              <AdminPanel 
                products={products}
                categories={categories}
                brands={brands}
                orders={orders}
                reviews={reviews}
                coupons={coupons}
                settings={settings}
                users={users}
                heroBanners={heroBanners}
                onSetHeroBanners={setHeroBanners}
                onSetUsers={setUsers}
                onAddProduct={handleAddProduct}
                onEditProduct={handleEditProduct}
                onDeleteProduct={handleDeleteProduct}
                onDeleteProductsBulk={handleDeleteProductsBulk}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onAddCategory={handleAddCategory}
                onAddCoupon={handleAddCoupon}
                onUpdateSettings={handleUpdateSettings}
              />
            )}

            {activeWorkspaceTab === 'code' && (
              <div className="max-w-7xl mx-auto px-6 md:px-12 py-10">
                <CodeExplorer />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Global bottom informative banner indicating Sandbox mode */}
        <footer className="bg-white border-t border-slate-200 px-6 py-4 text-xs text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4 shrink-0 shadow-sm">
          <div className="flex items-center space-x-2">
            <Info className="w-4 h-4 text-indigo-600 flex-shrink-0" />
            <p>Every purchase, stock decrement, review upload, coupon application, and status shifting is fully active and preserved inside local directories.</p>
          </div>
          <p className="font-mono text-[10px] text-slate-400">APEX DEVELOPER HUB v2.0.4 • Apache/2.4.52 (PHP 8.2.4) • MySQL Connected</p>
        </footer>
      </div>

    </div>
  );
}
