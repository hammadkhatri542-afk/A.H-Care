export interface Review {
  id: string;
  author: string;
  location?: string;
  rating: number; // 1 to 5
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  fitFeedback?: 'Runs True to Size' | 'Slightly Generous' | 'Slightly Snug';
}

export type GarmentSize = 'L' | 'XL';

export interface Product {
  id: string;
  name: string;
  category: 'pret' | 'formals' | 'coords' | 'outerwear';
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  image: string;
  secondaryImage?: string;
  badge?: string;
  description: string;
  fabric: string;
  fit: string;
  care: string;
  availableSizes: GarmentSize[];
  colors: string[];
  colorHexMap?: Record<string, string>;
  inStock: boolean;
  featured?: boolean;
  rating: number;
  reviewCount: number;
  reviews: Review[];
  detailsList?: string[];
  sku?: string;
}

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface Customer {
  id?: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
  createdAt?: string;
}

export type OrderStatus = 'received' | 'tailoring' | 'dispatched' | 'delivered' | 'cancelled';

export interface DeliverySettings {
  freeDeliveryEnabled: boolean;
  freeDeliveryThreshold: number; // e.g. 4000 (PKR)
  standardShippingFee: number; // e.g. 250 (PKR)
  estimatedDeliveryDays: string; // e.g. "3 to 5 Working Days"
  expressDeliveryEnabled: boolean;
  expressDeliveryFee: number; // e.g. 500 (PKR)
  courierPartners: string[];
  deliveryNote: string;
}

export interface OrderItemRecord {
  id?: string;
  orderId?: string;
  productId: string;
  productName: string;
  productImage?: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
}

export interface OrderRecord {
  id?: string;
  orderReference: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  postalCode?: string;
  notes?: string;
  paymentMethod: 'cod' | 'card';
  paymentStatus: 'pending' | 'paid' | 'cash_on_delivery';
  status: OrderStatus;
  trackingNumber?: string;
  courierName?: string;
  statusNotes?: string;
  subtotal: number;
  discount: number;
  discountCode?: string;
  shippingFee: number;
  totalAmount: number;
  estimatedDelivery?: string;
  createdAt?: string;
  updatedAt?: string;
  items?: OrderItemRecord[];
}

export interface CheckoutFormState {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
  paymentMethod: 'cod' | 'card';
}

export interface CheckoutValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  general?: string;
}
