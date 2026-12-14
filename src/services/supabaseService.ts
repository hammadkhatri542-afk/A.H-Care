import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Product, CartItem, OrderRecord, OrderItemRecord, Customer, OrderStatus } from '../types';

export interface CheckoutPayload {
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode?: string;
    notes?: string;
  };
  cartItems: CartItem[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'cod' | 'card';
}

export interface SaveOrderResult {
  success: boolean;
  orderReference: string;
  isSavedToSupabase: boolean;
  orderId?: string;
  customerId?: string;
  error?: string;
}

/**
 * Generates an elegant luxury order reference code, e.g., "AH-842918"
 */
export const generateOrderReference = (): string => {
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  return `AH-${randomSuffix}`;
};

/**
 * Creates or retrieves customer and persists the entire order and line items to Supabase
 */
export const createOrderInSupabase = async (
  payload: CheckoutPayload
): Promise<SaveOrderResult> => {
  const orderRef = generateOrderReference();

  // If Supabase is NOT configured, safely persist to browser store and return graceful offline success
  if (!isSupabaseConfigured() || !supabase) {
    const fallbackOrder: OrderRecord = {
      orderReference: orderRef,
      customerName: payload.customer.fullName,
      customerEmail: payload.customer.email,
      customerPhone: payload.customer.phone,
      deliveryAddress: payload.customer.address,
      city: payload.customer.city,
      postalCode: payload.customer.postalCode,
      notes: payload.customer.notes,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentMethod === 'cod' ? 'cash_on_delivery' : 'paid',
      status: 'received',
      subtotal: payload.subtotal,
      discount: payload.discount,
      discountCode: payload.discountCode,
      shippingFee: payload.shippingFee,
      totalAmount: payload.totalAmount,
      estimatedDelivery: '3 - 5 Business Days',
      createdAt: new Date().toISOString(),
      items: payload.cartItems.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        productImage: item.product.image,
        size: item.size,
        color: item.color,
        unitPrice: item.product.price,
        quantity: item.quantity,
        lineSubtotal: item.product.price * item.quantity,
      })),
    };

    try {
      const existing = localStorage.getItem('ah_care_orders_local') || localStorage.getItem('ah_garments_orders_local');
      const orders = existing ? JSON.parse(existing) : [];
      orders.unshift(fallbackOrder);
      localStorage.setItem('ah_care_orders_local', JSON.stringify(orders));
    } catch {
      // storage unavailable
    }

    return {
      success: true,
      orderReference: orderRef,
      isSavedToSupabase: false,
    };
  }

  try {
    // 1. Create or query customer in Supabase `customers` table
    let customerId: string | undefined;

    // Check if customer already exists by email
    const { data: existingCustomers, error: customerLookupError } = await supabase
      .from('customers')
      .select('id')
      .eq('email', payload.customer.email.toLowerCase().trim())
      .limit(1);

    if (!customerLookupError && existingCustomers && existingCustomers.length > 0) {
      customerId = existingCustomers[0].id;
    } else {
      // Insert new customer record
      const { data: newCustomer, error: insertCustomerError } = await supabase
        .from('customers')
        .insert({
          full_name: payload.customer.fullName.trim(),
          email: payload.customer.email.toLowerCase().trim(),
          phone: payload.customer.phone.trim(),
          address: payload.customer.address.trim(),
          city: payload.customer.city.trim(),
          postal_code: payload.customer.postalCode?.trim() || null,
        })
        .select('id')
        .single();

      if (!insertCustomerError && newCustomer) {
        customerId = newCustomer.id;
      }
    }

    // 2. Insert order record into `orders` table
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_reference: orderRef,
        customer_id: customerId || null,
        customer_name: payload.customer.fullName.trim(),
        customer_email: payload.customer.email.toLowerCase().trim(),
        customer_phone: payload.customer.phone.trim(),
        delivery_address: payload.customer.address.trim(),
        city: payload.customer.city.trim(),
        postal_code: payload.customer.postalCode?.trim() || null,
        notes: payload.customer.notes?.trim() || null,
        payment_method: payload.paymentMethod,
        payment_status: payload.paymentMethod === 'cod' ? 'cash_on_delivery' : 'pending',
        status: 'received',
        subtotal: payload.subtotal,
        discount: payload.discount,
        discount_code: payload.discountCode || null,
        shipping_fee: payload.shippingFee,
        total_amount: payload.totalAmount,
        estimated_delivery: '3 - 5 Business Days',
      })
      .select('id')
      .single();

    if (orderError || !orderData) {
      console.error('Supabase Order Insert Error:', orderError);
      throw new Error(orderError?.message || 'Failed to record order in database');
    }

    const createdOrderId = orderData.id;

    // 3. Batch insert order items into `order_items` table
    const orderItemsRows = payload.cartItems.map((item) => ({
      order_id: createdOrderId,
      product_id: item.product.id,
      product_name: item.product.name,
      product_image: item.product.image,
      size: item.size,
      color: item.color,
      unit_price: item.product.price,
      quantity: item.quantity,
      line_subtotal: item.product.price * item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsRows);

    if (itemsError) {
      console.warn('Supabase Order Items Insert Warning:', itemsError);
      // We still consider the order created since order record succeeded
    }

    // Also keep local copy for fast instant receipt retrieval
    try {
      const localBackup: OrderRecord = {
        id: createdOrderId,
        orderReference: orderRef,
        customerId,
        customerName: payload.customer.fullName,
        customerEmail: payload.customer.email,
        customerPhone: payload.customer.phone,
        deliveryAddress: payload.customer.address,
        city: payload.customer.city,
        postalCode: payload.customer.postalCode,
        notes: payload.customer.notes,
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentMethod === 'cod' ? 'cash_on_delivery' : 'pending',
        status: 'received',
        subtotal: payload.subtotal,
        discount: payload.discount,
        discountCode: payload.discountCode,
        shippingFee: payload.shippingFee,
        totalAmount: payload.totalAmount,
        estimatedDelivery: '3 - 5 Business Days',
        createdAt: new Date().toISOString(),
      };
      const existing = localStorage.getItem('ah_garments_orders_local');
      const orders = existing ? JSON.parse(existing) : [];
      orders.unshift(localBackup);
      localStorage.setItem('ah_garments_orders_local', JSON.stringify(orders));
    } catch {
      // ignore
    }

    return {
      success: true,
      orderReference: orderRef,
      isSavedToSupabase: true,
      orderId: createdOrderId,
      customerId,
    };
  } catch (err: any) {
    console.error('Supabase Checkout Exception:', err);
    return {
      success: false,
      orderReference: orderRef,
      isSavedToSupabase: false,
      error: err.message || 'An unexpected error occurred while placing your order.',
    };
  }
};

