import { Category, Brand, Product, Review, Coupon, Order, ThemeSettings, User, Banner, HeroBanner } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Electronics',
    description: 'Smartphones, laptops, and smart gadgets.',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'cat-2',
    name: 'Audio Gear',
    description: 'High-fidelity headphones, earbuds, and speakers.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'cat-3',
    name: 'Wearables',
    description: 'Smart watches and fitness trackers.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'cat-4',
    name: 'Home Office',
    description: 'Desks, accessories, and ergonomic comfort.',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60'
  }
];

export const INITIAL_BRANDS: Brand[] = [
  { id: 'b-1', name: 'ApexTech' },
  { id: 'b-2', name: 'SonicBlast' },
  { id: 'b-3', name: 'Chronos' },
  { id: 'b-4', name: 'AeroWork' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Apex Book Pro 15',
    category: 'Electronics',
    brand: 'ApexTech',
    price: 1299,
    discountPrice: 1199,
    stock: 12,
    sku: 'APX-LPT-15P',
    description: 'A powerful laptop designed for creators and professionals. Featuring the latest Apex Gen 12 processor, ultra-vibrant 15.6" Retina display, and 16GB of unified memory to compile your dreams effortlessly.',
    specifications: 'CPU: Apex Gen 12 Octa-Core\nRAM: 16GB LPDDR5\nStorage: 512GB NVMe SSD\nDisplay: 15.6" IPS 2.5K 120Hz\nBattery: 10 hours runtime',
    images: [
      'https://images.unsplash.com/photo-1496181130204-755241524eab?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: true,
    rating: 4.8
  },
  {
    id: 'prod-2',
    name: 'Sonic H1 Over-Ear Headphones',
    category: 'Audio Gear',
    brand: 'SonicBlast',
    price: 249,
    discountPrice: 199,
    stock: 25,
    sku: 'SNC-HD-H1',
    description: 'Immersive sound experience with industry-leading hybrid active noise canceling. Premium soft-knit mesh headband and memory foam ear cushions for exceptional comfort during marathon listing sessions.',
    specifications: 'Driver Size: 40mm Dynamic\nANC: Yes, Smart Ambient Mode\nBattery: Up to 40 hours\nBluetooth Version: 5.2 LE\nCodec support: AAC, LDAC, SBC',
    images: [
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: true,
    rating: 4.6
  },
  {
    id: 'prod-3',
    name: 'Chronos Smartwatch X2',
    category: 'Wearables',
    brand: 'Chronos',
    price: 189,
    discountPrice: 159,
    stock: 18,
    sku: 'CHR-SW-X2',
    description: 'Track your workouts, sleep, and heart health metrics in high fidelity. Features a beautiful circular AMOLED screen, custom watch-faces, 14-day battery life, and complete 5ATM swim-proofing.',
    specifications: 'Screen: 1.43" AMOLED Round\nSensors: PPG Heart Rate, SpO2, accelerometer\nGPS: Multi-system GNSS Integrated\nBattery Life: 14 days standby\nWaterproof: 5ATM Rating',
    images: [
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: true,
    rating: 4.5
  },
  {
    id: 'prod-4',
    name: 'Ergonomic AeroDesk M1',
    category: 'Home Office',
    brand: 'AeroWork',
    price: 349,
    discountPrice: 299,
    stock: 8,
    sku: 'AER-DSK-M1',
    description: 'Transform your daily productivity with our premium electric dual-motor workspace standing desk. Features 4 programmable height-intervals, anti-collision sensors, and a polished sustainable oak tabletop.',
    specifications: 'Frame Material: Industrial-grade Steel\nMotors: Dual high-torque motor\nHeight Adjustment Range: 65cm - 125cm\nWeight Capacity: 120kg\nDesktop Size: 120cm x 60cm Oak Desk',
    images: [
      'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: false,
    rating: 4.2
  },
  {
    id: 'prod-5',
    name: 'Apex SoundBar 3D',
    category: 'Audio Gear',
    brand: 'SonicBlast',
    price: 150,
    discountPrice: 150, // no discount
    stock: 15,
    sku: 'SNC-SB-3D',
    description: 'Upgrade your home entertainment with true spatial audio. This 3.1-channel soundbar features an integrated subwoofer and wireless rear satellites to build a beautiful room-filling surround theater vibe.',
    specifications: 'Channels: 3.1 virtual Dolby Atmos\nTotal Output Power: 300W peak\nConnectivity: HDMI eARC, Optical, AUX, Bluetooth\nSubwoofer: Built-in premium subwoofers\nControls: Remote control included',
    images: [
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: false,
    rating: 4.4
  },
  {
    id: 'prod-6',
    name: 'Apex Phone Fusion 12',
    category: 'Electronics',
    brand: 'ApexTech',
    price: 899,
    discountPrice: 799,
    stock: 3, // Low stock to trigger warnings!
    sku: 'APX-PH-12F',
    description: 'A revolutionary smartphone packing dual physical nano-SIM chambers, 108 Megapixel dynamic telephoto lenses, and our fluid 120Hz SuperLiquid panel for unparalleled content-viewing experiences.',
    specifications: 'Processor: Apex Fusion AI-8 Chip\nStorage: 256GB Universal Flash\nCamera System: 108MP Main + 12MP Ultra-wide\nBattery Capacity: 5000mAh with 45W Charging\nDisplay: 6.7" SuperLiquid AMOLED',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80'
    ],
    isFeatured: true,
    rating: 4.9
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  { id: 'c-1', code: 'WELCOME10', discountType: 'percentage', discountValue: 10, expiryDate: '2026-12-31' },
  { id: 'c-2', code: 'SAVE50', discountType: 'fixed', discountValue: 50, expiryDate: '2026-09-30' },
  { id: 'c-3', code: 'SUPERFEST', discountType: 'percentage', discountValue: 20, expiryDate: '2026-07-28' }
];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'b-1',
    title: 'The Apex Peak Performance Event',
    subtitle: 'Upgrade your development tech stack with ApexTech laptops and accessories. Enjoy up to $150 discounts today.',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&auto=format&fit=crop&q=80',
    linkUrl: '/catalog',
    type: 'hero'
  },
  {
    id: 'b-2',
    title: 'Stay Active, Stay Smart',
    subtitle: 'Explore our latest smartwatch collection tailored with full fitness insights and AMOLED dials.',
    imageUrl: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=1600&auto=format&fit=crop&q=80',
    linkUrl: '/catalog?category=Wearables',
    type: 'promo'
  }
];

export const INITIAL_HERO_BANNERS: HeroBanner[] = [
  {
    id: 'hero-1',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&auto=format&fit=crop&q=80',
    main_heading: 'The Apex Peak Performance Gear',
    sub_heading: 'Premium workspaces, laptops, and ultra-comfortable ergonomic components structured for professional creators.',
    button_text: 'Browse Store Items',
    link_type: 'internal',
    link_target: 'Offers',
    display_order: 1,
    status: 'active',
    created_at: '2026-06-20',
    updated_at: '2026-06-20'
  },
  {
    id: 'hero-2',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1600&auto=format&fit=crop&q=80',
    main_heading: 'Upgrade Your Home Office',
    sub_heading: 'Modular motorized standing desks designed to elevate daily output levels with customizable height memories.',
    button_text: 'View Desk Collections',
    link_type: 'category',
    link_target: 'Home Office',
    display_order: 2,
    status: 'active',
    created_at: '2026-06-20',
    updated_at: '2026-06-20'
  }
];

export const DEFAULT_SETTINGS: ThemeSettings = {
  websiteName: 'Apex Store',
  logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60',
  contactEmail: 'support@apexstore.com',
  contactPhone: '+1 (555) 300-4500',
  contactAddress: '742 Silicon Valley Blvd, Suite 200, San Jose, CA 95131',
  enableCod: true,
  enableUpi: true,
  enableStripe: true,
  enableRazorpay: true,
  razorpayKeyId: 'rzp_live_Aa12Bb34Cc56',
  razorpaySecretKey: 'sec_live_abcdef1234567890abcdef',
  upiId: 'bill-apex@ybl',
  upiQrCode: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=250&auto=format&fit=crop&q=80'
};

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'r-1',
    productId: 'prod-1',
    userName: 'John Doe',
    email: 'john@example.com',
    rating: 5,
    comment: 'Absolute beast of a laptop! The thermal performance is exceptional and compiling code is blazing fast.',
    status: 'approved',
    date: '2026-06-15'
  },
  {
    id: 'r-2',
    productId: 'prod-2',
    userName: 'Sarah Connor',
    email: 'sarah@example.com',
    rating: 4,
    comment: 'Unbelievably good hybrid noise cancellation! Deep bass profiles, although high frequencies slip through occasionally.',
    status: 'approved',
    date: '2026-06-12'
  },
  {
    id: 'r-3',
    productId: 'prod-1',
    userName: 'David Miller',
    email: 'david@example.com',
    rating: 5,
    comment: 'Highly recommended! Sleek metallic outer frame, stunning screen, and battery back-up hits exactly 10 hours of web browsing.',
    status: 'pending',
    date: '2026-06-18'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-8921',
    userId: 'usr-1',
    userEmail: 'dhanushnkotian123rone@gmail.com',
    shippingAddress: {
      fullName: 'Dhanush N. Kotian',
      address: '102 Innovation Drive, Tech City',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      phone: '+91 9876543210'
    },
    billingAddress: {
      fullName: 'Dhanush N. Kotian',
      address: '102 Innovation Drive, Tech City',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      phone: '+91 9876543210'
    },
    items: [
      {
        productId: 'prod-2',
        productName: 'Sonic H1 Over-Ear Headphones',
        price: 199,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=200&auto=format&fit=crop&q=80'
      },
      {
        productId: 'prod-3',
        productName: 'Chronos Smartwatch X2',
        price: 159,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=200&auto=format&fit=crop&q=80'
      }
    ],
    subtotal: 358,
    discount: 35.8,
    couponCode: 'WELCOME10',
    total: 322.2,
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    orderStatus: 'Shipped',
    date: '2026-06-10 14:32'
  },
  {
    id: 'ORD-7654',
    userId: 'usr-2',
    userEmail: 'shopper@apex.com',
    shippingAddress: {
      fullName: 'Alice Wonders',
      address: '404 Rabbit Hole Lane',
      city: 'San Francisco',
      state: 'California',
      zipCode: '94101',
      phone: '+1 (555) 123-4567'
    },
    billingAddress: {
      fullName: 'Alice Wonders',
      address: '404 Rabbit Hole Lane',
      city: 'San Francisco',
      state: 'California',
      zipCode: '94101',
      phone: '+1 (555) 123-4567'
    },
    items: [
      {
        productId: 'prod-1',
        productName: 'Apex Book Pro 15',
        price: 1199,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1496181130204-755241524eab?w=200&auto=format&fit=crop&q=80'
      }
    ],
    subtotal: 1199,
    discount: 50,
    couponCode: 'SAVE50',
    total: 1149,
    paymentMethod: 'stripe',
    paymentStatus: 'completed',
    orderStatus: 'Processing',
    date: '2026-06-18 09:12'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-superadmin',
    fullName: 'Super Administrator',
    email: 'superadmin@apexstore.com',
    phone: '+1 (555) 777-8888',
    address: 'APEX HQ Secure Server Suite',
    city: 'Tech City',
    state: 'Karnataka',
    zipCode: '560001',
    status: 'active',
    password: '$2y$10$superadminhashedpasswordrepresentationforapexstore', // superpassword
    role: 'superadmin'
  },
  {
    id: 'usr-admin',
    fullName: 'Administrator',
    username: 'admin',
    email: 'admin@example.com',
    phone: '+1 (555) 300-4500',
    address: 'APEX HQ Secure Server Suite',
    city: 'Tech City',
    state: 'Karnataka',
    zipCode: '560001',
    status: 'active',
    password: '$2y$10$admin123hashedpasswordrepresentationforapexstore', // Admin@123
    role: 'super_admin'
  },
  {
    id: 'usr-default',
    fullName: 'Dhanush N. Kotian',
    email: 'dhanushnkotian123rone@gmail.com',
    phone: '+91 9876543210',
    address: '102 Innovation Drive, Tech City',
    city: 'Bangalore',
    state: 'Karnataka',
    zipCode: '560001',
    status: 'active',
    password: '$2y$10$1cbff9eeApexStoreSecurityHashedPasswordRepresentation', // password123
    role: 'customer'
  },
  {
    id: 'usr-2',
    fullName: 'Alice Wonders',
    email: 'shopper@apex.com',
    phone: '+1 (555) 123-4567',
    address: '404 Rabbit Hole Lane',
    city: 'San Francisco',
    state: 'California',
    zipCode: '94101',
    status: 'active',
    password: '$2y$10$1cbff9eeApexStoreSecurityHashedPasswordRepresentation', // password123
    role: 'customer'
  },
  {
    id: 'usr-3',
    fullName: 'David Banner',
    email: 'david.banner@gamma.org',
    phone: '+1 (555) 888-9999',
    address: 'Scientific Lab St 5',
    city: 'Los Angeles',
    state: 'California',
    zipCode: '90001',
    status: 'blocked',
    password: '$2y$10$1cbff9eeApexStoreSecurityHashedPasswordRepresentation', // password123
    role: 'customer'
  }
];

// Helper to load state from localStorage or initialize with seed data
export function getSavedData<T>(key: string, initial: T): T {
  try {
    const saved = localStorage.getItem(`apex_store_${key}`);
    const data = saved ? JSON.parse(saved) : initial;
    
    // Self-healing mechanism to ensure administrative credentials and roles are never stale in localStorage
    if (key === 'users' && Array.isArray(data)) {
      return data.map((u: any) => {
        if (u.id === 'usr-superadmin' || u.email === 'superadmin@apexstore.com') {
          return {
            ...u,
            email: 'superadmin@apexstore.com',
            password: '$2y$10$superadminhashedpasswordrepresentationforapexstore', // superpassword
            role: 'superadmin',
            status: 'active'
          };
        }
        if (u.id === 'usr-admin' || u.email === 'admin@example.com' || u.username === 'admin') {
          return {
            ...u,
            username: 'admin',
            email: 'admin@example.com',
            password: '$2y$10$admin123hashedpasswordrepresentationforapexstore', // Admin@123
            role: 'super_admin',
            status: 'active'
          };
        }
        return u;
      }) as unknown as T;
    }
    
    return data;
  } catch {
    return initial;
  }
}

// Helper to save state
export function saveData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`apex_store_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to write to localStorage', e);
  }
}
