import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Lock,
  Mail,
  ArrowLeft,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  Truck,
  Check,
  X,
  Database,
  ExternalLink,
  Printer,
  ChevronDown,
  AlertCircle,
  Eye,
  EyeOff,
  Filter,
  RefreshCw,
  UploadCloud,
  Image as ImageIcon,
  Loader2,
  Power,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Product, OrderRecord, OrderItemRecord, OrderStatus } from '../types';
import {
  fetchOrdersFromStoreOrDb,
  updateOrderStatusInDb,
  uploadGarmentImageToSupabase,
  saveGarmentToSupabase,
} from '../services/supabaseService';
import { isSupabaseConfigured } from '../lib/supabase';
import { formatPrice } from '../utils/format';
import { OrderStatusUpdaterModal } from './OrderStatusUpdaterModal';
import { AdminDeliveryManager } from './AdminDeliveryManager';

export const AdminPortal: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStock,
    navigateToShop,
    showNotification,
    deliverySettings,
    updateDeliverySettings,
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
  } = useCart();

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('ah_admin_auth') === 'true';
    } catch {
      return false;
    }
  });

  const [authEmail, setAuthEmail] = useState('admin@ahcare.com');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Active Admin View Tab
  const [adminTab, setAdminTab] = useState<'overview' | 'products' | 'hero' | 'orders' | 'delivery'>('overview');

  // Hero Section Picture Management State
  const heroFileInputRef = useRef<HTMLInputElement>(null);
  const [heroUploadLoading, setHeroUploadLoading] = useState(false);
  const [heroUploadError, setHeroUploadError] = useState<string | null>(null);
  const [heroUploadSuccess, setHeroUploadSuccess] = useState<string | null>(null);
  const [heroUrlInput, setHeroUrlInput] = useState('');
  const [isHeroDragOver, setIsHeroDragOver] = useState(false);

  const handleProcessHeroFile = async (file: File) => {
    setHeroUploadError(null);
    setHeroUploadSuccess(null);
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      setHeroUploadError('Unsupported format. Please select a JPG, JPEG, PNG, or WebP photo.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setHeroUploadError('File is too large. Maximum size is 10MB.');
      return;
    }

    // Read as Data URL immediately so the picture persists even offline
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        updateHeroImage(dataUrl);
        setHeroUploadSuccess('Hero section picture updated live!');
      }
    };
    reader.readAsDataURL(file);

    // Also attempt uploading to Supabase Storage if configured
    try {
      setHeroUploadLoading(true);
      const res = await uploadGarmentImageToSupabase(file);
      if (res.success && res.publicUrl) {
        updateHeroImage(res.publicUrl);
        setHeroUploadSuccess(
          res.storageProvider === 'supabase'
            ? 'Uploaded to Supabase Storage bucket ("garment-images") & live on homepage!'
            : 'Hero picture verified and saved live on homepage!'
        );
      }
    } catch {
      // Data URL already set
    } finally {
      setHeroUploadLoading(false);
    }
  };

  const HERO_PRESETS = [
    {
      name: 'Pure Lawn Cotton Model (Signature)',
      description: 'Pajama set with signature classic collar & white piping',
      url: '/src/assets/images/hero_lawn_cotton_model_1791363546196.jpg',
    },
    {
      name: 'Festive Crimson Kaftan',
      description: 'Gold-wire embellished mulberry silk evening silhouette',
      url: '/src/assets/images/garment_kaftan_evening_1790240683213.jpg',
    },
    {
      name: 'Monochromatic Flax Linen Co-Ord',
      description: 'Minimalist fluid drape & straight trouser cut',
      url: '/src/assets/images/garment_luxury_coord_1790240187922.jpg',
    },
    {
      name: 'Master Atelier Craftsmanship',
      description: 'Artisans hand-cutting bespoke fabrics in atelier',
      url: '/src/assets/images/atelier_craftsmanship_1790240230979.jpg',
    },
  ];

  // Pictures Below Hero Section (Category Silhouette Pictures)
  const CATEGORY_ITEMS = [
    {
      id: 'pret',
      title: 'Pret Ready-to-Wear',
      subtitle: 'Effortless Daily Sophistication',
      tag: 'Core Collection',
      defaultUrl: '/src/assets/images/garment_embroidered_pret_1790240203765.jpg',
      presets: [
        { name: 'Embroidered Pret Kurta', url: '/src/assets/images/garment_embroidered_pret_1790240203765.jpg' },
        { name: 'Pure Lawn Cotton Pajama Set', url: '/src/assets/images/hero_lawn_cotton_model_1791363546196.jpg' },
        { name: 'Luxury Fluid Silk', url: '/src/assets/images/garment_luxury_coord_1790240187922.jpg' },
      ],
    },
    {
      id: 'coords',
      title: 'Co-ord Sets',
      subtitle: 'Monochromatic Fluid Silhouettes',
      tag: 'Contemporary Fit',
      defaultUrl: '/src/assets/images/garment_luxury_coord_1790240187922.jpg',
      presets: [
        { name: 'Flax Linen Co-ord', url: '/src/assets/images/garment_luxury_coord_1790240187922.jpg' },
        { name: 'Tailored Trousers & Tunic', url: '/src/assets/images/garment_embroidered_pret_1790240203765.jpg' },
        { name: 'Artisanal Drape', url: '/src/assets/images/atelier_craftsmanship_1790240230979.jpg' },
      ],
    },
    {
      id: 'outerwear',
      title: 'Tailored Outerwear',
      subtitle: 'Virgin Wool & Cashmere Blends',
      tag: 'Atelier Tailored',
      defaultUrl: '/src/assets/images/garment_tailored_jacket_1790240217165.jpg',
      presets: [
        { name: 'Virgin Wool Trench Jacket', url: '/src/assets/images/garment_tailored_jacket_1790240217165.jpg' },
        { name: 'Embellished Cape / Kaftan', url: '/src/assets/images/garment_kaftan_evening_1790240683213.jpg' },
        { name: 'Artisan Needlework', url: '/src/assets/images/atelier_craftsmanship_1790240230979.jpg' },
      ],
    },
    {
      id: 'formals',
      title: 'Luxury Formals',
      subtitle: 'Festive Organza & Gilded Wire Work',
      tag: 'Limited Couture',
      defaultUrl: '/src/assets/images/hero_young_girl_model_1790240167601.jpg',
      presets: [
        { name: 'Festive Organza Couture', url: '/src/assets/images/hero_young_girl_model_1790240167601.jpg' },
        { name: 'Crimson Silk Kaftan', url: '/src/assets/images/garment_kaftan_evening_1790240683213.jpg' },
        { name: 'Editorial Lawn Set', url: '/src/assets/images/hero_lawn_cotton_model_1791363546196.jpg' },
      ],
    },
  ];

  // Category Picture Management State
  const [activeCategoryUploadId, setActiveCategoryUploadId] = useState<string>('pret');
  const [categoryUrlInputs, setCategoryUrlInputs] = useState<Record<string, string>>({
    pret: '',
    coords: '',
    outerwear: '',
    formals: '',
  });
  const [categoryUploadLoading, setCategoryUploadLoading] = useState<Record<string, boolean>>({});
  const [categoryUploadSuccess, setCategoryUploadSuccess] = useState<Record<string, string | null>>({});
  const [categoryUploadError, setCategoryUploadError] = useState<Record<string, string | null>>({});
  const categoryFileInputRef = useRef<HTMLInputElement>(null);
  const [categoryDragOverId, setCategoryDragOverId] = useState<string | null>(null);

  const handleProcessCategoryFile = async (categoryId: string, file: File) => {
    setCategoryUploadError((prev) => ({ ...prev, [categoryId]: null }));
    setCategoryUploadSuccess((prev) => ({ ...prev, [categoryId]: null }));

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      setCategoryUploadError((prev) => ({
        ...prev,
        [categoryId]: 'Unsupported format. Please select a JPG, JPEG, PNG, or WebP photo.',
      }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setCategoryUploadError((prev) => ({
        ...prev,
        [categoryId]: 'File is too large. Maximum size is 10MB.',
      }));
      return;
    }

    // Immediate base64 / dataUrl preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        updateCategoryImage(categoryId, dataUrl);
        setCategoryUploadSuccess((prev) => ({
          ...prev,
          [categoryId]: 'Category picture updated live on homepage!',
        }));
      }
    };
    reader.readAsDataURL(file);

    // Also attempt Supabase Storage upload
    try {
      setCategoryUploadLoading((prev) => ({ ...prev, [categoryId]: true }));
      const res = await uploadGarmentImageToSupabase(file);
      if (res.success && res.publicUrl) {
        updateCategoryImage(categoryId, res.publicUrl);
        setCategoryUploadSuccess((prev) => ({
          ...prev,
          [categoryId]: 'Uploaded to Supabase bucket ("garment-images") & live on homepage!',
        }));
      }
    } catch {
      // Data URL already active
    } finally {
      setCategoryUploadLoading((prev) => ({ ...prev, [categoryId]: false }));
    }
  };

  // Maintenance Notice Editor State (Overview tab)
  const [maintenanceForm, setMaintenanceForm] = useState({
    headline: storeMaintenanceNotice.headline,
    message: storeMaintenanceNotice.message,
    estimatedReopen: storeMaintenanceNotice.estimatedReopen,
  });

  // Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [selectedOrderForModal, setSelectedOrderForModal] = useState<OrderRecord | null>(null);
  const [orderForStatusModal, setOrderForStatusModal] = useState<OrderRecord | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  // Products Search & Filter
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Product Modal (Add / Edit)
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productFormData, setProductFormData] = useState({
    id: '',
    sku: '',
    name: '',
    category: 'pret' as 'pret' | 'formals' | 'coords' | 'outerwear',
    categoryLabel: 'Pret Ready-to-Wear',
    price: 8500,
    originalPrice: 10500,
    fabric: '100% Pure Mulberry Silk',
    fit: 'Relaxed Tailored Silhouette',
    care: 'Dry Clean Only',
    description: '',
    image: '/src/assets/images/garment_embroidered_pret_1790240203765.jpg',
    secondaryImage: '/src/assets/images/atelier_craftsmanship_1790240230979.jpg',
    badge: 'Atelier Edition',
    availableSizes: ['L', 'XL'] as ('L' | 'XL')[],
    colors: ['Obsidian Black', 'Oatmeal Cream'],
    inStock: true,
    featured: false,
  });

  // Load orders on mount or when switching tabs
  const loadOrders = async () => {
    setOrdersLoading(true);
    try {
      const fetched = await fetchOrdersFromStoreOrDb();
      setOrders(fetched);
    } catch {
      // ignore
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    }
  }, [isAuthenticated, adminTab]);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    // Accept admin credentials with security password
    const normalizedEmail = authEmail.trim().toLowerCase();
    const validPass = authPassword === 'a.h-care.com';

    if (
      (normalizedEmail === 'admin@ahcare.com' ||
        normalizedEmail === 'admin@ahgarments.com' ||
        normalizedEmail === 'manager@ahgarments.com' ||
        normalizedEmail === 'admin' ||
        normalizedEmail === 'hammadkhatri542@gmail.com') &&
      validPass
    ) {
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem('ah_admin_auth', 'true');
      } catch {
        // ignore
      }
      showNotification('Welcome to A.H Care Management Portal.');
    } else {
      setAuthError('Invalid credentials. Please enter a valid security passcode.');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem('ah_admin_auth');
    } catch {
      // ignore
    }
    showNotification('Logged out of Atelier Management.');
  };

  // Order Status Update
  const handleUpdateOrderStatus = async (
    orderRef: string,
    newStatus: OrderStatus,
    details?: {
      trackingNumber?: string;
      courierName?: string;
      statusNotes?: string;
    }
  ) => {
    const success = await updateOrderStatusInDb(orderRef, newStatus, details);
    if (success) {
      setOrders((prev) =>
        prev.map((o) =>
          o.orderReference === orderRef
            ? {
                ...o,
                status: newStatus,
                ...(details?.trackingNumber ? { trackingNumber: details.trackingNumber } : {}),
                ...(details?.courierName ? { courierName: details.courierName } : {}),
                ...(details?.statusNotes ? { statusNotes: details.statusNotes } : {}),
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );
      if (selectedOrderForModal && selectedOrderForModal.orderReference === orderRef) {
        setSelectedOrderForModal({
          ...selectedOrderForModal,
          status: newStatus,
          ...(details?.trackingNumber ? { trackingNumber: details.trackingNumber } : {}),
          ...(details?.courierName ? { courierName: details.courierName } : {}),
          ...(details?.statusNotes ? { statusNotes: details.statusNotes } : {}),
        });
      }
      showNotification(`Order ${orderRef} updated to ${newStatus.toUpperCase()}.`);
    } else {
      showNotification('Failed to update status in database.');
    }
  };

  // Image Upload State for Add / Edit Modal
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUploadLoading, setImageUploadLoading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [imageUploadSuccess, setImageUploadSuccess] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleProcessImageFile = async (file: File) => {
    setImageUploadError(null);
    setImageUploadSuccess(null);

    // 1. Validate file format
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setImageUploadError('Unsupported format. Please choose a JPG, JPEG, PNG, or WebP image.');
      return;
    }

    // 2. Validate file size (max 8MB)
    const maxSizeBytes = 8 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setImageUploadError(`File is too large (${sizeMb}MB). Maximum allowed size is 8MB.`);
      return;
    }

    // 3. Immediate local preview
    const immediatePreviewUrl = URL.createObjectURL(file);
    setProductFormData((prev) => ({ ...prev, image: immediatePreviewUrl }));
    setImageUploadLoading(true);

    // 4. Upload to Supabase Storage bucket 'garment-images'
    try {
      const result = await uploadGarmentImageToSupabase(file);
      if (result.success && result.publicUrl) {
        setProductFormData((prev) => ({
          ...prev,
          image: result.publicUrl,
          secondaryImage: prev.secondaryImage || result.publicUrl,
        }));
        setImageUploadSuccess(
          result.storageProvider === 'supabase'
            ? 'Uploaded to Supabase Storage (bucket: garment-images)'
            : 'Image verified & stored ready for publish'
        );
      } else if (result.error) {
        setImageUploadError(result.error);
      }
    } catch (err: any) {
      setImageUploadError(err.message || 'Failed to upload image to Supabase Storage');
    } finally {
      setImageUploadLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      handleProcessImageFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      handleProcessImageFile(selectedFile);
    }
  };

  const handleRemoveImage = () => {
    setProductFormData((prev) => ({ ...prev, image: '' }));
    setImageUploadSuccess(null);
    setImageUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Open Product Modal
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setImageUploadError(null);
    setImageUploadSuccess(null);
    const newId = `ah-${Date.now().toString().slice(-4)}`;
    setProductFormData({
      id: newId,
      sku: `AH-NEW-${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      category: 'pret',
      categoryLabel: 'Pret Ready-to-Wear',
      price: 7500,
      originalPrice: 9500,
      fabric: '100% Pure Mulberry Raw Silk',
      fit: 'Relaxed Tailored Silhouette',
      care: 'Dry Clean Only · Gentle Steam',
      description: 'Masterfully crafted from natural atelier textiles with hand-finished interior seams.',
      image: '',
      secondaryImage: '',
      badge: 'Atelier Signature',
      availableSizes: ['L', 'XL'] as ('L' | 'XL')[],
      colors: ['Ivory Silk', 'Obsidian Black'],
      inStock: true,
      featured: false,
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    setEditingProduct(product);
    setImageUploadError(null);
    setImageUploadSuccess(null);
    setProductFormData({
      id: product.id,
      sku: product.sku || `AH-${product.id.toUpperCase()}`,
      name: product.name,
      category: product.category,
      categoryLabel: product.categoryLabel,
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      fabric: product.fabric,
      fit: product.fit,
      care: product.care,
      description: product.description,
      image: product.image,
      secondaryImage: product.secondaryImage || product.image,
      badge: product.badge || 'Atelier Edition',
      availableSizes: (product.availableSizes && product.availableSizes.length > 0
        ? product.availableSizes.filter((s: string) => s === 'L' || s === 'XL')
        : ['L', 'XL']) as ('L' | 'XL')[],
      colors: product.colors,
      inStock: product.inStock,
      featured: product.featured || false,
    });
    setIsProductModalOpen(true);
  };

  // Save Product Form
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productFormData.name.trim()) return;

    if (!productFormData.availableSizes || productFormData.availableSizes.length === 0) {
      showNotification('Please select at least one garment size (L or XL).');
      return;
    }

    const labelMap: Record<string, string> = {
      pret: 'Pret Ready-to-Wear',
      formals: 'Evening & Formals',
      coords: 'Luxury Co-Ord Sets',
      outerwear: 'Cashmere & Capes',
    };

    if (editingProduct) {
      const updated: Product = {
        ...editingProduct,
        name: productFormData.name.trim(),
        category: productFormData.category,
        categoryLabel: labelMap[productFormData.category] || 'Pret Ready-to-Wear',
        price: Number(productFormData.price),
        originalPrice: Number(productFormData.originalPrice) || undefined,
        fabric: productFormData.fabric,
        fit: productFormData.fit,
        care: productFormData.care,
        description: productFormData.description,
        image: productFormData.image || editingProduct.image || '',
        secondaryImage: productFormData.secondaryImage || productFormData.image || '',
        badge: productFormData.badge,
        availableSizes: productFormData.availableSizes,
        colors: productFormData.colors,
        inStock: productFormData.inStock,
        featured: productFormData.featured,
      };
      updateProduct(updated);
      await saveGarmentToSupabase(updated);
      showNotification(`Garment "${updated.name}" updated with sizes: ${updated.availableSizes.join(', ')}.`);
    } else {
      const created: Product = {
        id: productFormData.id || `ah-${Date.now().toString().slice(-4)}`,
        sku: productFormData.sku,
        name: productFormData.name.trim(),
        category: productFormData.category,
        categoryLabel: labelMap[productFormData.category] || 'Pret Ready-to-Wear',
        price: Number(productFormData.price),
        originalPrice: Number(productFormData.originalPrice) || undefined,
        fabric: productFormData.fabric,
        fit: productFormData.fit,
        care: productFormData.care,
        description: productFormData.description,
        image: productFormData.image || '',
        secondaryImage: productFormData.secondaryImage || '',
        badge: productFormData.badge,
        availableSizes: productFormData.availableSizes,
        colors: productFormData.colors,
        inStock: productFormData.inStock,
        featured: productFormData.featured,
        rating: 5.0,
        reviewCount: 0,
        reviews: [],
      };
      addProduct(created);
      await saveGarmentToSupabase(created);
      showNotification(`New garment "${created.name}" introduced with sizes: ${created.availableSizes.join(', ')}.`);
    }

    setIsProductModalOpen(false);
  };

  // Metrics calculation
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalOrdersCount = orders.length;
  const avgOrderValue = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;
  const activeProductsCount = products.filter((p) => p.inStock).length;
  const supabaseLive = isSupabaseConfigured();

  // Filtered Orders (Search by Order ID, Customer Name, Email, Phone, City, Tracking)
  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      orderStatusFilter === 'all' || order.status === orderStatusFilter;
    const query = orderSearch.toLowerCase().trim();
    const matchesQuery =
      !query ||
      order.orderReference.toLowerCase().includes(query) ||
      order.customerName.toLowerCase().includes(query) ||
      order.customerEmail.toLowerCase().includes(query) ||
      order.customerPhone.toLowerCase().includes(query) ||
      (order.trackingNumber && order.trackingNumber.toLowerCase().includes(query)) ||
      (order.courierName && order.courierName.toLowerCase().includes(query)) ||
      order.city.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  // Filtered Products
  const filteredProducts = products.filter((prod) => {
    const matchesCat =
      productCategoryFilter === 'all' || prod.category === productCategoryFilter;
    const query = productSearch.toLowerCase().trim();
    const matchesQuery =
      !query ||
      prod.name.toLowerCase().includes(query) ||
      (prod.sku && prod.sku.toLowerCase().includes(query)) ||
      prod.fabric.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  // Render Login Form if unauthenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-center items-center px-4 sm:px-6 py-12 font-clean">
        <div className="w-full max-w-md bg-white border border-[#E7E3D8] rounded-2xl shadow-2xl p-8 text-left space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-[#131416] text-[#F9F8F5] flex items-center justify-center font-editorial font-bold text-xl mx-auto rounded-xl">
              AH
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416] font-normal">
              Atelier Management Portal
            </h2>
            <p className="text-xs text-[#131416]/60">
              Restricted management console for <em className="italic font-medium">A.H Care</em> operations & orders.
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                Staff Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-[#131416]/40" />
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl pl-9.5 pr-3.5 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                Security Passcode
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-[#131416]/40" />
                <input
                  type={showAuthPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter passcode"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl pl-9.5 pr-10 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                />
                <button
                  type="button"
                  onClick={() => setShowAuthPassword(!showAuthPassword)}
                  className="absolute right-3 top-2.5 text-[#131416]/40 hover:text-[#131416] p-0.5 cursor-pointer transition-colors"
                  title={showAuthPassword ? 'Hide passcode' : 'Show passcode'}
                  aria-label={showAuthPassword ? 'Hide passcode' : 'Show passcode'}
                >
                  {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-3.5 text-xs uppercase tracking-widest font-semibold font-clean transition-colors shadow-sm cursor-pointer rounded-xl"
            >
              Sign In to Management
            </button>
          </form>

          <div className="pt-2 border-t border-[#E7E3D8] text-center">
            <button
              type="button"
              onClick={() => navigateToShop()}
              className="text-xs text-[#131416]/60 hover:text-[#131416] inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to <em className="italic">A.H Care</em> Store</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#131416] font-clean flex flex-col">
      {/* Top Admin Navigation Header */}
      <header className="bg-[#131416] text-[#F9F8F5] border-b border-black sticky top-0 z-30 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#B8935C] text-[#131416] flex items-center justify-center font-editorial font-bold text-base">
              AH
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-lg sm:text-xl font-medium tracking-tight text-white italic">
                  A.H Care
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[#B8935C] bg-white/10 px-2 py-0.5 font-semibold">
                  Store Admin Portal
                </span>
              </div>
              <div className="text-[10px] text-[#F9F8F5]/60 flex items-center gap-1.5 mt-0.5">
                <Database className="w-2.5 h-2.5 text-[#B8935C]" />
                <span>
                  {supabaseLive
                    ? 'Supabase Database: Online & Live Syncing'
                    : 'Supabase Database: Ready / Local Offline Mode'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Website ON / OFF Toggle Button */}
            <button
              type="button"
              onClick={() => toggleStoreOnline()}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all border ${
                isStoreOnline
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-red-500/25 text-red-200 border-red-500/50 hover:bg-red-500/40 ring-2 ring-red-400/30'
              }`}
              title={
                isStoreOnline
                  ? 'Website is currently ONLINE (Shoppers can buy). Click to turn OFF (Maintenance mode).'
                  : 'Website is currently OFFLINE (Maintenance active). Click to turn ON (Go live).'
              }
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isStoreOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
                }`}
              />
              <span className="hidden sm:inline">Website:</span>
              <strong className="tracking-wide">{isStoreOnline ? 'ONLINE (Live)' : 'OFFLINE (Closed)'}</strong>
            </button>

            <button
              onClick={() => navigateToShop()}
              className="border border-white/20 hover:border-white text-xs px-3.5 py-1.5 transition-colors flex items-center gap-1.5 cursor-pointer text-white/90 rounded-xl"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Public Store</span>
            </button>

            <button
              onClick={handleLogout}
              className="bg-white/10 hover:bg-white/20 text-xs px-3.5 py-1.5 transition-colors cursor-pointer text-white/90 rounded-xl"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Admin Tab Selector */}
      <div className="bg-white border-b border-[#E7E3D8] px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-6 text-xs uppercase tracking-wider font-semibold">
          <button
            onClick={() => setAdminTab('overview')}
            className={`py-3.5 px-3 border-b-2 transition-colors cursor-pointer ${
              adminTab === 'overview'
                ? 'border-[#131416] text-[#131416]'
                : 'border-transparent text-[#131416]/50 hover:text-[#131416]'
            }`}
          >
            Dashboard Overview
          </button>
          <button
            onClick={() => setAdminTab('products')}
            className={`py-3.5 px-3 border-b-2 transition-colors cursor-pointer ${
              adminTab === 'products'
                ? 'border-[#131416] text-[#131416]'
                : 'border-transparent text-[#131416]/50 hover:text-[#131416]'
            }`}
          >
            Garments Management ({products.length})
          </button>
          <button
            onClick={() => setAdminTab('hero')}
            className={`py-3.5 px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              adminTab === 'hero'
                ? 'border-[#131416] text-[#131416]'
                : 'border-transparent text-[#131416]/50 hover:text-[#131416]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#B8935C]" />
            <span>Hero & Category Pictures</span>
          </button>
          <button
            onClick={() => setAdminTab('orders')}
            className={`py-3.5 px-3 border-b-2 transition-colors cursor-pointer ${
              adminTab === 'orders'
                ? 'border-[#131416] text-[#131416]'
                : 'border-transparent text-[#131416]/50 hover:text-[#131416]'
            }`}
          >
            Orders & Dispatches ({orders.length})
          </button>
          <button
            onClick={() => setAdminTab('delivery')}
            className={`py-3.5 px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              adminTab === 'delivery'
                ? 'border-[#131416] text-[#131416]'
                : 'border-transparent text-[#131416]/50 hover:text-[#131416]'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-[#B8935C]" />
            <span>Delivery & Free Shipping</span>
          </button>
        </div>
      </div>

      {/* Main Admin Content Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-8 flex-1">
        {/* =========================================================================
            TAB 1: DASHBOARD OVERVIEW
        ========================================================================= */}
        {adminTab === 'overview' && (
          <div className="space-y-8 animate-fadeIn">
            {/* KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-[#131416]/60 text-xs uppercase tracking-wider">
                  <span>Gross Revenue</span>
                  <DollarSign className="w-4 h-4 text-[#B8935C]" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-clean text-[#131416] tabular-nums mt-2">
                  {formatPrice(totalRevenue)}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium mt-1">
                  From {totalOrdersCount} processed orders
                </div>
              </div>

              <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-[#131416]/60 text-xs uppercase tracking-wider">
                  <span>Total Orders</span>
                  <ShoppingBag className="w-4 h-4 text-[#B8935C]" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-clean text-[#131416] tabular-nums mt-2">
                  {totalOrdersCount}
                </div>
                <div className="text-[11px] text-[#131416]/60 mt-1">
                  Atelier client bookings
                </div>
              </div>

              <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-[#131416]/60 text-xs uppercase tracking-wider">
                  <span>Active Garments</span>
                  <Package className="w-4 h-4 text-[#B8935C]" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-clean text-[#131416] tabular-nums mt-2">
                  {activeProductsCount} / {products.length}
                </div>
                <div className="text-[11px] text-[#131416]/60 mt-1">
                  Garments in ready stock
                </div>
              </div>

              <div className="bg-white border border-[#E7E3D8] rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between text-[#131416]/60 text-xs uppercase tracking-wider">
                  <span>Avg. Order Value</span>
                  <TrendingUp className="w-4 h-4 text-[#B8935C]" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-clean text-[#131416] tabular-nums mt-2">
                  {formatPrice(avgOrderValue)}
                </div>
                <div className="text-[11px] text-[#131416]/60 mt-1">
                  High-intent luxury client basket
                </div>
              </div>
            </div>

            {/* ===================================================================
                WEBSITE STATUS CONTROL: ONLINE / OFFLINE TOGGLE (DASHBOARD)
            =================================================================== */}
            <div
              className={`border-2 rounded-3xl p-6 sm:p-7 shadow-sm transition-all ${
                isStoreOnline
                  ? 'bg-[#FAFDF9] border-emerald-300 ring-1 ring-emerald-500/20'
                  : 'bg-[#FFF8F8] border-red-300 ring-2 ring-red-400/20'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-colors ${
                      isStoreOnline
                        ? 'bg-emerald-600 text-white'
                        : 'bg-red-600 text-white animate-pulse'
                    }`}
                  >
                    <Power className="w-7 h-7" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#B8935C] font-semibold font-clean">
                        Website Master Power Switch
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 uppercase tracking-wider ${
                          isStoreOnline
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-red-100 text-red-800 border border-red-300'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isStoreOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
                          }`}
                        />
                        {isStoreOnline ? 'Website is ONLINE' : 'Website is OFFLINE'}
                      </span>
                    </div>

                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#131416]">
                      Storefront Availability:{' '}
                      <strong className={isStoreOnline ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                        {isStoreOnline ? 'ONLINE (Open to Shoppers)' : 'OFFLINE (Closed / Maintenance Mode)'}
                      </strong>
                    </h3>

                    <p className="font-clean text-xs sm:text-sm text-[#131416]/75 max-w-2xl leading-relaxed">
                      {isStoreOnline
                        ? 'Your boutique is currently LIVE. Customers across Pakistan can browse catalog collections, view luxury outfits, add items to cart, and place orders.'
                        : 'Your boutique is currently OFFLINE (Closed). All public visitors are redirected to the Maintenance Mode page displaying your custom notice. New customer orders are paused.'}
                    </p>
                  </div>
                </div>

                {/* Main Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleStoreOnline()}
                    className={`px-6 py-3.5 rounded-2xl text-xs uppercase tracking-widest font-bold font-clean transition-all cursor-pointer shadow-md flex items-center justify-center gap-2.5 ${
                      isStoreOnline
                        ? 'bg-red-600 hover:bg-red-700 text-white ring-2 ring-red-400/40 hover:scale-[1.02]'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white ring-2 ring-emerald-400/40 hover:scale-[1.02]'
                    }`}
                  >
                    <Power className="w-4 h-4" />
                    <span>
                      {isStoreOnline ? 'Turn Website OFF (Go Offline)' : 'Turn Website ON (Go Live)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateToShop()}
                    className="bg-white border border-[#E7E3D8] hover:border-[#131416] text-[#131416] px-5 py-3.5 rounded-2xl text-xs uppercase tracking-wider font-semibold font-clean transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Preview Store</span>
                  </button>
                </div>
              </div>

              {/* Maintenance Notice Configuration */}
              <div className="mt-5 pt-4 border-t border-[#E7E3D8]/80 text-xs text-[#131416]/70">
                <details className="cursor-pointer group">
                  <summary className="font-medium text-[#131416] hover:text-[#B8935C] inline-flex items-center gap-2 list-none select-none">
                    <span className="text-[11px] uppercase tracking-wider font-bold">
                      Customize Offline / Maintenance Notice Message
                    </span>
                    <span className="text-xs group-open:rotate-180 transition-transform">▼</span>
                  </summary>

                  <div className="mt-4 p-4 bg-white border border-[#E7E3D8] rounded-2xl space-y-3 cursor-default">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#131416]/70 mb-1">
                          Notice Headline
                        </label>
                        <input
                          type="text"
                          value={maintenanceForm.headline}
                          onChange={(e) =>
                            setMaintenanceForm({ ...maintenanceForm, headline: e.target.value })
                          }
                          className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#131416]/70 mb-1">
                          Estimated Reopening
                        </label>
                        <input
                          type="text"
                          value={maintenanceForm.estimatedReopen}
                          onChange={(e) =>
                            setMaintenanceForm({
                              ...maintenanceForm,
                              estimatedReopen: e.target.value,
                            })
                          }
                          placeholder="e.g. Reopening at 6:00 PM PKT"
                          className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#131416]/70 mb-1">
                        Notice Message
                      </label>
                      <textarea
                        rows={2}
                        value={maintenanceForm.message}
                        onChange={(e) =>
                          setMaintenanceForm({ ...maintenanceForm, message: e.target.value })
                        }
                        className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                      />
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => updateStoreMaintenanceNotice(maintenanceForm)}
                        className="bg-[#131416] hover:bg-[#B8935C] text-white px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-2xs"
                      >
                        Save Notice
                      </button>
                    </div>
                  </div>
                </details>
              </div>
            </div>

            {/* Quick Actions & Recent Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Recent Orders Overview (8 cols) */}
              <div className="lg:col-span-8 bg-white border border-[#E7E3D8] rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-3">
                  <div>
                    <h3 className="font-editorial text-xl font-normal text-[#131416]">
                      Recent Atelier Orders
                    </h3>
                    <p className="text-xs text-[#131416]/60">
                      Orders placed via checkout with live status tracking.
                    </p>
                  </div>
                  <button
                    onClick={() => setAdminTab('orders')}
                    className="text-xs text-[#B8935C] hover:underline uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    View All Orders →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="py-12 text-center text-[#131416]/50 text-xs space-y-2">
                    <ShoppingBag className="w-8 h-8 mx-auto opacity-30" />
                    <p>No orders placed yet. Test the checkout on the storefront to record one!</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E7E3D8] overflow-x-auto">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.orderReference}
                        className="py-3.5 flex items-center justify-between gap-4 text-xs hover:bg-[#FAF8F5] px-2 transition-colors rounded-lg"
                      >
                        <div className="space-y-0.5">
                          <div className="font-mono font-bold text-[#131416]">
                            {order.orderReference}
                          </div>
                          <div className="text-[#131416]/70">
                            {order.customerName} · {order.city}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-semibold tabular-nums text-[#131416]">
                            {formatPrice(order.totalAmount)}
                          </div>
                          <span
                            className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold mt-0.5 rounded-md ${
                              order.status === 'delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.status === 'dispatched'
                                ? 'bg-blue-100 text-blue-800'
                                : order.status === 'tailoring'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-neutral-100 text-neutral-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Atelier Actions & System Diagnostics (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 space-y-4 shadow-xs">
                  <h3 className="font-editorial text-xl font-normal text-[#131416]">
                    Atelier Actions
                  </h3>
                  <div className="space-y-2.5">
                    <button
                      onClick={handleOpenAddProduct}
                      className="w-full bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] py-3 text-xs uppercase tracking-widest font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs rounded-xl"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Garment</span>
                    </button>
                    <button
                      onClick={() => setAdminTab('hero')}
                      className="w-full bg-[#FAF8F5] hover:bg-[#B8935C] hover:text-white border border-[#B8935C]/60 text-[#131416] py-3 text-xs uppercase tracking-widest font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer rounded-xl shadow-2xs"
                    >
                      <ImageIcon className="w-4 h-4 text-[#B8935C] group-hover:text-white" />
                      <span>Change Hero Picture 🖼️</span>
                    </button>
                    <button
                      onClick={() => setAdminTab('orders')}
                      className="w-full border border-[#131416] hover:bg-[#F9F8F5] text-[#131416] py-3 text-xs uppercase tracking-widest font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer rounded-xl"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Process Dispatches ({orders.length})</span>
                    </button>
                    <button
                      onClick={() => setAdminTab('delivery')}
                      className="w-full bg-[#FAF8F5] hover:bg-[#F5F2EB] border border-[#E7E3D8] text-[#131416] py-3 text-xs uppercase tracking-widest font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer rounded-xl"
                    >
                      <Shield className="w-4 h-4 text-[#B8935C]" />
                      <span>Free Delivery Settings ({formatPrice(deliverySettings.freeDeliveryThreshold)})</span>
                    </button>
                  </div>
                </div>

                <div className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-5 text-xs space-y-2">
                  <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold">
                    System Architecture
                  </div>
                  <div className="text-[#131416]/80 text-[11px] leading-relaxed">
                    A.H Care connects seamlessly to Supabase PostgreSQL with configured RLS tables for products, orders, customers, and client reviews.
                  </div>
                  <div className="pt-2 text-[10px] text-[#131416]/50">
                    Keyboard Shortcut: <kbd className="px-1 py-0.5 bg-white border border-[#E7E3D8] rounded font-mono">Ctrl+Shift+A</kbd> to toggle admin view.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: PRODUCT MANAGEMENT
        ========================================================================= */}
        {adminTab === 'products' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white border border-[#E7E3D8] rounded-2xl p-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                {/* Search */}
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#131416]/40" />
                  <input
                    type="text"
                    placeholder="Search by name, SKU, or textile..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl pl-9 pr-3.5 py-2 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>

                {/* Category Filter */}
                <select
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-xs text-[#131416] focus:outline-none cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  <option value="pret">Pret Ready-to-Wear</option>
                  <option value="formals">Evening & Formals</option>
                  <option value="coords">Luxury Co-Ords</option>
                  <option value="outerwear">Cashmere & Capes</option>
                </select>
              </div>

              <button
                onClick={handleOpenAddProduct}
                className="bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] hover:text-[#131416] px-5 py-2.5 text-xs uppercase tracking-widest font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-xs rounded-xl"
              >
                <Plus className="w-4 h-4" />
                <span>Add Garment</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl overflow-x-auto shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] border-b border-[#E7E3D8] uppercase tracking-wider text-[#131416]/60 font-semibold text-[10px]">
                  <tr>
                    <th className="p-3.5">Garment</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5">Sizes</th>
                    <th className="p-3.5">Stock Status</th>
                    <th className="p-3.5">Rating</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E3D8]">
                  {filteredProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-12 bg-[#FAF8F5] border border-[#E7E3D8] shrink-0 rounded-md overflow-hidden flex flex-col items-center justify-center text-[#B8935C] font-editorial font-bold text-xs">
                            {prod.image ? (
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <span>AH</span>
                            )}
                          </div>
                          <div>
                            <div className="font-editorial text-sm font-medium text-[#131416]">
                              {prod.name}
                            </div>
                            <div className="text-[10px] text-[#131416]/50 font-mono">
                              SKU: {prod.sku || prod.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 text-[#131416]/80">
                        {prod.categoryLabel}
                      </td>

                      <td className="p-3.5 font-semibold text-[#131416] tabular-nums">
                        {formatPrice(prod.price)}
                        {prod.originalPrice && (
                          <span className="text-[10px] text-[#131416]/40 line-through ml-1.5">
                            {formatPrice(prod.originalPrice)}
                          </span>
                        )}
                      </td>

                      <td className="p-3.5">
                        <div className="flex gap-1 flex-wrap">
                          {prod.availableSizes.map((s) => (
                            <span
                              key={s}
                              className="px-1.5 py-0.5 bg-[#F9F8F5] border border-[#E7E3D8] text-[10px] font-mono"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <button
                          onClick={() => toggleProductStock(prod.id)}
                          className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider cursor-pointer border transition-colors ${
                            prod.inStock
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100'
                          }`}
                        >
                          {prod.inStock ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>

                      <td className="p-3.5 tabular-nums text-[#131416]">
                        ★ {prod.rating} ({prod.reviewCount})
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEditProduct(prod)}
                            className="p-1.5 text-[#131416]/60 hover:text-[#131416] hover:bg-[#E7E3D8] transition-colors cursor-pointer"
                            title="Edit Garment"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Remove "${prod.name}" from catalog?`)) {
                                deleteProduct(prod.id);
                              }
                            }}
                            className="p-1.5 text-red-600/70 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Delete Garment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB: HERO SECTION PICTURE CUSTOMIZATION
        ========================================================================= */}
        {adminTab === 'hero' && (
          <div className="space-y-8 animate-fadeIn text-left">
            {/* Header & Description */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#B8935C] font-semibold font-clean">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Homepage Visual Editor</span>
                  <span className="w-1 h-1 rounded-full bg-[#B8935C]" />
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">Active Live Hero Photo</span>
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416] font-normal tracking-tight">
                  Hero Section Picture Management
                </h2>
                <p className="font-clean text-xs sm:text-sm text-[#131416]/70 max-w-xl leading-relaxed">
                  Customize the editorial photography displayed in your website's main Hero banner. Upload a high-resolution photo, paste an image URL, or choose from our curated atelier presets.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={resetHeroImage}
                  className="border border-[#E7E3D8] hover:border-[#131416] text-[#131416] px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-clean transition-colors cursor-pointer flex items-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateToShop()}
                  className="bg-[#131416] hover:bg-[#B8935C] text-white px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-clean transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View Public Hero</span>
                </button>
              </div>
            </div>

            {/* Split Screen: Live Preview vs Image Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Live Hero Card Preview (5 Cols) */}
              <div className="lg:col-span-5 bg-white border border-[#E7E3D8] rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#E7E3D8]">
                  <span className="text-xs uppercase tracking-wider text-[#131416] font-bold">
                    Live Hero Picture Preview
                  </span>
                  <span className="text-[10px] bg-[#FAF8F5] border border-[#E7E3D8] text-[#B8935C] px-2 py-0.5 rounded font-mono">
                    3:4 Portrait Ratio
                  </span>
                </div>

                <div className="relative aspect-[3/4] bg-[#ECE8DF] border border-[#E7E3D8] rounded-2xl overflow-hidden shadow-md group">
                  <img
                    src={heroImage}
                    alt="Current Live Hero Photo"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-102"
                  />

                  {/* Crown Tag Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#131416]/90 backdrop-blur-xs text-white text-[11px] font-medium px-3 py-1.5 rounded-xl border border-[#B8935C]/30 shadow-md">
                    <span className="text-[#B8935C]">👑</span>
                    <span className="font-editorial text-xs italic">Ah care</span>
                  </div>

                  {/* Floating Price Tag */}
                  <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-[#E7E3D8] text-xs flex items-center justify-between shadow-md">
                    <div>
                      <div className="text-[9px] uppercase tracking-wider text-[#B8935C] font-semibold">
                        Worn by Model
                      </div>
                      <div className="font-editorial text-sm font-medium text-[#131416]">
                        Pure Lawn Cotton Edit
                      </div>
                    </div>
                    <span className="text-[10px] bg-neutral-100 text-[#131416]/80 px-2 py-0.5 rounded font-mono font-semibold">
                      Sizes L · XL
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl text-[11px] text-[#131416]/70 leading-relaxed">
                  💡 <strong>Live Homepage Sync:</strong> Changes made here reflect immediately on the front-page Hero section for all shoppers.
                </div>
              </div>

              {/* Right Column: Controls & Presets (7 Cols) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* File Upload Box */}
                <div className="bg-white border border-[#E7E3D8] rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-lg sm:text-xl text-[#131416] font-medium">
                      Upload New Hero Picture
                    </h3>
                    {heroUploadLoading ? (
                      <span className="text-xs text-[#B8935C] flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading...</span>
                      </span>
                    ) : heroUploadSuccess ? (
                      <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>{heroUploadSuccess}</span>
                      </span>
                    ) : null}
                  </div>

                  {heroUploadError && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                        <span>{heroUploadError}</span>
                      </div>
                      <button onClick={() => setHeroUploadError(null)} className="text-red-500 hover:text-red-800">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Hidden File Input */}
                  <input
                    type="file"
                    ref={heroFileInputRef}
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleProcessHeroFile(file);
                      if (e.target) e.target.value = '';
                    }}
                    className="hidden"
                  />

                  {/* Drag and Drop Box */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsHeroDragOver(true);
                    }}
                    onDragLeave={() => setIsHeroDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsHeroDragOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleProcessHeroFile(file);
                    }}
                    onClick={() => heroFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer ${
                      isHeroDragOver
                        ? 'border-[#B8935C] bg-[#FAF8F5]'
                        : 'border-[#E7E3D8] hover:border-[#131416] bg-[#FAF8F5]'
                    }`}
                  >
                    <div className="max-w-sm mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7E3D8] text-[#B8935C] flex items-center justify-center mx-auto shadow-2xs">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-editorial text-base sm:text-lg text-[#131416] font-medium">
                          Drag & Drop Hero Picture Here
                        </h4>
                        <p className="text-xs text-[#131416]/60">
                          or click to browse from your device
                        </p>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            heroFileInputRef.current?.click();
                          }}
                          className="bg-[#131416] hover:bg-[#B8935C] text-white px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors shadow-xs inline-flex items-center gap-2"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Choose Hero Image</span>
                        </button>
                      </div>
                      <div className="text-[10px] text-[#131416]/50 uppercase tracking-wider font-semibold pt-2 border-t border-[#E7E3D8]">
                        Supports: JPG, JPEG, PNG, WebP · Max Size: 10MB
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct Image URL Input */}
                <div className="bg-white border border-[#E7E3D8] rounded-3xl p-6 shadow-xs space-y-3">
                  <h3 className="font-editorial text-base text-[#131416] font-medium">
                    Or Enter Image URL Directly
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://example.com/hero-photo.jpg"
                      value={heroUrlInput}
                      onChange={(e) => setHeroUrlInput(e.target.value)}
                      className="flex-1 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (heroUrlInput.trim()) {
                          updateHeroImage(heroUrlInput.trim());
                          setHeroUrlInput('');
                        }
                      }}
                      disabled={!heroUrlInput.trim()}
                      className="bg-[#131416] hover:bg-[#B8935C] disabled:opacity-40 text-white px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Apply URL
                    </button>
                  </div>
                </div>

                {/* Curated Atelier Presets */}
                <div className="bg-white border border-[#E7E3D8] rounded-3xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-editorial text-base text-[#131416] font-medium">
                        Atelier Preset Editorial Photos
                      </h3>
                      <p className="text-xs text-[#131416]/60">
                        Choose from signature high-resolution editorial photos.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {HERO_PRESETS.map((preset) => {
                      const isCurrent = heroImage === preset.url;
                      return (
                        <div
                          key={preset.name}
                          onClick={() => updateHeroImage(preset.url)}
                          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                            isCurrent
                              ? 'border-[#B8935C] bg-[#FAF8F5] ring-2 ring-[#B8935C]/30'
                              : 'border-[#E7E3D8] hover:border-[#131416] bg-white'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.name}
                            className="w-12 h-16 object-cover object-top rounded-xl border border-[#E7E3D8] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-editorial text-sm font-medium text-[#131416] truncate">
                              {preset.name}
                            </div>
                            <p className="text-[11px] text-[#131416]/60 line-clamp-1 mt-0.5 font-clean">
                              {preset.description}
                            </p>
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#B8935C] font-semibold mt-1">
                                <Check className="w-3 h-3" />
                                <span>Active Live</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>

            {/* ===================================================================
                SECTION 2: PICTURES BELOW HERO SECTION (Category Silhouettes)
            =================================================================== */}
            <div className="pt-8 border-t border-[#E7E3D8] space-y-6">
              {/* Category Pictures Header */}
              <div className="bg-white border border-[#E7E3D8] rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#B8935C] font-semibold font-clean">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Homepage Silhouettes Editor</span>
                    <span className="w-1 h-1 rounded-full bg-[#B8935C]" />
                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">Directly Below Hero Banner</span>
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl text-[#131416] font-normal tracking-tight">
                    Pictures Below Hero Section ("Collections by Silhouette")
                  </h2>
                  <p className="font-clean text-xs sm:text-sm text-[#131416]/70 max-w-2xl leading-relaxed">
                    Change the 4 collection pictures that appear directly underneath your main Hero banner on the homepage: <strong>Pret Ready-to-Wear</strong>, <strong>Luxury Co-Ord Sets</strong>, <strong>Tailored Outerwear</strong>, and <strong>Luxury Formals</strong>.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={resetCategoryImages}
                    className="border border-[#E7E3D8] hover:border-[#131416] text-[#131416] px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-clean transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset All 4 Pictures</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToShop()}
                    className="bg-[#131416] hover:bg-[#B8935C] text-white px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider font-clean transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Public Store</span>
                  </button>
                </div>
              </div>

              {/* Hidden file input for category picture uploads */}
              <input
                type="file"
                ref={categoryFileInputRef}
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleProcessCategoryFile(activeCategoryUploadId, e.target.files[0]);
                  }
                }}
                className="hidden"
              />

              {/* 4 Category Pictures Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CATEGORY_ITEMS.map((cat) => {
                  const currentImg = categoryImages[cat.id] || cat.defaultUrl;
                  const isLoading = categoryUploadLoading[cat.id];
                  const successMsg = categoryUploadSuccess[cat.id];
                  const errorMsg = categoryUploadError[cat.id];
                  const isDragging = categoryDragOverId === cat.id;

                  return (
                    <div
                      key={cat.id}
                      className="bg-white border border-[#E7E3D8] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-4"
                    >
                      {/* Category Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-[#E7E3D8]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold">
                              {cat.tag}
                            </span>
                            <span className="text-[10px] bg-[#FAF8F5] border border-[#E7E3D8] px-2 py-0.5 rounded font-mono text-[#131416]/60">
                              Below Hero #{cat.id === 'pret' ? '1' : cat.id === 'coords' ? '2' : cat.id === 'outerwear' ? '3' : '4'}
                            </span>
                          </div>
                          <h3 className="font-editorial text-lg sm:text-xl text-[#131416] font-medium mt-0.5">
                            {cat.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => updateCategoryImage(cat.id, cat.defaultUrl)}
                          className="text-[11px] text-[#131416]/50 hover:text-[#131416] inline-flex items-center gap-1 cursor-pointer transition-colors"
                          title="Reset to default collection photo"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      </div>

                      {/* Status / Alert Messages */}
                      {errorMsg && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorMsg}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCategoryUploadError((prev) => ({ ...prev, [cat.id]: null }))
                            }
                            className="text-red-500 hover:text-red-800"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {successMsg && (
                        <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                          <Check className="w-4 h-4 shrink-0 text-emerald-600" />
                          <span>{successMsg}</span>
                        </div>
                      )}

                      {/* Main Preview & Drop Area */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        {/* 3:4 Responsive Image Preview (5 Cols) */}
                        <div className="sm:col-span-5">
                          <div className="relative aspect-[3/4] bg-[#ECE8DF] border border-[#E7E3D8] rounded-2xl overflow-hidden shadow-xs group">
                            <img
                              src={currentImg}
                              alt={cat.title}
                              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute top-2 left-2 bg-[#131416]/90 backdrop-blur-xs text-white text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-mono">
                              Live
                            </div>
                            {isLoading && (
                              <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs gap-1.5 p-2 text-center">
                                <Loader2 className="w-5 h-5 animate-spin text-[#B8935C]" />
                                <span>Updating picture...</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Controls (7 Cols): Drag & Drop, File Upload, URL */}
                        <div className="sm:col-span-7 space-y-3 text-left">
                          {/* Drag & Drop Zone */}
                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setCategoryDragOverId(cat.id);
                            }}
                            onDragLeave={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setCategoryDragOverId(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setCategoryDragOverId(null);
                              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                handleProcessCategoryFile(cat.id, e.dataTransfer.files[0]);
                              }
                            }}
                            onClick={() => {
                              setActiveCategoryUploadId(cat.id);
                              categoryFileInputRef.current?.click();
                            }}
                            className={`border-2 border-dashed rounded-2xl p-4 text-center transition-all cursor-pointer ${
                              isDragging
                                ? 'border-[#B8935C] bg-[#B8935C]/10'
                                : 'border-[#E7E3D8] hover:border-[#131416] bg-[#FAF8F5]'
                            }`}
                          >
                            <UploadCloud className="w-5 h-5 mx-auto text-[#B8935C] mb-1" />
                            <p className="text-xs font-semibold text-[#131416]">
                              Drag & Drop Photo Here
                            </p>
                            <p className="text-[10px] text-[#131416]/60 mt-0.5">
                              JPG, JPEG, PNG, WebP (Max 10MB)
                            </p>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveCategoryUploadId(cat.id);
                                categoryFileInputRef.current?.click();
                              }}
                              className="mt-2 bg-[#131416] hover:bg-[#B8935C] text-white px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                            >
                              <ImageIcon className="w-3 h-3" />
                              <span>Choose Image</span>
                            </button>
                          </div>

                          {/* URL Direct Input */}
                          <div className="space-y-1">
                            <label className="block text-[10px] uppercase tracking-wider text-[#131416]/70 font-semibold">
                              Or Paste Image URL:
                            </label>
                            <div className="flex gap-1.5">
                              <input
                                type="url"
                                placeholder="https://example.com/photo.jpg"
                                value={categoryUrlInputs[cat.id] || ''}
                                onChange={(e) =>
                                  setCategoryUrlInputs((prev) => ({
                                    ...prev,
                                    [cat.id]: e.target.value,
                                  }))
                                }
                                className="flex-1 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-2.5 py-1.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const url = categoryUrlInputs[cat.id]?.trim();
                                  if (url) {
                                    updateCategoryImage(cat.id, url);
                                    setCategoryUrlInputs((prev) => ({ ...prev, [cat.id]: '' }));
                                    setCategoryUploadSuccess((prev) => ({
                                      ...prev,
                                      [cat.id]: 'Category picture updated live on homepage!',
                                    }));
                                  }
                                }}
                                disabled={!categoryUrlInputs[cat.id]?.trim()}
                                className="bg-[#131416] hover:bg-[#B8935C] disabled:opacity-40 text-white px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer transition-colors"
                              >
                                Apply
                              </button>
                            </div>
                          </div>

                          {/* Preset Recommendations */}
                          {cat.presets && cat.presets.length > 0 && (
                            <div className="pt-2">
                              <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold block mb-1.5">
                                Curated Presets:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {cat.presets.map((p) => (
                                  <button
                                    key={p.name}
                                    type="button"
                                    onClick={() => updateCategoryImage(cat.id, p.url)}
                                    className={`px-2 py-1 rounded-lg text-[10px] font-medium border cursor-pointer transition-colors ${
                                      currentImg === p.url
                                        ? 'bg-[#131416] text-white border-[#131416]'
                                        : 'bg-white border-[#E7E3D8] text-[#131416]/80 hover:bg-[#FAF8F5]'
                                    }`}
                                  >
                                    {p.name}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: ORDER MANAGEMENT
        ========================================================================= */}
        {adminTab === 'orders' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Filter & Search Bar */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  {/* Instant Search Bar */}
                  <div className="relative flex-1 min-w-[240px] max-w-md">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#131416]/40" />
                    <input
                      type="text"
                      placeholder="Search by Order Ref (e.g. AH-), customer name, phone, city, or tracking..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl pl-9.5 pr-8 py-2.5 text-xs text-[#131416] focus:outline-none focus:border-[#131416] transition-colors"
                    />
                    {orderSearch && (
                      <button
                        type="button"
                        onClick={() => setOrderSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#131416]/40 hover:text-[#131416] p-1 cursor-pointer"
                        title="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Status Dropdown Filter */}
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl px-3.5 py-2.5 text-xs text-[#131416] focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Order Statuses ({orders.length})</option>
                    <option value="received">Pending / Received ({orders.filter((o) => o.status === 'received').length})</option>
                    <option value="tailoring">In Tailoring ({orders.filter((o) => o.status === 'tailoring').length})</option>
                    <option value="dispatched">Shipped / Dispatched ({orders.filter((o) => o.status === 'dispatched').length})</option>
                    <option value="delivered">Delivered ({orders.filter((o) => o.status === 'delivered').length})</option>
                    <option value="cancelled">Cancelled ({orders.filter((o) => o.status === 'cancelled').length})</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={loadOrders}
                    className="border border-[#E7E3D8] hover:border-[#131416] px-4 py-2.5 text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer rounded-xl flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Status Filter Quick Chips & Result Counter */}
              <div className="pt-2 border-t border-[#E7E3D8]/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold mr-1">
                    Quick Filter:
                  </span>
                  {[
                    { id: 'all', label: 'All', count: orders.length },
                    { id: 'received', label: 'Pending', count: orders.filter((o) => o.status === 'received').length },
                    { id: 'tailoring', label: 'Tailoring', count: orders.filter((o) => o.status === 'tailoring').length },
                    { id: 'dispatched', label: 'Shipped', count: orders.filter((o) => o.status === 'dispatched').length },
                    { id: 'delivered', label: 'Delivered', count: orders.filter((o) => o.status === 'delivered').length },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setOrderStatusFilter(chip.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] transition-colors cursor-pointer ${
                        orderStatusFilter === chip.id
                          ? 'bg-[#131416] text-white font-medium'
                          : 'bg-[#FAF8F5] text-[#131416]/70 hover:bg-[#F2EFE8]'
                      }`}
                    >
                      {chip.label} ({chip.count})
                    </button>
                  ))}
                </div>

                <div className="text-[11px] text-[#131416]/60">
                  Showing <strong className="text-[#131416]">{filteredOrders.length}</strong> of {orders.length} orders
                  {orderSearch && <span> matching "{orderSearch}"</span>}
                </div>
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white border border-[#E7E3D8] rounded-2xl overflow-x-auto shadow-xs">
              {filteredOrders.length === 0 ? (
                <div className="py-16 text-center text-[#131416]/50 text-xs space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto opacity-30" />
                  <p className="text-sm font-editorial text-[#131416]">No matching customer orders found.</p>
                  {orderSearch && (
                    <button
                      onClick={() => setOrderSearch('')}
                      className="text-xs text-[#B8935C] hover:underline cursor-pointer"
                    >
                      Clear search "{orderSearch}"
                    </button>
                  )}
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] border-b border-[#E7E3D8] uppercase tracking-wider text-[#131416]/60 font-semibold text-[10px]">
                    <tr>
                      <th className="p-3.5">Order Ref</th>
                      <th className="p-3.5">Customer & Contact</th>
                      <th className="p-3.5">Destination</th>
                      <th className="p-3.5">Payment</th>
                      <th className="p-3.5">Amount</th>
                      <th className="p-3.5">Status & Logistics</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E3D8]">
                    {filteredOrders.map((order) => (
                      <tr key={order.orderReference} className="hover:bg-[#FAF8F5] transition-colors">
                        <td className="p-3.5">
                          <div className="font-mono font-bold text-[#131416]">
                            {order.orderReference}
                          </div>
                          <div className="text-[10px] text-[#131416]/40 mt-0.5">
                            {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent'}
                          </div>
                        </td>

                        <td className="p-3.5">
                          <div className="font-semibold text-[#131416]">{order.customerName}</div>
                          <div className="text-[11px] text-[#131416]/60">{order.customerEmail}</div>
                          <div className="text-[11px] text-[#131416]/60 font-mono">{order.customerPhone}</div>
                        </td>

                        <td className="p-3.5 text-[#131416]/80">
                          <div className="font-medium text-[#131416]">{order.city}</div>
                          <div className="text-[11px] text-[#131416]/50 truncate max-w-[200px]" title={order.deliveryAddress}>
                            {order.deliveryAddress}
                          </div>
                        </td>

                        <td className="p-3.5 uppercase font-medium text-[11px]">
                          {order.paymentMethod === 'cod' ? (
                            <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">Cash on Delivery</span>
                          ) : (
                            <span className="text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md">Online Card</span>
                          )}
                        </td>

                        <td className="p-3.5 font-bold text-sm text-[#131416] tabular-nums">
                          {formatPrice(order.totalAmount)}
                          {order.shippingFee === 0 && (
                            <div className="text-[10px] text-emerald-700 font-normal">
                              ✓ Free Delivery
                            </div>
                          )}
                        </td>

                        <td className="p-3.5">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleUpdateOrderStatus(
                                    order.orderReference,
                                    e.target.value as OrderStatus
                                  )
                                }
                                className={`text-[10px] uppercase tracking-wider font-semibold rounded-lg px-2.5 py-1 border cursor-pointer focus:outline-none transition-colors ${
                                  order.status === 'delivered'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                    : order.status === 'dispatched'
                                    ? 'bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100'
                                    : order.status === 'tailoring'
                                    ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                                    : order.status === 'cancelled'
                                    ? 'bg-red-50 text-red-800 border-red-300 hover:bg-red-100'
                                    : 'bg-neutral-50 text-neutral-800 border-neutral-300 hover:bg-neutral-100'
                                }`}
                                title="Change status instantly"
                              >
                                <option value="received">● Pending</option>
                                <option value="tailoring">● Tailoring</option>
                                <option value="dispatched">● Shipped</option>
                                <option value="delivered">✓ Delivered</option>
                                <option value="cancelled">✕ Cancelled</option>
                              </select>
                            </div>

                            {order.trackingNumber && (
                              <div className="text-[10px] text-[#131416]/70 flex items-center gap-1 font-mono">
                                <Truck className="w-3 h-3 text-[#B8935C]" />
                                <span>{order.courierName || 'Courier'}: {order.trackingNumber}</span>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                          {/* Dedicated Order Status Update Button */}
                          <button
                            onClick={() => {
                              setOrderForStatusModal(order);
                              setIsStatusModalOpen(true);
                            }}
                            className="bg-[#131416] hover:bg-[#B8935C] text-[#F9F8F5] px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 rounded-lg shadow-2xs"
                            title="Update status, courier & tracking number"
                          >
                            <Truck className="w-3 h-3" />
                            <span>Update Status</span>
                          </button>

                          {/* Packing Slip Button */}
                          <button
                            onClick={() => setSelectedOrderForModal(order)}
                            className="border border-[#E7E3D8] hover:border-[#131416] text-[#131416] px-2.5 py-1.5 text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 rounded-lg"
                            title="Print Packing Slip / Manifest"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Slip</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 4: DELIVERY & FREE SHIPPING CONFIGURATION
        ========================================================================= */}
        {adminTab === 'delivery' && (
          <AdminDeliveryManager
            currentSettings={deliverySettings}
            onSaveSettings={updateDeliverySettings}
            ordersCount={orders.length}
          />
        )}
      </main>

      {/* =========================================================================
          MODAL: ADD / EDIT GARMENT
      ========================================================================= */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div
            className="bg-white border border-[#E7E3D8] rounded-3xl w-full max-w-2xl shadow-2xl p-6 sm:p-8 my-8 text-left max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-4 mb-6">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold">
                  Atelier Catalog Management
                </span>
                <h3 className="font-editorial text-2xl text-[#131416]">
                  {editingProduct ? 'Edit Garment Details' : 'Introduce New Garment'}
                </h3>
              </div>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 text-[#131416]/50 hover:text-[#131416] cursor-pointer rounded-full hover:bg-black/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs font-clean">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    Garment Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aura Silk Kurta"
                    value={productFormData.name}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, name: e.target.value })
                    }
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    Category *
                  </label>
                  <select
                    value={productFormData.category}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        category: e.target.value as any,
                      })
                    }
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none cursor-pointer"
                  >
                    <option value="pret">Pret Ready-to-Wear</option>
                    <option value="formals">Evening & Formals</option>
                    <option value="coords">Luxury Co-Ord Sets</option>
                    <option value="outerwear">Cashmere & Capes</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    Product Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={productFormData.price}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    Original Price (Rs.)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={productFormData.originalPrice}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        originalPrice: Number(e.target.value),
                      })
                    }
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    SKU Identifier
                  </label>
                  <input
                    type="text"
                    value={productFormData.sku}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, sku: e.target.value })
                    }
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    Fabric Composition
                  </label>
                  <input
                    type="text"
                    value={productFormData.fabric}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, fabric: e.target.value })
                    }
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                    Silhouette & Fit
                  </label>
                  <input
                    type="text"
                    value={productFormData.fit}
                    onChange={(e) =>
                      setProductFormData({ ...productFormData, fit: e.target.value })
                    }
                    className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none focus:border-[#131416]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#131416]/70 font-semibold mb-1">
                  Garment Description
                </label>
                <textarea
                  rows={3}
                  value={productFormData.description}
                  onChange={(e) =>
                    setProductFormData({
                      ...productFormData,
                      description: e.target.value,
                    })
                  }
                  className="w-full bg-[#F9F8F5] border border-[#E7E3D8] rounded-xl px-3 py-2 text-[#131416] focus:outline-none focus:border-[#131416]"
                />
              </div>

              {/* ===================================================================
                  GARMENT IMAGE UPLOAD SECTION (Below Garment Description)
              =================================================================== */}
              <div className="space-y-3 pt-2 pb-1 border-t border-[#E7E3D8]/80">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416] font-bold">
                      GARMENT IMAGE
                    </label>
                    <span className="text-[10px] text-[#B8935C] bg-[#FAF8F5] border border-[#E7E3D8] px-2 py-0.5 rounded-md font-medium">
                      Primary Outfit Photo
                    </span>
                  </div>

                  {imageUploadLoading ? (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#B8935C] font-medium">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading to Supabase Storage ("garment-images")...</span>
                    </div>
                  ) : imageUploadSuccess ? (
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-md font-medium flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>{imageUploadSuccess}</span>
                    </span>
                  ) : null}
                </div>

                {/* Validation Error Banner */}
                {imageUploadError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center justify-between gap-2 animate-fadeIn">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>{imageUploadError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageUploadError(null)}
                      className="text-red-500 hover:text-red-800 p-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* If image is present: Responsive Preview Box maintaining aspect ratio */}
                {productFormData.image ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`relative bg-[#FAF8F5] border-2 rounded-2xl overflow-hidden transition-all ${
                      isDragOver
                        ? 'border-[#B8935C] bg-[#B8935C]/5'
                        : 'border-[#E7E3D8] hover:border-[#131416]/40'
                    }`}
                  >
                    <div className="p-4 flex flex-col sm:flex-row items-center gap-5">
                      {/* Responsive Image Thumbnail preserving aspect ratio */}
                      <div className="relative w-36 h-48 sm:w-40 sm:h-52 bg-neutral-100 rounded-xl overflow-hidden border border-[#E7E3D8] shrink-0 shadow-xs group">
                        <img
                          src={productFormData.image}
                          alt="Garment Preview"
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                        {imageUploadLoading && (
                          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex flex-col items-center justify-center text-white text-[10px] gap-1 p-2 text-center">
                            <Loader2 className="w-5 h-5 animate-spin text-[#B8935C]" />
                            <span>Uploading to bucket "garment-images"...</span>
                          </div>
                        )}
                      </div>

                      {/* Info & Action Controls */}
                      <div className="flex-1 space-y-3 text-left w-full">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 font-semibold block">
                            Active Outfit Photo
                          </span>
                          <p className="text-xs font-semibold text-[#131416] truncate max-w-sm" title={productFormData.image}>
                            {productFormData.image.startsWith('data:')
                              ? 'Locally Verified Image File'
                              : productFormData.image.split('/').pop() || 'Uploaded Garment Image'}
                          </p>
                          <div className="text-[11px] text-[#131416]/65 space-y-0.5">
                            <p>• Displayed as the primary product outfit photo across the website.</p>
                            <p>• High-resolution responsive display with automatic aspect-ratio preservation.</p>
                            <p>• Stored in Supabase bucket <code className="text-[#B8935C] font-mono">garment-images</code>.</p>
                          </div>
                        </div>

                        {/* Action Buttons: Choose/Change Image and Remove Image */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={imageUploadLoading}
                            className="bg-[#131416] hover:bg-[#B8935C] text-white px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
                          >
                            <UploadCloud className="w-3.5 h-3.5" />
                            <span>Change Image</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            disabled={imageUploadLoading}
                            className="border border-red-300 hover:border-red-600 text-red-600 hover:bg-red-50 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove Image</span>
                          </button>
                        </div>

                        <p className="text-[10px] text-[#131416]/40 italic">
                          Tip: Drag and drop any new image directly here to replace it.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Professional Drag and Drop Upload Box */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer ${
                      isDragOver
                        ? 'border-[#B8935C] bg-[#FAF8F5]'
                        : 'border-[#E7E3D8] hover:border-[#131416] bg-[#FAF8F5]'
                    }`}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="max-w-sm mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7E3D8] text-[#B8935C] flex items-center justify-center mx-auto shadow-xs">
                        <UploadCloud className="w-6 h-6" />
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-editorial text-lg text-[#131416] font-medium">
                          Drag & Drop Garment Photo Here
                        </h4>
                        <p className="text-xs text-[#131416]/60">
                          or click to browse from your device
                        </p>
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="bg-[#131416] hover:bg-[#B8935C] text-white px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors shadow-xs inline-flex items-center gap-2"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Choose Image</span>
                        </button>
                      </div>

                      <div className="text-[10px] text-[#131416]/50 uppercase tracking-wider font-semibold pt-2 border-t border-[#E7E3D8]/60">
                        Formats: JPG, JPEG, PNG, WebP · Max Size: 8MB
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ===================================================================
                  GARMENT SIZE SETTINGS & CONFIGURATION (L & XL)
              =================================================================== */}
              <div className="space-y-4 pt-3 pb-2 border-t border-[#E7E3D8]">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#131416] font-bold">
                      Garment Size Configuration (Set Sizes) *
                    </label>
                    <p className="text-[11px] text-[#131416]/60 mt-0.5">
                      Select which sizes (L, XL, or both) will be available for customers to order.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#FAF8F5] border border-[#E7E3D8] px-2.5 py-1 rounded-lg">
                    <span className="text-[10px] uppercase tracking-wider text-[#B8935C] font-semibold">
                      Standard:
                    </span>
                    <span className="text-[10px] font-bold text-[#131416]">
                      L & XL Only
                    </span>
                  </div>
                </div>

                {/* Quick Sizing Presets */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#131416]/50 font-semibold mr-1">
                    Quick Set:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProductFormData({
                        ...productFormData,
                        availableSizes: ['L', 'XL'],
                      })
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors border ${
                      productFormData.availableSizes.includes('L') && productFormData.availableSizes.includes('XL')
                        ? 'bg-[#131416] text-white border-[#131416]'
                        : 'bg-white text-[#131416] border-[#E7E3D8] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    Both Sizes (L + XL)
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setProductFormData({
                        ...productFormData,
                        availableSizes: ['L'],
                      })
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors border ${
                      productFormData.availableSizes.length === 1 && productFormData.availableSizes.includes('L')
                        ? 'bg-[#131416] text-white border-[#131416]'
                        : 'bg-white text-[#131416] border-[#E7E3D8] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    Size L Only
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setProductFormData({
                        ...productFormData,
                        availableSizes: ['XL'],
                      })
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors border ${
                      productFormData.availableSizes.length === 1 && productFormData.availableSizes.includes('XL')
                        ? 'bg-[#131416] text-white border-[#131416]'
                        : 'bg-white text-[#131416] border-[#E7E3D8] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    Size XL Only
                  </button>
                </div>

                {/* Interactive Size Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(['L', 'XL'] as ('L' | 'XL')[]).map((size) => {
                    const isChecked = productFormData.availableSizes.includes(size);
                    return (
                      <div
                        key={size}
                        onClick={() => {
                          if (isChecked) {
                            if (productFormData.availableSizes.length <= 1) {
                              showNotification('At least one size (L or XL) must remain active for each product.');
                              return;
                            }
                            setProductFormData({
                              ...productFormData,
                              availableSizes: productFormData.availableSizes.filter((s) => s !== size),
                            });
                          } else {
                            setProductFormData({
                              ...productFormData,
                              availableSizes: [...productFormData.availableSizes, size],
                            });
                          }
                        }}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                          isChecked
                            ? 'bg-[#FAF8F5] border-[#131416] shadow-xs'
                            : 'bg-white border-[#E7E3D8] opacity-60 hover:opacity-100 hover:border-[#131416]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-[#E7E3D8]/80">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${
                                isChecked
                                  ? 'bg-[#131416] text-white'
                                  : 'bg-[#FAF8F5] text-[#131416]/50 border border-[#E7E3D8]'
                              }`}
                            >
                              {size}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-[#131416]">
                                Size {size}
                              </div>
                              <div className="text-[10px] text-[#131416]/60">
                                {size === 'L' ? 'Large (Standard Fit)' : 'Extra Large (Relaxed Fit)'}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                              isChecked
                                ? 'bg-[#131416] text-white border-[#131416]'
                                : 'border-[#E7E3D8] bg-white'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 text-white" />}
                          </div>
                        </div>

                        <div className="pt-2 text-[11px] text-[#131416]/70 space-y-0.5">
                          <div className="flex justify-between">
                            <span>Chest / Bust:</span>
                            <strong className="text-[#131416] font-mono">
                              {size === 'L' ? '42" – 44"' : '46" – 48"'}
                            </strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Waist (Relaxed):</span>
                            <span className="font-mono">{size === 'L' ? '38"' : '42"'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Kameez Length:</span>
                            <span className="font-mono">{size === 'L' ? '39" – 40"' : '40" – 41"'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Trouser / Pajama:</span>
                            <span className="font-mono">{size === 'L' ? '38"' : '39"'}</span>
                          </div>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-[#E7E3D8]/60 text-right">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                              isChecked
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-neutral-100 text-neutral-500'
                            }`}
                          >
                            {isChecked ? '✓ Available to Order' : '✕ Disabled'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Directive Note: Product Photos Removed */}
                <div className="p-3.5 bg-[#FAF8F5] border border-[#E7E3D8] rounded-xl flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-bold text-[#131416] flex items-center gap-1.5">
                      <span>✓ All Product Photography Removed</span>
                    </div>
                    <p className="text-[11px] text-[#131416]/65 leading-relaxed">
                      Per your request, product photos are removed across all store pages (cards, details, quick views, and carts display pure luxury atelier dossiers).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProductModalOpen(false);
                      setAdminTab('hero');
                    }}
                    className="shrink-0 bg-white hover:bg-[#131416] text-[#131416] hover:text-white px-3 py-1.5 rounded-lg border border-[#E7E3D8] text-[11px] font-semibold cursor-pointer transition-colors"
                  >
                    Change Hero Picture →
                  </button>
                </div>
              </div>

              {/* In-Stock & Featured Checkboxes */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productFormData.inStock}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        inStock: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded-xs text-[#131416] focus:ring-0 cursor-pointer"
                  />
                  <span>Mark Garment as Currently In Stock</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productFormData.featured}
                    onChange={(e) =>
                      setProductFormData({
                        ...productFormData,
                        featured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded-xs text-[#131416] focus:ring-0 cursor-pointer"
                  />
                  <span>Feature on Hero Showcase</span>
                </label>
              </div>

              {/* Submit CTAs */}
              <div className="flex justify-end gap-3 pt-4 border-t border-[#E7E3D8]">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="border border-[#E7E3D8] rounded-xl px-5 py-2.5 uppercase tracking-wider text-xs font-semibold cursor-pointer hover:bg-black/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#131416] hover:bg-[#B8935C] text-white rounded-xl px-7 py-2.5 uppercase tracking-widest text-xs font-semibold cursor-pointer transition-colors shadow-xs"
                >
                  Save Garment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ORDER MANIFEST & PRINTABLE PACKING SLIP
      ========================================================================= */}
      {selectedOrderForModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div
            className="bg-white border border-[#E7E3D8] rounded-3xl w-full max-w-2xl shadow-2xl p-6 sm:p-8 my-8 text-left space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Manifest Header */}
            <div className="flex items-center justify-between border-b border-[#E7E3D8] pb-4">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-[#B8935C] font-semibold">
                  A.H Care Bespoke Dispatch Slip
                </div>
                <h3 className="font-editorial text-2xl text-[#131416]">
                  Order {selectedOrderForModal.orderReference}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrderForModal(null)}
                className="p-1.5 text-[#131416]/50 hover:text-[#131416] cursor-pointer rounded-full hover:bg-black/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Recipient & Shipping Snapshot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F5] border border-[#E7E3D8] rounded-2xl p-4 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 font-semibold">
                  Client & Contact
                </span>
                <div className="font-bold text-[#131416]">{selectedOrderForModal.customerName}</div>
                <div>{selectedOrderForModal.customerEmail}</div>
                <div>{selectedOrderForModal.customerPhone}</div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-[#131416]/60 font-semibold">
                  Delivery Destination
                </span>
                <div>{selectedOrderForModal.deliveryAddress}</div>
                <div>
                  {selectedOrderForModal.city}{' '}
                  {selectedOrderForModal.postalCode ? `(${selectedOrderForModal.postalCode})` : ''}
                </div>
                <div className="text-[#B8935C] font-medium pt-1">
                  Payment: {selectedOrderForModal.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Card Payment'}
                </div>
              </div>
            </div>

            {/* Items Manifest */}
            <div className="border border-[#E7E3D8] rounded-2xl overflow-hidden divide-y divide-[#E7E3D8] text-xs">
              <div className="bg-[#FAF8F5] p-3 text-[10px] uppercase tracking-wider font-semibold text-[#131416]/70">
                Garments Manifest
              </div>
              {selectedOrderForModal.items && selectedOrderForModal.items.length > 0 ? (
                selectedOrderForModal.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {item.productImage && (
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-10 h-12 object-cover object-top border border-[#E7E3D8] rounded-md"
                        />
                      )}
                      <div>
                        <div className="font-semibold text-[#131416]">{item.productName}</div>
                        <div className="text-[11px] text-[#131416]/60">
                          Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="font-semibold tabular-nums text-[#131416]">
                      {formatPrice(item.lineSubtotal || item.unitPrice * item.quantity)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-[#131416]/50">
                  Item details consolidated under Order Reference.
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="flex justify-between items-center text-sm font-bold border-t border-[#E7E3D8] pt-3 text-[#131416]">
              <span>Total Price:</span>
              <span className="tabular-nums text-lg">{formatPrice(selectedOrderForModal.totalAmount)}</span>
            </div>

            {/* CTAs */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="border border-[#131416] hover:bg-[#FAF8F5] text-[#131416] px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition-colors flex items-center gap-1.5 cursor-pointer rounded-xl"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Packing Slip</span>
              </button>

              <button
                onClick={() => setSelectedOrderForModal(null)}
                className="bg-[#131416] text-white px-6 py-2.5 text-xs uppercase tracking-widest font-semibold cursor-pointer hover:bg-[#B8935C] transition-colors rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: INTERACTIVE ORDER STATUS & LOGISTICS DISPATCH UPDATER
      ========================================================================= */}
      <OrderStatusUpdaterModal
        order={orderForStatusModal}
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false);
          setOrderForStatusModal(null);
        }}
        onUpdateStatus={handleUpdateOrderStatus}
        availableCouriers={deliverySettings.courierPartners}
      />
    </div>
  );
};