/**
 * Saves a verified product review to Supabase
 */
export const submitReviewToSupabase = async (
  productId: string,
  review: {
    author: string;
    location?: string;
    rating: number;
    title: string;
    comment: string;
    fitFeedback?: string;
  }
): Promise<{ success: boolean; error?: string }> => {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: false, error: 'Supabase not configured' };
  }

  try {
    const today = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());

    const { error } = await supabase.from('product_reviews').insert({
      product_id: productId,
      author: review.author.trim() || 'Verified Client',
      location: review.location?.trim() || 'Online Order',
      rating: review.rating,
      date: today,
      title: review.title.trim() || 'Exceptional Atelier Piece',
      comment: review.comment.trim(),
      verified_purchase: true,
      fit_feedback: review.fitFeedback || 'Runs True to Size',
    });

    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.error('Error submitting review to Supabase:', err);
    return { success: false, error: err.message };
  }
};

/**
 * Retrieves all orders for the Admin Dashboard (from Supabase or local storage backup)
 */
export const fetchOrdersFromStoreOrDb = async (): Promise<OrderRecord[]> => {
  let localOrders: OrderRecord[] = [];
  try {
    const raw = localStorage.getItem('ah_care_orders_local') || localStorage.getItem('ah_garments_orders_local');
    if (raw) localOrders = JSON.parse(raw);
  } catch {
    localOrders = [];
  }

  if (!isSupabaseConfigured() || !supabase) {
    return localOrders;
  }

  try {
    const { data: dbOrders, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (error || !dbOrders) {
      return localOrders;
    }

    const transformed: OrderRecord[] = dbOrders.map((o: any) => ({
      id: o.id,
      orderReference: o.order_reference,
      customerId: o.customer_id,
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone,
      deliveryAddress: o.delivery_address,
      city: o.city,
      postalCode: o.postal_code,
      notes: o.notes,
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status,
      status: o.status,
      subtotal: Number(o.subtotal),
      discount: Number(o.discount || 0),
      discountCode: o.discount_code,
      shippingFee: Number(o.shipping_fee || 0),
      totalAmount: Number(o.total_amount),
      estimatedDelivery: o.estimated_delivery,
      createdAt: o.created_at,
      items: (o.order_items || []).map((item: any) => ({
        id: item.id,
        productId: item.product_id,
        productName: item.product_name,
        productImage: item.product_image,
        size: item.size,
        color: item.color,
        unitPrice: Number(item.unit_price),
        quantity: item.quantity,
        lineSubtotal: Number(item.line_subtotal),
      })),
    }));

    // Merge any local-only orders that weren't synced yet
    const combined = [...transformed];
    for (const loc of localOrders) {
      if (!combined.some((c) => c.orderReference === loc.orderReference)) {
        combined.push(loc);
      }
    }
    return combined;
  } catch {
    return localOrders;
  }
};

/**
 * Updates order status in Supabase and local storage
 */
export const updateOrderStatusInDb = async (
  orderReference: string,
  newStatus: OrderStatus,
  details?: {
    trackingNumber?: string;
    courierName?: string;
    statusNotes?: string;
  }
): Promise<boolean> => {
  const nowIso = new Date().toISOString();

  // Update local storage first (both keys for compatibility)
  const storageKeys = ['ah_care_orders_local', 'ah_garments_orders_local'];
  for (const key of storageKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const list: OrderRecord[] = JSON.parse(raw);
        const updated = list.map((o) =>
          o.orderReference === orderReference
            ? {
                ...o,
                status: newStatus,
                ...(details?.trackingNumber ? { trackingNumber: details.trackingNumber } : {}),
                ...(details?.courierName ? { courierName: details.courierName } : {}),
                ...(details?.statusNotes ? { statusNotes: details.statusNotes } : {}),
                updatedAt: nowIso,
              }
            : o
        );
        localStorage.setItem(key, JSON.stringify(updated));
      }
    } catch {
      // ignore
    }
  }

  if (!isSupabaseConfigured() || !supabase) {
    return true;
  }

  try {
    const updatePayload: Record<string, any> = {
      status: newStatus,
      updated_at: nowIso,
    };
    if (details?.trackingNumber) updatePayload.tracking_number = details.trackingNumber;
    if (details?.courierName) updatePayload.courier_name = details.courierName;

    const { error } = await supabase
      .from('orders')
      .update(updatePayload)
      .eq('order_reference', orderReference);

    return !error;
  } catch {
    return false;
  }
};

