export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface Brand {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  discountPrice: number;
  stock: number;
  sku: string;
  description: string;
  specifications: string; // JSON or newline-separated
  images: string[];
  isFeatured: boolean;
  rating: number;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  email: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  expiryDate: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
  };
  billingAddress: {
    fullName: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
  };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  paymentMethod: 'cod' | 'upi' | 'razorpay' | 'stripe';
  paymentStatus: 'pending' | 'completed' | 'failed';
  orderStatus: 'Pending Payment' | 'Paid' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Refunded';
  paymentDetails?: {
    transactionId?: string;
    upiScreenshot?: string;
  };
  date: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ThemeSettings {
  websiteName: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  enableCod: boolean;
  enableUpi: boolean;
  enableStripe: boolean;
  enableRazorpay: boolean;
  razorpayKeyId: string;
  razorpaySecretKey: string;
  upiId: string;
  upiQrCode: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  username?: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  status: 'active' | 'blocked';
  password?: string; // php bcrypt hashed password representation
  role?: 'superadmin' | 'super_admin' | 'admin' | 'customer';
  savedCart?: CartItem[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  type: 'hero' | 'promo' | 'sidebar';
}

export interface HeroBanner {
  id: string;
  image: string;
  main_heading: string;
  sub_heading: string;
  button_text: string;
  link_type: 'product' | 'category' | 'custom' | 'internal';
  link_target: string;
  display_order: number;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}
