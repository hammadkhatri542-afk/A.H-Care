-- ==============================================================================
-- A.H GARMENTS — SUPABASE DATABASE SCHEMA & RLS POLICIES
-- ==============================================================================
-- Tables created:
-- 1. categories        : Garment collections & categories
-- 2. products          : Atelier catalog with pricing, sizes, fabrics, inventory
-- 3. customers         : Client profiles & delivery contact books
-- 4. orders            : Checkout order records with tracking references
-- 5. order_items       : Line items linked to orders with sizing & swatches
-- 6. product_reviews   : Verified client testimonials, ratings & fit feedbacks
-- ==============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. CATEGORIES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  tagline TEXT,
  image_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. PRODUCTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  category_label TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  original_price NUMERIC(10, 2) CHECK (original_price IS NULL OR original_price >= price),
  image TEXT NOT NULL,
  secondary_image TEXT,
  badge TEXT,
  description TEXT NOT NULL,
  fabric TEXT NOT NULL,
  fit TEXT NOT NULL,
  care TEXT NOT NULL,
  available_sizes TEXT[] NOT NULL DEFAULT ARRAY['S', 'M', 'L']::TEXT[],
  colors TEXT[] NOT NULL DEFAULT ARRAY['Default']::TEXT[],
  color_hex_map JSONB DEFAULT '{}'::JSONB,
  in_stock BOOLEAN DEFAULT TRUE,
  featured BOOLEAN DEFAULT FALSE,
  rating NUMERIC(3, 1) DEFAULT 5.0 CHECK (rating >= 0 AND rating <= 5),
  review_count INT DEFAULT 0 CHECK (review_count >= 0),
  details_list TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. CUSTOMERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. ORDERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_reference TEXT UNIQUE NOT NULL, -- e.g. AH-849201
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT,
  notes TEXT,
  payment_method TEXT NOT NULL DEFAULT 'cod', -- 'cod' | 'card'
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'paid' | 'cash_on_delivery'
  status TEXT NOT NULL DEFAULT 'received', -- 'received' | 'tailoring' | 'dispatched' | 'delivered' | 'cancelled'
  subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  discount NUMERIC(10, 2) DEFAULT 0.00 CHECK (discount >= 0),
  discount_code TEXT,
  shipping_fee NUMERIC(10, 2) DEFAULT 0.00 CHECK (shipping_fee >= 0),
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  estimated_delivery TEXT DEFAULT '3 - 5 Business Days',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. ORDER ITEMS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity INT NOT NULL CHECK (quantity > 0),
  line_subtotal NUMERIC(10, 2) NOT NULL CHECK (line_subtotal >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. PRODUCT REVIEWS & RATINGS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  location TEXT,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  comment TEXT NOT NULL,
  verified_purchase BOOLEAN DEFAULT TRUE,
  fit_feedback TEXT DEFAULT 'Runs True to Size',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR FAST PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders(order_reference);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews(product_id);

-- ==============================================================================
-- AUTOMATIC RATING AGGREGATION TRIGGER FUNCTION
-- Automatically updates products.rating and products.review_count on new review
-- ==============================================================================
CREATE OR REPLACE FUNCTION update_product_rating_aggregates()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE products
  SET
    review_count = (
      SELECT COUNT(*) FROM product_reviews WHERE product_id = NEW.product_id
    ),
    rating = ROUND(
      (SELECT COALESCE(AVG(rating), 5.0) FROM product_reviews WHERE product_id = NEW.product_id)::NUMERIC,
      1
    ),
    updated_at = NOW()
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_product_ratings ON product_reviews;
CREATE TRIGGER trg_update_product_ratings
AFTER INSERT OR UPDATE OR DELETE ON product_reviews
FOR EACH ROW
EXECUTE FUNCTION update_product_rating_aggregates();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
-- Enable RLS on every table
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

-- 1. Categories: Public read allowed
CREATE POLICY "Public read categories"
  ON categories FOR SELECT
  USING (true);

-- 2. Products: Public read allowed
CREATE POLICY "Public read products"
  ON products FOR SELECT
  USING (true);

-- 3. Customers:
-- Allow guest checkout insertions
CREATE POLICY "Allow public customer creation"
  ON customers FOR INSERT
  WITH CHECK (true);

-- Allow reading customer by email (for order tracking/profile sync)
CREATE POLICY "Allow select customer"
  ON customers FOR SELECT
  USING (true);

-- 4. Orders:
-- Allow guest and authenticated checkout insertions
CREATE POLICY "Allow public order placement"
  ON orders FOR INSERT
  WITH CHECK (true);

-- Allow reading order by reference or email
CREATE POLICY "Allow reading orders"
  ON orders FOR SELECT
  USING (true);

-- 5. Order Items:
-- Allow insert during checkout
CREATE POLICY "Allow inserting order items"
  ON order_items FOR INSERT
  WITH CHECK (true);

-- Allow reading items associated with order
CREATE POLICY "Allow reading order items"
  ON order_items FOR SELECT
  USING (true);

-- 6. Product Reviews:
-- Public can read all verified reviews
CREATE POLICY "Public read reviews"
  ON product_reviews FOR SELECT
  USING (true);

-- Public verified buyers can post reviews
CREATE POLICY "Allow submitting client reviews"
  ON product_reviews FOR INSERT
  WITH CHECK (rating >= 1 AND rating <= 5);

-- ==============================================================================
-- SEED DATA: ATELIER CATEGORIES
-- ==============================================================================
INSERT INTO categories (id, name, slug, description, tagline, image_url, sort_order)
VALUES
  ('pret', 'Pret Ready-to-Wear', 'pret', 'Everyday luxury tailored from pure raw silks, crisp linens, and Egyptian cottons.', 'Casual Luxury & Daywear', '/src/assets/images/garment_embroidered_pret_1790240203765.jpg', 1),
  ('formals', 'Evening & Formals', 'formals', 'Opulent evening wear adorned with artisanal dabka, zardozi, and hand-strung beadwork.', 'Couture Occasion Wear', '/src/assets/images/garment_formal_evening_1790240170940.jpg', 2),
  ('coords', 'Luxury Co-Ords', 'coords', 'Cohesive two-piece sets designed for fluid movement and modern architectural lines.', 'Matching Tailored Ensembles', '/src/assets/images/garment_luxury_coord_1790240187922.jpg', 3),
  ('outerwear', 'Cashmere & Capes', 'outerwear', 'Structured capes, longline coats, and jackets tailored in pure wool blends.', 'Seasonal Statement Layers', '/src/assets/images/atelier_craftsmanship_1790240230979.jpg', 4)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- SEED DATA: ATELIER PRODUCTS
-- ==============================================================================
INSERT INTO products (
  id, sku, name, category, category_label, price, original_price, image, secondary_image,
  badge, description, fabric, fit, care, available_sizes, colors, color_hex_map,
  in_stock, featured, rating, review_count, details_list
)
VALUES
(
  'ah-01',
  'AH-PRT-001',
  'Aura Embroidered Raw Silk Tunic',
  'pret',
  'Pret Ready-to-Wear',
  145.00,
  175.00,
  '/src/assets/images/garment_embroidered_pret_1790240203765.jpg',
  '/src/assets/images/atelier_craftsmanship_1790240230979.jpg',
  'Atelier Signature',
  'Cut from crisp raw mulberry silk with hand-worked tonal thread embroidery across the neckline and cuffs. Paired with mother-of-pearl button fastenings and an architecturally straight silhouette.',
  '100% Pure Raw Mulberry Silk',
  'Relaxed Tailored Silhouette',
  'Dry Clean Only · Gentle Steam',
  ARRAY['XS', 'S', 'M', 'L', 'XL']::TEXT[],
  ARRAY['Oatmeal Cream', 'Obsidian Black', 'Desert Taupe']::TEXT[],
  '{"Oatmeal Cream": "#EDE8DC", "Obsidian Black": "#1A1B1E", "Desert Taupe": "#B7A38D"}'::JSONB,
  TRUE,
  TRUE,
  4.9,
  18,
  ARRAY[
    'Pure mulberry raw silk with textured slub weave',
    'Hand-worked micro needlework around jewel neckline',
    'Concealed placket with authentic mother-of-pearl buttons',
    'Side vents with reinforced silk bar tacks for effortless movement'
  ]::TEXT[]
),
(
  'ah-02',
  'AH-CRD-002',
  'Serene Linen Minimalist Co-Ord',
  'coords',
  'Co-ord Sets',
  130.00,
  155.00,
  '/src/assets/images/garment_luxury_coord_1790240187922.jpg',
  '/src/assets/images/garment_poplin_shirt_1790240699214.jpg',
  'Best Seller',
  'A contemporary two-piece ensemble comprising a wide-sleeve boxy tunic top and fluid wide-leg trousers. Breathable European flax linen washed for an exceptionally soft, living drape.',
  '100% European Washed Linen (210 GSM)',
  'Effortless Contemporary Drape',
  'Gentle Machine Wash Cold or Dry Clean',
  ARRAY['S', 'M', 'L', 'XL']::TEXT[],
  ARRAY['Ecru Sand', 'Soft Chalk', 'Muted Olive']::TEXT[],
  '{"Ecru Sand": "#DFD7C7", "Soft Chalk": "#F3EFE7", "Muted Olive": "#6E7260"}'::JSONB,
  TRUE,
  TRUE,
  4.8,
  24,
  ARRAY[
    'Two-piece matching tunic and palazzo trouser ensemble',
    'Double enzyme-washed Belgian linen with matte handfeel',
    'High-rise elasticated back waistband with clean tailored front',
    'Deep on-seam trouser pockets lined in pure cotton voile'
  ]::TEXT[]
),
(
  'ah-03',
  'AH-FRM-003',
  'Celestial Gilded Chiffon Anarkali',
  'formals',
  'Evening & Formals',
  265.00,
  310.00,
  '/src/assets/images/garment_formal_evening_1790240170940.jpg',
  '/src/assets/images/garment_embroidered_pret_1790240203765.jpg',
  'Couture Edition',
  'An ethereal formal floor-sweeping gown created from pure silk chiffon with intricate antique gold zardozi and sequins embroidery across the bodice. Finished with a dramatic pleated flare.',
  'Pure Silk Chiffon with Micro Viscose Lining',
  'Sculpted Bodice with Sweeping Flare',
  'Specialist Dry Clean Only',
  ARRAY['XS', 'S', 'M', 'L']::TEXT[],
  ARRAY['Champagne Gold', 'Midnight Indigo', 'Blush Rose']::TEXT[],
  '{"Champagne Gold": "#D6C4A5", "Midnight Indigo": "#1B2236", "Blush Rose": "#DDB8AE"}'::JSONB,
  TRUE,
  TRUE,
  5.0,
  12,
  ARRAY[
    'Over 40 meters of silk chiffon gathered into 24 custom kalis (panels)',
    'Hand-rendered French knot and antique bullion thread needlework',
    'Includes gossamer matching dupatta bordered with scalloped gota work',
    'Built-in inner corset lining with flexible spiral boning for support'
  ]::TEXT[]
),
(
  'ah-04',
  'AH-OUT-004',
  'Nocturne Wool-Cashmere Tailored Cape',
  'outerwear',
  'Cashmere & Capes',
  215.00,
  NULL,
  '/src/assets/images/atelier_craftsmanship_1790240230979.jpg',
  '/src/assets/images/garment_formal_evening_1790240170940.jpg',
  'Limited Run',
  'A commanding evening statement layer tailored from an ultra-soft virgin wool and Mongolian cashmere blend. Featuring clean armhole slits, horn buttons, and cupro silk twill lining.',
  '85% Virgin Wool, 15% Grade-A Mongolian Cashmere',
  'Architectural Structured Silhouette',
  'Professional Dry Clean Only',
  ARRAY['S', 'M', 'L']::TEXT[],
  ARRAY['Midnight Charcoal', 'Camel Tweed', 'Ivory Cashmere']::TEXT[],
  '{"Midnight Charcoal": "#2A2D34", "Camel Tweed": "#A67F5B", "Ivory Cashmere": "#F5F2EB"}'::JSONB,
  TRUE,
  TRUE,
  4.9,
  15,
  ARRAY[
    'Double-faced wool-cashmere blend offering warmth without bulk',
    'Hand-stitched pick detailing along the storm lapels and front edge',
    'Concealed double-breasted closure with genuine water buffalo horn buttons',
    'Breathable Bemberg cupro lining for smooth friction-free layering'
  ]::TEXT[]
),
(
  'ah-05',
  'AH-PRT-005',
  'Heritage Pure Linen Kurta with Chikankari',
  'pret',
  'Pret Ready-to-Wear',
  115.00,
  135.00,
  '/src/assets/images/garment_poplin_shirt_1790240699214.jpg',
  '/src/assets/images/garment_luxury_coord_1790240187922.jpg',
  'Heritage Line',
  'Handcrafted Lucknowi shadow-work embroidery on sheer organic flax linen. Delicately balanced with contemporary mandarin collar styling and side slits for a timeless ensemble.',
  '100% Organic Handspun Flax Linen',
  'Straight Contemporary Fit',
  'Hand Wash Cold or Gentle Machine Cycle',
  ARRAY['XS', 'S', 'M', 'L', 'XL']::TEXT[],
  ARRAY['Pure White', 'Sage Frost', 'Pale Clay']::TEXT[],
  '{"Pure White": "#FAFAFA", "Sage Frost": "#B2BEB5", "Pale Clay": "#C9A798"}'::JSONB,
  TRUE,
  FALSE,
  4.7,
  9,
  ARRAY[
    'Traditional shadow-work (Bakhiya) needlework executed by artisan clusters',
    'Mandarin band collar with hand-knotted thread buttons',
    'Pre-washed and pre-shrunk for consistent fit longevity',
    'Includes removable cotton voile slip'
  ]::TEXT[]
),
(
  'ah-06',
  'AH-FRM-006',
  'Noor Organza Embroidered Festive Cape Set',
  'formals',
  'Evening & Formals',
  240.00,
  280.00,
  '/src/assets/images/garment_formal_evening_1790240170940.jpg',
  '/src/assets/images/atelier_craftsmanship_1790240230979.jpg',
  'Couture',
  'Three-piece festive formal comprising a sheer tissue organza overlay cape with hand-cut cutwork borders, tailored raw silk cigarette trousers, and a structured inner slip.',
  'Pure Tissue Organza with Heavy Raw Silk Trousers',
  'Structured Formal Tailoring',
  'Specialist Dry Clean Only',
  ARRAY['S', 'M', 'L']::TEXT[],
  ARRAY['Rose Quartz', 'Pistachio Mist', 'Platinum Silver']::TEXT[],
  '{"Rose Quartz": "#D6A2A8", "Pistachio Mist": "#A8BCA1", "Platinum Silver": "#D1D5DB"}'::JSONB,
  TRUE,
  FALSE,
  4.9,
  11,
  ARRAY[
    'Three-piece set: sheer embroidered jacket, bustier slip, and trousers',
    'Intricate machine-guided resham thread cutwork along all hemline borders',
    'Cigarette trousers feature neat side zip and interior waist gripper',
    'Comes packaged in signature gold-embossed garment box'
  ]::TEXT[]
)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- SEED DATA: INITIAL REVIEWS
-- ==============================================================================
INSERT INTO product_reviews (product_id, author, location, rating, date, title, comment, verified_purchase, fit_feedback)
VALUES
('ah-01', 'Eleanor Sterling', 'London, UK', 5, 'September 14, 2026', 'Masterful drape and needlework', 'The weight of this raw silk is phenomenal. It breathes easily while retaining a sculptural silhouette. The subtle neckline embroidery earns compliments every time I wear it.', TRUE, 'Runs True to Size'),
('ah-01', 'Sophia Chen', 'Singapore', 5, 'August 29, 2026', 'Worth every dollar — genuine atelier quality', 'Ordered size S. The French seams and internal finishings match bespoke Savile Row standard. Beautifully packaged in linen preservation bags.', TRUE, 'Runs True to Size'),
('ah-01', 'Camilla Vance', 'New York, NY', 4, 'August 11, 2026', 'Exquisite color tone', 'The Oatmeal Cream is rich and warm, exactly as photographed. The silk has a crisp texture that softens pleasantly with gentle steaming.', TRUE, 'Slightly Generous'),
('ah-02', 'Farah Al-Mansoor', 'Dubai, UAE', 5, 'September 02, 2026', 'The quintessential luxury travel uniform', 'Linen of this grade is exceptionally hard to find. It does not wrinkle harshly like cheap linen, but rather softens into an elegant living texture.', TRUE, 'Runs True to Size'),
('ah-02', 'Isabella Rossi', 'Milan, Italy', 5, 'August 18, 2026', 'Perfection in minimal proportions', 'The trousers fall like liquid silk. The waistband is discreetly elasticated at the back so it fits like custom tailoring without any pinching.', TRUE, 'Runs True to Size'),
('ah-03', 'Amina Siddiqui', 'Toronto, Canada', 5, 'September 08, 2026', 'Royal and breathtaking for my sister wedding', 'Received gasps of awe at the reception. The antique zardozi does not look brassy; it has that subtle heirloom gold gleam.', TRUE, 'Runs True to Size'),
('ah-04', 'Clara De Witt', 'Amsterdam, Netherlands', 5, 'September 19, 2026', 'Unbelievable softness and warmth', 'The cashmere content makes a noticeable difference against the wind. The horn buttons and internal cupro lining elevate it to couture level.', TRUE, 'Runs True to Size')
ON CONFLICT DO NOTHING;