export interface ImageUploadResult {
  success: boolean;
  publicUrl: string;
  storageProvider: 'supabase' | 'local';
  error?: string;
}

/**
 * Uploads a garment outfit image to Supabase Storage bucket 'garment-images'
 * with validation, immediate feedback, and fallback to base64 data URL.
 */
export const uploadGarmentImageToSupabase = async (
  file: File
): Promise<ImageUploadResult> => {
  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type.toLowerCase())) {
    return {
      success: false,
      publicUrl: '',
      storageProvider: 'local',
      error: 'Unsupported image format. Please upload JPG, JPEG, PNG, or WebP.',
    };
  }

  // Validate file size (max 8MB)
  const maxSizeBytes = 8 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      success: false,
      publicUrl: '',
      storageProvider: 'local',
      error: `File is too large (${sizeInMb}MB). Maximum allowed size is 8MB.`,
    };
  }

  const readFileAsBase64 = (f: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(f);
    });

  // If Supabase is not configured, generate base64 data URL
  if (!isSupabaseConfigured() || !supabase) {
    try {
      const base64 = await readFileAsBase64(file);
      return {
        success: true,
        publicUrl: base64,
        storageProvider: 'local',
      };
    } catch {
      return {
        success: false,
        publicUrl: '',
        storageProvider: 'local',
        error: 'Unable to read local image file.',
      };
    }
  }

  try {
    const bucketName = 'garment-images';
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const cleanFileName = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 30);
    const fileName = `${Date.now()}-${cleanFileName}.${ext}`;
    const filePath = `outfits/${fileName}`;

    // Ensure bucket exists or create if permissions permit
    try {
      const { data: buckets } = await supabase.storage.listBuckets();
      const bucketExists = buckets?.some((b) => b.name === bucketName);
      if (!bucketExists) {
        await supabase.storage.createBucket(bucketName, {
          public: true,
          fileSizeLimit: 10485760, // 10MB
          allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'],
        });
      }
    } catch {
      // Continue if listBuckets is restricted
    }

    // Upload image to Supabase Storage bucket
    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type,
      });

    if (uploadError) {
      console.warn('Supabase storage upload error, using local fallback:', uploadError);
      const base64 = await readFileAsBase64(file);
      return {
        success: true,
        publicUrl: base64,
        storageProvider: 'local',
        error: `Supabase storage: ${uploadError.message}. Image stored locally.`,
      };
    }

    // Retrieve public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    if (urlData?.publicUrl) {
      return {
        success: true,
        publicUrl: urlData.publicUrl,
        storageProvider: 'supabase',
      };
    }

    const base64 = await readFileAsBase64(file);
    return {
      success: true,
      publicUrl: base64,
      storageProvider: 'local',
    };
  } catch (err: any) {
    console.error('Error in uploadGarmentImageToSupabase:', err);
    try {
      const base64 = await readFileAsBase64(file);
      return {
        success: true,
        publicUrl: base64,
        storageProvider: 'local',
        error: err.message,
      };
    } catch {
      return {
        success: false,
        publicUrl: '',
        storageProvider: 'local',
        error: err.message || 'Image upload failed',
      };
    }
  }
};

