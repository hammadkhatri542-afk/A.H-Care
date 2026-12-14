import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Review, DeliverySettings } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import { submitReviewToSupabase } from '../services/supabaseService';

export const DEFAULT_DELIVERY_SETTINGS: DeliverySettings = {
  freeDeliveryEnabled: true,
  freeDeliveryThreshold: 4000,
  standardShippingFee: 250,
  estimatedDeliveryDays: '3 to 5 Working Days',
  expressDeliveryEnabled: true,
  expressDeliveryFee: 500,
  courierPartners: ['TCS Express', 'Leopards Courier', 'Trax Logistics', 'M&P Express', 'Rider'],
  deliveryNote: 'Free nationwide courier delivery on orders over Rs. 4,000. Cash on delivery available across Pakistan.',
};

interface CartContextType {
  products: Product[];
  items: CartItem[];
  addToCart: (product: Product, size?: string, color?: string, quantity?: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, delta: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  discount: number;
  discountCode: string;
  applyDiscountCode: (code: string) => boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  selectedProductForQuickView: Product | null;
  setSelectedProductForQuickView: (product: Product | null) => void;
  notification: string | null;
  showNotification: (msg: string) => void;
  
  // Product Navigation & Views
  viewMode: 'home' | 'product-details' | 'admin' | 'delivery';
  setViewMode: (mode: 'home' | 'product-details' | 'admin' | 'delivery') => void;
  activeProductId: string | null;
  activeProduct: Product | null;
  navigateToProduct: (productId: string) => void;
  navigateToShop: (category?: string) => void;
  navigateToAdmin: () => void;
  navigateToDelivery: () => void;

  // Delivery Configuration (Admin)
  deliverySettings: DeliverySettings;
  updateDeliverySettings: (settings: DeliverySettings) => void;
  calculateShippingFee: (subtotalAmount: number) => number;

  // Hero Section Banner Customization (Admin)
  heroImage: string;
  updateHeroImage: (image: string) => void;
  resetHeroImage: () => void;

  // Pictures Below Hero Section (Category Silhouette Pictures) (Admin)
  categoryImages: Record<string, string>;
  updateCategoryImage: (categoryId: string, imageUrl: string) => void;
  resetCategoryImages: () => void;

  // Website Store Online / Offline Status (Admin)
  isStoreOnline: boolean;
  toggleStoreOnline: (online?: boolean) => void;
  storeMaintenanceNotice: {
    headline: string;
    message: string;
    estimatedReopen: string;
  };
  updateStoreMaintenanceNotice: (notice: Partial<{ headline: string; message: string; estimatedReopen: string }>) => void;

  // Size Guide Modal
  isSizeGuideOpen: boolean;
  setIsSizeGuideOpen: (open: boolean) => void;

  // Product Management (Admin)
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  toggleProductStock: (productId: string) => void;
  
  // Reviews
  addProductReview: (
    productId: string,
    review: {
      author: string;
      location?: string;
      rating: number;
      title: string;
      comment: string;
      fitFeedback?: 'Runs True to Size' | 'Slightly Generous' | 'Slightly Snug';
    }
  ) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Products with reviews persistence
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('ah_care_products_pkr');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].price >= 1000) {
          if (parsed[0].id === 'ah-01' && (parsed[0].image?.includes('hero_young_girl_model') || parsed[0].image?.includes('garment_embroidered_pret'))) {
            parsed[0] = INITIAL_PRODUCTS[0];
          }
          // Enforce only 2 sizes (L and XL) across the whole website
          return parsed.map((p: Product) => ({
            ...p,
            availableSizes: (Array.isArray(p.availableSizes) && p.availableSizes.length > 0
              ? (p.availableSizes.filter((s: string) => s === 'L' || s === 'XL').length > 0
                  ? p.availableSizes.filter((s: string) => s === 'L' || s === 'XL')
                  : ['L', 'XL'])
              : ['L', 'XL']) as ('L' | 'XL')[],
          }));
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_PRODUCTS;
  });

  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ah_care_cart_pkr');
      if (saved) {
        const parsedCart = JSON.parse(saved);
        if (Array.isArray(parsedCart)) {
          return parsedCart.map((item: CartItem) => ({
            ...item,
            size: item.size === 'XL' ? 'XL' : 'L',
          }));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProductForQuickView, setSelectedProductForQuickView] = useState<Product | null>(null);
  const [discountCode, setDiscountCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [notification, setNotification] = useState<string | null>(null);

  // Size Guide Modal
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Delivery Configuration (Admin persistent settings)
  const [deliverySettings, setDeliverySettings] = useState<DeliverySettings>(() => {
    try {
      const saved = localStorage.getItem('ah_care_delivery_settings');
      if (saved) {
        return { ...DEFAULT_DELIVERY_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // fallback
    }
    return DEFAULT_DELIVERY_SETTINGS;
  });

  const updateDeliverySettings = (newSettings: DeliverySettings) => {
    setDeliverySettings(newSettings);
    try {
      localStorage.setItem('ah_care_delivery_settings', JSON.stringify(newSettings));
    } catch {
      // ignore
    }
    showNotification('Delivery configuration saved & active nationwide.');
  };

  const calculateShippingFee = (subtotalAmount: number): number => {
    if (deliverySettings.freeDeliveryEnabled && subtotalAmount >= deliverySettings.freeDeliveryThreshold) {
      return 0;
    }
    return deliverySettings.standardShippingFee;
  };

  // Hero Section Banner Customization
  const DEFAULT_HERO_IMAGE = '/src/assets/images/hero_lawn_cotton_model_1791363546196.jpg';
  const [heroImage, setHeroImage] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('ah_care_hero_image');
      if (saved && saved.trim()) return saved;
    } catch {
      // fallback
    }
    return DEFAULT_HERO_IMAGE;
  });

  const updateHeroImage = (image: string) => {
    setHeroImage(image);
    try {
      localStorage.setItem('ah_care_hero_image', image);
    } catch {
      // ignore
    }
    showNotification('Hero section banner picture updated successfully!');
  };

  const resetHeroImage = () => {
    setHeroImage(DEFAULT_HERO_IMAGE);
    try {
      localStorage.removeItem('ah_care_hero_image');
    } catch {
      // ignore
    }
    showNotification('Hero section picture reset to default editorial photo.');
  };

  // Pictures Below Hero Section (Category Pictures: pret, coords, outerwear, formals)
  const DEFAULT_CATEGORY_IMAGES: Record<string, string> = {
    pret: '/src/assets/images/garment_embroidered_pret_1790240203765.jpg',
    coords: '/src/assets/images/garment_luxury_coord_1790240187922.jpg',
    outerwear: '/src/assets/images/garment_tailored_jacket_1790240217165.jpg',
    formals: '/src/assets/images/hero_young_girl_model_1790240167601.jpg',
  };

  const [categoryImages, setCategoryImages] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('ah_care_category_images');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_CATEGORY_IMAGES, ...parsed };
      }
    } catch {
      // fallback
    }
    return DEFAULT_CATEGORY_IMAGES;
  });

  const updateCategoryImage = (categoryId: string, imageUrl: string) => {
    setCategoryImages((prev) => {
      const updated = { ...prev, [categoryId]: imageUrl };
      try {
        localStorage.setItem('ah_care_category_images', JSON.stringify(updated));
      } catch {
        // ignore
      }
      showNotification(`Picture updated for silhouette category successfully!`);
      return updated;
    });
  };

  const resetCategoryImages = () => {
    setCategoryImages(DEFAULT_CATEGORY_IMAGES);
    try {
      localStorage.removeItem('ah_care_category_images');
    } catch {
      // ignore
    }
    showNotification('Pictures below hero reset to original collection photos.');
  };

  // Website Store Online / Offline Status
  const [isStoreOnline, setIsStoreOnline] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('ah_care_store_online');
      if (saved !== null) return saved === 'true';
    } catch {
      // fallback
    }
    return true;
  });

  const [storeMaintenanceNotice, setStoreMaintenanceNotice] = useState<{
    headline: string;
    message: string;
    estimatedReopen: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('ah_care_store_maintenance');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      headline: 'Our Online Boutique is Temporarily Offline',
      message: 'We are currently updating our atelier catalog, tailoring schedules, and exclusive fabric collections. The boutique will reopen very shortly.',
      estimatedReopen: 'Reopening Soon · Today',
    };
  });

  const toggleStoreOnline = (online?: boolean) => {
    setIsStoreOnline((prev) => {
      const nextVal = typeof online === 'boolean' ? online : !prev;
      try {
        localStorage.setItem('ah_care_store_online', String(nextVal));
      } catch {
        // ignore
      }
      showNotification(
        nextVal
          ? '🟢 Store is now ONLINE! Shoppers can view catalog and order.'
          : '🔴 Store is now OFFLINE! Maintenance mode is active for visitors.'
      );
      return nextVal;
    });
  };

  const updateStoreMaintenanceNotice = (
    notice: Partial<{ headline: string; message: string; estimatedReopen: string }>
  ) => {
    setStoreMaintenanceNotice((prev) => {
      const updated = { ...prev, ...notice };
      try {
        localStorage.setItem('ah_care_store_maintenance', JSON.stringify(updated));
      } catch {
        // ignore
      }
      showNotification('Store maintenance notice updated.');
      return updated;
    });
  };

  // View state
  const [viewMode, setViewMode] = useState<'home' | 'product-details' | 'admin' | 'delivery'>(() => {
    if (typeof window !== 'undefined') {
      if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
        return 'admin';
      }
      if (window.location.hash === '#delivery') {
        return 'delivery';
      }
    }
    return 'home';
  });
  const [activeProductId, setActiveProductId] = useState<string | null>(null);

  // Sync URL changes (popstate & hashchange)
  useEffect(() => {
    const handleUrlChange = () => {
      if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
        setViewMode('admin');
      } else if (window.location.hash === '#delivery') {
        setViewMode('delivery');
      }
    };
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  // Keyboard shortcut Ctrl+Shift+A for discreet staff access
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setViewMode((curr) => (curr === 'admin' ? 'home' : 'admin'));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ah_care_products_pkr', JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('ah_care_cart_pkr', JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const navigateToProduct = (productId: string) => {
    setActiveProductId(productId);
    setViewMode('product-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToShop = () => {
    setViewMode('home');
    if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
      try {
        window.history.pushState(null, '', '/');
      } catch {
        // ignore
      }
    }
    setTimeout(() => {
      const shopEl = document.getElementById('shop');
      if (shopEl) {
        shopEl.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  const navigateToAdmin = () => {
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      window.history.pushState(null, '', '#admin');
    } catch {
      // ignore
    }
  };

  const navigateToDelivery = () => {
    setViewMode('delivery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      window.history.pushState(null, '', '#delivery');
    } catch {
      // ignore
    }
  };

  const addProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    showNotification(`Added new garment "${newProduct.name}" to catalog.`);
  };

  const updateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showNotification(`Updated garment "${updated.name}".`);
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showNotification('Garment removed from atelier catalog.');
  };

  const toggleProductStock = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const nextStock = !p.inStock;
          showNotification(
            `"${p.name}" marked as ${nextStock ? 'In Stock' : 'Out of Stock'}.`
          );
          return { ...p, inStock: nextStock };
        }
        return p;
      })
    );
  };

  const activeProduct = products.find((p) => p.id === activeProductId) || null;

  const addToCart = (
    product: Product,
    size: string = product.availableSizes[0] || 'L',
    color: string = product.colors[0] || 'Default',
    quantity: number = 1
  ) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size && item.color === color
      );

      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }

      return [...prev, { product, size, color, quantity }];
    });

    showNotification(`Added "${product.name}" (${size}) to your atelier bag.`);
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.size === size && item.color === color)
      )
    );
  };

  const updateQuantity = (productId: string, size: string, color: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.size === size && item.color === color) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setItems([]);
    setDiscountCode('');
    setDiscountPercent(0);
  };

  const applyDiscountCode = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed === 'AH10' || trimmed === 'WELCOME10') {
      setDiscountCode(trimmed);
      setDiscountPercent(0.1);
      showNotification('10% Atelier discount applied to your order.');
      return true;
    } else if (trimmed === 'LUXURY15') {
      setDiscountCode(trimmed);
      setDiscountPercent(0.15);
      showNotification('15% VIP discount applied to your order.');
      return true;
    } else {
      showNotification('Invalid or expired promotional code.');
      return false;
    }
  };

  const addProductReview = (
    productId: string,
    reviewData: {
      author: string;
      location?: string;
      rating: number;
      title: string;
      comment: string;
      fitFeedback?: 'Runs True to Size' | 'Slightly Generous' | 'Slightly Snug';
    }
  ) => {
    const today = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      author: reviewData.author.trim() || 'Verified Client',
      location: reviewData.location?.trim() || 'Online Order',
      rating: reviewData.rating,
      date: today,
      title: reviewData.title.trim() || 'Exceptional Quality',
      comment: reviewData.comment.trim(),
      verifiedPurchase: true,
      fitFeedback: reviewData.fitFeedback || 'Runs True to Size',
    };

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const updatedReviews = [newReview, ...p.reviews];
        const avg =
          updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length;
        return {
          ...p,
          reviews: updatedReviews,
          reviewCount: updatedReviews.length,
          rating: Math.round(avg * 10) / 10,
        };
      })
    );

    // Persist review to Supabase in the background
    submitReviewToSupabase(productId, reviewData).then((res) => {
      if (res.success) {
        console.info('Review successfully synced to Supabase database.');
      }
    });

    showNotification('Thank you! Your verified client review has been published.');
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = Math.round(subtotal * discountPercent * 100) / 100;

  return (
    <CartContext.Provider
      value={{
        products,
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        discount,
        discountCode,
        applyDiscountCode,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        selectedProductForQuickView,
        setSelectedProductForQuickView,
        notification,
        showNotification,
        viewMode,
        setViewMode,
        activeProductId,
        activeProduct,
        navigateToProduct,
        navigateToShop,
        navigateToAdmin,
        navigateToDelivery,
        isSizeGuideOpen,
        setIsSizeGuideOpen,
        deliverySettings,
        updateDeliverySettings,
        calculateShippingFee,
        heroImage,
        updateHeroImage,
        resetHeroImage,
        categoryImages,
        updateCategoryImage,
        resetCategoryImages,
        isStoreOnline,
        toggleStoreOnline,
        storeMaintenanceNotice,
        updateStoreMaintenanceNotice,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStock,
        addProductReview,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