/**
 * Persists garment data along with the uploaded image public URL to Supabase garments table
 */
export const saveGarmentToSupabase = async (
  product: Product
): Promise<{ success: boolean; isSavedToDb: boolean; error?: string }> => {
  // Always update local cache
  try {
    const raw = localStorage.getItem('ah_care_products_pkr');
    const existing: Product[] = raw ? JSON.parse(raw) : [];
    const index = existing.findIndex((p) => p.id === product.id);
    if (index >= 0) {
      existing[index] = product;
    } else {
      existing.unshift(product);
    }
    localStorage.setItem('ah_care_products_pkr', JSON.stringify(existing));
  } catch {
    // ignore
  }

  if (!isSupabaseConfigured() || !supabase) {
    return { success: true, isSavedToDb: false };
  }

  try {
    const dbPayload: Record<string, any> = {
      id: product.id,
      sku: product.sku || null,
      name: product.name,
      category: product.category,
      category_label: product.categoryLabel,
      price: product.price,
      original_price: product.originalPrice || null,
      fabric: product.fabric,
      fit: product.fit,
      care: product.care,
      description: product.description,
      image_url: product.image,
      image: product.image,
      secondary_image_url: product.secondaryImage || null,
      badge: product.badge || null,
      available_sizes: product.availableSizes,
      colors: product.colors,
      in_stock: product.inStock,
      featured: product.featured,
      rating: product.rating || 5.0,
      review_count: product.reviewCount || 0,
      updated_at: new Date().toISOString(),
    };

    // Try garments table first
    let { error } = await supabase
      .from('garments')
      .upsert(dbPayload, { onConflict: 'id' });

    if (error) {
      // Try products table
      const { error: productsErr } = await supabase
        .from('products')
        .upsert(dbPayload, { onConflict: 'id' });
      if (productsErr) {
        console.info('Database upsert note:', productsErr.message);
      }
    }

    return { success: true, isSavedToDb: !error };
  } catch (err: any) {
    console.warn('saveGarmentToSupabase warning:', err);
    return { success: true, isSavedToDb: false, error: err.message };
  }
};


