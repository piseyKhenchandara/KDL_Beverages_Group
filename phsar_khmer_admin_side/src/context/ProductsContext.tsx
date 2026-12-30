import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export interface Product {
  id: string
  code: string
  name: string
  category: 'Fruit' | 'Vegetable' | 'Milk' | 'Dairy' | 'Beverage' | 'Snack'
  unit: 'kg' | 'piece' | 'box' | 'crate' | 'carton' | 'liter'
  supplier: string
  cost_price: number | null
  sell_price: number | null
  shelf_life_days: number | null
  reorder_minimum: number | null
  image_url?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CatalogItem {
  id: string
  code: string
  name: string
  category: Product['category']
  unit: Product['unit']
  supplier: string
  cost_price: number | null
  min_order_qty: number | null
  safety_stock: number | null
  notes: string
  is_active: boolean
  linked_product_id?: string
  created_at: string
  updated_at: string
}

export interface PurchaseOrderLine {
  catalog_item_id: string
  product_name: string
  code: string
  unit: Product['unit']
  quantity: number
  unit_cost: number | null
  min_order_qty: number | null
}

export interface PurchaseOrder {
  id: string
  order_id: string
  supplier: string
  lines: PurchaseOrderLine[]
  total_cost: number
  status: 'awaiting_delivery' | 'partially_received' | 'received' | 'cancelled'
  order_date: string
  expected_date: string | null
  notes: string
  created_at: string
}

export interface StockInEntry {
  id: string
  product_id: string
  quantity: number
  expected_qty: number
  damaged_quantity: number
  date_received: string
  supplier: string
  cost_per_unit: number | null
  batch_note: string
  delivery_id: string
  status: 'complete' | 'partial' | 'pending' | 'resolved-short'
  created_at: string
}

export interface SalesOrderItem {
  id: number
  product_id: string
  productName: string
  quantity: number
  unitName: string
  unit_price?: number
}

export interface SalesOrder {
  id: number
  code: string
  receiverName: string
  receiverAddress: string
  status: 'pending' | 'ready' | 'out_for_delivery' | 'awaiting_payment' | 'delivered'
  order_type: 'delivery' | 'walk_in'
  payment_method: 'cash' | 'bank_transfer' | null
  bank?: 'aba' | 'acleda' | 'chipmong' | 'wing'
  payment_status: 'paid' | 'unpaid' | 'partial'
  delivery_fee: number
  itemCount: number
  items: SalesOrderItem[]
  lastUpdateAt: string
  createdAt: string
  deliverer?: string
}

export interface Payment {
  id: string
  payment_id: string
  direction: 'outgoing' | 'incoming'
  party_name: string
  related_order_id: string | null
  related_order_code: string | null
  amount: number
  amount_paid: number
  payment_date: string | null
  due_date: string | null
  method: 'cash' | 'bank_transfer' | 'other' | null
  status: 'unpaid' | 'partial' | 'paid'
  notes: string
  created_at: string
}

export interface Banner {
  id: string
  title: string
  subtitle: string
  image_url: string
  link: string
  is_active: boolean
  order: number
  created_at: string
}

const SEED_BANNERS: Banner[] = [
  { id: 'ban-001', title: 'Fresh Vegetables Daily', subtitle: 'Delivered to your door', image_url: '/banners/hero-basket.jpg', link: '/shop', is_active: true, order: 1, created_at: '2026-08-01T08:00:00Z' },
  { id: 'ban-002', title: 'Special Promotion', subtitle: 'Up to 30% off selected items', image_url: '/banners/second banner.webp', link: '/shop', is_active: true, order: 2, created_at: '2026-08-01T08:00:00Z' },
  { id: 'ban-003', title: 'Fresh Meat & More', subtitle: 'Premium quality products', image_url: '/banners/meat/banner-meat2.png', link: '/shop', is_active: true, order: 3, created_at: '2026-08-01T08:00:00Z' },
]

export interface StockCountEntry {
  id: string
  product_id: string
  count_date: string
  opening_balance: number
  usable_received: number
  sold: number
  returns: number
  near_expiry: number
  damaged: number
  expected_quantity: number
  counted_quantity: number
  spoilage_quantity: number
  final_total: number
  variance: number
  remark: string
  counted_by: string
  created_at: string
}

const SEED_STOCK_COUNTS: StockCountEntry[] = [
  // Aug 5 counts
  { id: 'sc-001', product_id: 'p001', count_date: '2026-08-05', opening_balance: 20, usable_received: 100, sold: 15, returns: 0, near_expiry: 0, damaged: 2, expected_quantity: 103, counted_quantity: 103, spoilage_quantity: 2, final_total: 103, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-05T18:00:00Z' },
  { id: 'sc-002', product_id: 'p003', count_date: '2026-08-05', opening_balance: 10, usable_received: 40, sold: 12, returns: 0, near_expiry: 5, damaged: 0, expected_quantity: 33, counted_quantity: 33, spoilage_quantity: 0, final_total: 33, variance: 0, remark: '5kg near expiry', counted_by: 'Sales Admin', created_at: '2026-08-05T18:00:00Z' },
  { id: 'sc-003', product_id: 'p020', count_date: '2026-08-05', opening_balance: 30, usable_received: 60, sold: 20, returns: 0, near_expiry: 0, damaged: 3, expected_quantity: 67, counted_quantity: 65, spoilage_quantity: 3, final_total: 65, variance: -2, remark: '2 damaged not recorded', counted_by: 'Sales Admin', created_at: '2026-08-05T18:00:00Z' },
  { id: 'sc-004', product_id: 'p010', count_date: '2026-08-05', opening_balance: 15, usable_received: 50, sold: 18, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 47, counted_quantity: 47, spoilage_quantity: 0, final_total: 47, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-05T18:00:00Z' },
  { id: 'sc-005', product_id: 'p002', count_date: '2026-08-05', opening_balance: 25, usable_received: 50, sold: 10, returns: 0, near_expiry: 0, damaged: 2, expected_quantity: 63, counted_quantity: 63, spoilage_quantity: 2, final_total: 63, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-05T18:00:00Z' },
  // Aug 6 counts
  { id: 'sc-006', product_id: 'p001', count_date: '2026-08-06', opening_balance: 103, usable_received: 0, sold: 22, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 81, counted_quantity: 81, spoilage_quantity: 0, final_total: 81, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-06T18:00:00Z' },
  { id: 'sc-007', product_id: 'p003', count_date: '2026-08-06', opening_balance: 33, usable_received: 24, sold: 15, returns: 0, near_expiry: 3, damaged: 1, expected_quantity: 38, counted_quantity: 38, spoilage_quantity: 1, final_total: 38, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-06T18:00:00Z' },
  { id: 'sc-008', product_id: 'p020', count_date: '2026-08-06', opening_balance: 65, usable_received: 40, sold: 25, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 80, counted_quantity: 80, spoilage_quantity: 0, final_total: 80, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-06T18:00:00Z' },
  { id: 'sc-009', product_id: 'p012', count_date: '2026-08-06', opening_balance: 0, usable_received: 35, sold: 8, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 27, counted_quantity: 27, spoilage_quantity: 0, final_total: 27, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-06T18:00:00Z' },
  { id: 'sc-010', product_id: 'p013', count_date: '2026-08-06', opening_balance: 0, usable_received: 50, sold: 12, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 38, counted_quantity: 38, spoilage_quantity: 0, final_total: 38, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-06T18:00:00Z' },
  // Aug 7 counts
  { id: 'sc-011', product_id: 'p001', count_date: '2026-08-07', opening_balance: 81, usable_received: 75, sold: 30, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 126, counted_quantity: 126, spoilage_quantity: 0, final_total: 126, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-07T18:00:00Z' },
  { id: 'sc-012', product_id: 'p003', count_date: '2026-08-07', opening_balance: 38, usable_received: 25, sold: 20, returns: 0, near_expiry: 2, damaged: 0, expected_quantity: 41, counted_quantity: 40, spoilage_quantity: 0, final_total: 40, variance: -1, remark: '1kg unaccounted', counted_by: 'Sales Admin', created_at: '2026-08-07T18:00:00Z' },
  { id: 'sc-013', product_id: 'p020', count_date: '2026-08-07', opening_balance: 80, usable_received: 0, sold: 35, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 45, counted_quantity: 45, spoilage_quantity: 0, final_total: 45, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-07T18:00:00Z' },
  { id: 'sc-014', product_id: 'p002', count_date: '2026-08-07', opening_balance: 63, usable_received: 60, sold: 20, returns: 0, near_expiry: 0, damaged: 4, expected_quantity: 99, counted_quantity: 99, spoilage_quantity: 4, final_total: 99, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-07T18:00:00Z' },
  { id: 'sc-015', product_id: 'p006', count_date: '2026-08-07', opening_balance: 0, usable_received: 90, sold: 15, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 75, counted_quantity: 75, spoilage_quantity: 0, final_total: 75, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-07T18:00:00Z' },
  { id: 'sc-016', product_id: 'p015', count_date: '2026-08-07', opening_balance: 0, usable_received: 30, sold: 8, returns: 0, near_expiry: 0, damaged: 0, expected_quantity: 22, counted_quantity: 22, spoilage_quantity: 0, final_total: 22, variance: 0, remark: '', counted_by: 'Sales Admin', created_at: '2026-08-07T18:00:00Z' },
]

const SEED_PRODUCTS: Product[] = [
  // Vegetables
  { id: 'p001', code: 'VEG001', name: 'Fresh Cabbage', category: 'Vegetable', unit: 'kg', supplier: 'Local Farm', cost_price: 1.50, sell_price: 2.50, shelf_life_days: 7, reorder_minimum: 50, image_url: '/products/leafy-greens/ice-berg.png', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p002', code: 'VEG002', name: 'Organic Carrot', category: 'Vegetable', unit: 'kg', supplier: 'Local Farm', cost_price: 2.00, sell_price: 3.00, shelf_life_days: 14, reorder_minimum: 30, image_url: '/products/root-vegetables/carrot.png', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p003', code: 'VEG003', name: 'Red Tomato', category: 'Vegetable', unit: 'kg', supplier: 'Chip Mong', cost_price: 2.50, sell_price: 4.00, shelf_life_days: 5, reorder_minimum: 40, image_url: '/products/root-vegetables/tomato.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p004', code: 'VEG004', name: 'Crisp Lettuce', category: 'Vegetable', unit: 'piece', supplier: 'Local Farm', cost_price: 1.00, sell_price: 2.00, shelf_life_days: 3, reorder_minimum: 20, image_url: '/products/leafy-greens/spinach.png', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p005', code: 'VEG005', name: 'Bell Pepper', category: 'Vegetable', unit: 'kg', supplier: 'Chip Mong', cost_price: 3.00, sell_price: 5.00, shelf_life_days: 7, reorder_minimum: 25, image_url: '/products/vegetables/bell_pepper.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p006', code: 'VEG006', name: 'Yellow Onion', category: 'Vegetable', unit: 'kg', supplier: 'Local Farm', cost_price: 1.80, sell_price: 2.80, shelf_life_days: 30, reorder_minimum: 60, image_url: '/products/vegetables/onion.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },

  // Fruits
  { id: 'p010', code: 'FRT001', name: 'Sweet Banana', category: 'Fruit', unit: 'kg', supplier: 'Local Farm', cost_price: 1.50, sell_price: 2.50, shelf_life_days: 7, reorder_minimum: 50, image_url: '/products/fruits/banana.png', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p011', code: 'FRT002', name: 'Ripe Mango', category: 'Fruit', unit: 'kg', supplier: 'Local Farm', cost_price: 3.00, sell_price: 5.00, shelf_life_days: 5, reorder_minimum: 30, image_url: '/products/fruits/mango.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p012', code: 'FRT003', name: 'Red Apple', category: 'Fruit', unit: 'kg', supplier: 'Imported', cost_price: 4.00, sell_price: 6.00, shelf_life_days: 14, reorder_minimum: 20, image_url: '/products/fruits/apple.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p013', code: 'FRT004', name: 'Fresh Orange', category: 'Fruit', unit: 'kg', supplier: 'Imported', cost_price: 3.50, sell_price: 5.50, shelf_life_days: 10, reorder_minimum: 25, image_url: '/products/fruits/orange.png', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p014', code: 'FRT005', name: 'Seedless Grape', category: 'Fruit', unit: 'kg', supplier: 'Imported', cost_price: 5.00, sell_price: 8.00, shelf_life_days: 5, reorder_minimum: 15, image_url: '/products/fruits/grapes.png', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p015', code: 'FRT006', name: 'Sweet Watermelon', category: 'Fruit', unit: 'piece', supplier: 'Local Farm', cost_price: 4.00, sell_price: 7.00, shelf_life_days: 7, reorder_minimum: 10, image_url: '/products/fruits/watermelon.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },

  // Milk & Dairy
  { id: 'p020', code: 'MLK001', name: 'Fresh Whole Milk 1L', category: 'Milk', unit: 'piece', supplier: 'Chip Mong', cost_price: 2.50, sell_price: 3.50, shelf_life_days: 7, reorder_minimum: 40, image_url: '/products/dairy/milk.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p021', code: 'MLK002', name: 'Greek Yogurt 500ml', category: 'Dairy', unit: 'piece', supplier: 'Chip Mong', cost_price: 1.80, sell_price: 2.80, shelf_life_days: 14, reorder_minimum: 30, image_url: '/products/dairy/yogurt.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p022', code: 'MLK003', name: 'Cheddar Cheese Block', category: 'Dairy', unit: 'piece', supplier: 'Imported', cost_price: 5.00, sell_price: 8.00, shelf_life_days: 30, reorder_minimum: 15, image_url: '/products/dairy/cheese.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p023', code: 'MLK004', name: 'Creamy Butter 200g', category: 'Dairy', unit: 'piece', supplier: 'Imported', cost_price: 3.00, sell_price: 4.50, shelf_life_days: 60, reorder_minimum: 20, image_url: '/products/dairy/butter.jpg', is_active: false, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-08-01T08:00:00Z' },

  // Beverages
  { id: 'p024', code: 'BEV001', name: 'Natural Mineral Water 500ml', category: 'Beverage', unit: 'piece', supplier: 'Chip Mong', cost_price: 0.50, sell_price: 1.00, shelf_life_days: 365, reorder_minimum: 200, image_url: '/products/beverages/water.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p025', code: 'BEV002', name: 'Cola Classic 330ml', category: 'Beverage', unit: 'piece', supplier: 'Imported', cost_price: 0.75, sell_price: 1.50, shelf_life_days: 180, reorder_minimum: 150, image_url: '/products/beverages/cola.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p026', code: 'BEV003', name: 'Fresh Orange Juice 1L', category: 'Beverage', unit: 'piece', supplier: 'Local Farm', cost_price: 2.00, sell_price: 3.50, shelf_life_days: 14, reorder_minimum: 50, image_url: '/products/beverages/juice.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p027', code: 'BEV004', name: 'Energy Drink 250ml', category: 'Beverage', unit: 'piece', supplier: 'Imported', cost_price: 1.50, sell_price: 3.00, shelf_life_days: 270, reorder_minimum: 80, image_url: '/products/beverages/energy_drink.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },

  // Snacks
  { id: 'p028', code: 'SNA001', name: 'Salted Potato Chips 50g', category: 'Snack', unit: 'piece', supplier: 'Imported', cost_price: 0.80, sell_price: 1.50, shelf_life_days: 120, reorder_minimum: 100, image_url: '/products/snacks/chips.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p029', code: 'SNA002', name: 'Butter Cookies Pack 250g', category: 'Snack', unit: 'piece', supplier: 'Imported', cost_price: 1.20, sell_price: 2.50, shelf_life_days: 90, reorder_minimum: 60, image_url: '/products/snacks/biscuits.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'p030', code: 'SNA003', name: 'Milk Chocolate Bar 100g', category: 'Snack', unit: 'piece', supplier: 'Imported', cost_price: 1.00, sell_price: 2.00, shelf_life_days: 180, reorder_minimum: 75, image_url: '/products/snacks/chocolate.jpg', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
]

const SEED_CATALOG: CatalogItem[] = [
  { id: 'cat001', code: 'VEG001', name: 'Fresh Cabbage', category: 'Vegetable', unit: 'kg', supplier: 'Local Farm', cost_price: 1.40, min_order_qty: 20, safety_stock: 10, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'cat002', code: 'VEG002', name: 'Organic Carrot', category: 'Vegetable', unit: 'kg', supplier: 'Local Farm', cost_price: 1.90, min_order_qty: 15, safety_stock: 8, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'cat003', code: 'VEG003', name: 'Red Tomato', category: 'Vegetable', unit: 'kg', supplier: 'Chip Mong', cost_price: 2.50, min_order_qty: 20, safety_stock: 15, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'cat004', code: 'FRT001', name: 'Sweet Banana', category: 'Fruit', unit: 'kg', supplier: 'Local Farm', cost_price: 1.45, min_order_qty: 25, safety_stock: 12, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'cat005', code: 'MLK001', name: 'Fresh Whole Milk 1L', category: 'Milk', unit: 'piece', supplier: 'Chip Mong', cost_price: 2.40, min_order_qty: 30, safety_stock: 20, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'cat006', code: 'BEV001', name: 'Natural Mineral Water 500ml', category: 'Beverage', unit: 'piece', supplier: 'Chip Mong', cost_price: 0.45, min_order_qty: 100, safety_stock: 50, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'cat007', code: 'BEV002', name: 'Cola Classic 330ml', category: 'Beverage', unit: 'piece', supplier: 'Imported', cost_price: 0.70, min_order_qty: 80, safety_stock: 40, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
  { id: 'cat008', code: 'SNA001', name: 'Salted Potato Chips 50g', category: 'Snack', unit: 'piece', supplier: 'Imported', cost_price: 0.75, min_order_qty: 60, safety_stock: 30, notes: '', is_active: true, created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-01T08:00:00Z' },
]

const SEED_STOCK_IN: StockInEntry[] = [
  // Aug 5 — Delivery #CM-001 (Chip Mong)
  { id: 'si001', product_id: 'p003', quantity: 40, expected_qty: 40, damaged_quantity: 0, date_received: '2026-08-05', supplier: 'Chip Mong', cost_per_unit: 2.50, batch_note: 'Slightly bruised batch', delivery_id: 'CM-001', status: 'complete', created_at: '2026-08-05T08:00:00Z' },
  { id: 'si002', product_id: 'p020', quantity: 60, expected_qty: 100, damaged_quantity: 3, date_received: '2026-08-05', supplier: 'Chip Mong', cost_per_unit: 2.40, batch_note: 'Partial delivery', delivery_id: 'CM-001', status: 'partial', created_at: '2026-08-05T08:00:00Z' },
  // Aug 5 — Delivery #LF-001 (Local Farm)
  { id: 'si003', product_id: 'p001', quantity: 100, expected_qty: 100, damaged_quantity: 0, date_received: '2026-08-05', supplier: 'Local Farm', cost_per_unit: 1.40, batch_note: 'Morning delivery', delivery_id: 'LF-001', status: 'complete', created_at: '2026-08-05T08:30:00Z' },
  { id: 'si004', product_id: 'p002', quantity: 50, expected_qty: 50, damaged_quantity: 2, date_received: '2026-08-05', supplier: 'Local Farm', cost_per_unit: 1.90, batch_note: '', delivery_id: 'LF-001', status: 'complete', created_at: '2026-08-05T08:30:00Z' },
  { id: 'si005', product_id: 'p010', quantity: 30, expected_qty: 80, damaged_quantity: 0, date_received: '2026-08-05', supplier: 'Local Farm', cost_per_unit: 1.45, batch_note: 'Partial — rest coming', delivery_id: 'LF-001', status: 'partial', created_at: '2026-08-05T08:30:00Z' },
  // Aug 6 — Delivery #CM-002 (Chip Mong) — restock from si002
  { id: 'si006', product_id: 'p020', quantity: 40, expected_qty: 40, damaged_quantity: 0, date_received: '2026-08-06', supplier: 'Chip Mong', cost_per_unit: 2.40, batch_note: 'Remaining from PO', delivery_id: 'CM-002', status: 'complete', created_at: '2026-08-06T09:00:00Z' },
  { id: 'si007', product_id: 'p003', quantity: 25, expected_qty: 50, damaged_quantity: 1, date_received: '2026-08-06', supplier: 'Chip Mong', cost_per_unit: 2.50, batch_note: 'Partial', delivery_id: 'CM-002', status: 'partial', created_at: '2026-08-06T09:15:00Z' },
  // Aug 6 — Delivery #LF-002 (Local Farm) — restock from si005
  { id: 'si008', product_id: 'p010', quantity: 50, expected_qty: 50, damaged_quantity: 0, date_received: '2026-08-06', supplier: 'Local Farm', cost_per_unit: 1.45, batch_note: 'Restock banana', delivery_id: 'LF-002', status: 'complete', created_at: '2026-08-06T07:30:00Z' },
  { id: 'si009', product_id: 'p011', quantity: 45, expected_qty: 45, damaged_quantity: 0, date_received: '2026-08-06', supplier: 'Local Farm', cost_per_unit: 3.00, batch_note: 'Ripe batch', delivery_id: 'LF-002', status: 'complete', created_at: '2026-08-06T10:00:00Z' },
  // Aug 6 — Delivery #IM-001 (Imported)
  { id: 'si010', product_id: 'p012', quantity: 35, expected_qty: 35, damaged_quantity: 0, date_received: '2026-08-06', supplier: 'Imported', cost_per_unit: 4.00, batch_note: 'Premium grade', delivery_id: 'IM-001', status: 'complete', created_at: '2026-08-06T11:00:00Z' },
  // Aug 7 — Delivery #CM-003 (Chip Mong) — restock from si007
  { id: 'si011', product_id: 'p003', quantity: 25, expected_qty: 25, damaged_quantity: 0, date_received: '2026-08-07', supplier: 'Chip Mong', cost_per_unit: 2.50, batch_note: 'Last from PO', delivery_id: 'CM-003', status: 'complete', created_at: '2026-08-07T08:00:00Z' },
  // Aug 7 — Delivery #LF-003 (Local Farm)
  { id: 'si012', product_id: 'p001', quantity: 75, expected_qty: 75, damaged_quantity: 0, date_received: '2026-08-07', supplier: 'Local Farm', cost_per_unit: 1.40, batch_note: 'Restock', delivery_id: 'LF-003', status: 'complete', created_at: '2026-08-07T08:30:00Z' },
  { id: 'si013', product_id: 'p002', quantity: 60, expected_qty: 100, damaged_quantity: 4, date_received: '2026-08-07', supplier: 'Local Farm', cost_per_unit: 1.90, batch_note: 'Partial — rest coming', delivery_id: 'LF-003', status: 'partial', created_at: '2026-08-07T09:00:00Z' },
  { id: 'si014', product_id: 'p004', quantity: 40, expected_qty: 40, damaged_quantity: 0, date_received: '2026-08-07', supplier: 'Local Farm', cost_per_unit: 1.00, batch_note: 'Crisp batch', delivery_id: 'LF-003', status: 'complete', created_at: '2026-08-07T09:30:00Z' },
  // Aug 7 — Delivery #IM-002 (Imported)
  { id: 'si015', product_id: 'p013', quantity: 50, expected_qty: 50, damaged_quantity: 0, date_received: '2026-08-07', supplier: 'Imported', cost_per_unit: 3.50, batch_note: '', delivery_id: 'IM-002', status: 'complete', created_at: '2026-08-07T10:00:00Z' },
  { id: 'si016', product_id: 'p014', quantity: 20, expected_qty: 20, damaged_quantity: 0, date_received: '2026-08-07', supplier: 'Imported', cost_per_unit: 5.00, batch_note: 'Seedless', delivery_id: 'IM-002', status: 'complete', created_at: '2026-08-07T10:30:00Z' },
  // Aug 8 — Delivery #CM-004 (Chip Mong) — partial: ordered 150 milk, only 100 sent
  { id: 'si017', product_id: 'p020', quantity: 100, expected_qty: 150, damaged_quantity: 5, date_received: '2026-08-08', supplier: 'Chip Mong', cost_per_unit: 2.40, batch_note: 'Partial — 50 more coming', delivery_id: 'CM-004', status: 'partial', created_at: '2026-08-08T08:00:00Z' },
  { id: 'si018', product_id: 'p005', quantity: 55, expected_qty: 55, damaged_quantity: 0, date_received: '2026-08-08', supplier: 'Chip Mong', cost_per_unit: 3.00, batch_note: 'Color mix', delivery_id: 'CM-004', status: 'complete', created_at: '2026-08-08T09:30:00Z' },
  // Aug 8 — Delivery #LF-004 (Local Farm) — restock from si013
  { id: 'si019', product_id: 'p002', quantity: 40, expected_qty: 40, damaged_quantity: 0, date_received: '2026-08-08', supplier: 'Local Farm', cost_per_unit: 1.90, batch_note: 'Restock carrot', delivery_id: 'LF-004', status: 'complete', created_at: '2026-08-08T08:30:00Z' },
  { id: 'si020', product_id: 'p010', quantity: 65, expected_qty: 65, damaged_quantity: 0, date_received: '2026-08-08', supplier: 'Local Farm', cost_per_unit: 1.45, batch_note: '', delivery_id: 'LF-004', status: 'complete', created_at: '2026-08-08T08:30:00Z' },
  { id: 'si021', product_id: 'p015', quantity: 30, expected_qty: 30, damaged_quantity: 0, date_received: '2026-08-08', supplier: 'Local Farm', cost_per_unit: 4.00, batch_note: 'Weekend stock', delivery_id: 'LF-004', status: 'complete', created_at: '2026-08-08T09:00:00Z' },
  { id: 'si022', product_id: 'p006', quantity: 90, expected_qty: 90, damaged_quantity: 0, date_received: '2026-08-08', supplier: 'Local Farm', cost_per_unit: 1.80, batch_note: '', delivery_id: 'LF-004', status: 'complete', created_at: '2026-08-08T10:00:00Z' },
]

const SEED_SALES_ORDERS: SalesOrder[] = [
  { id: 1, code: 'ORD-081826-001', receiverName: 'រីលក្ខណ័', receiverAddress: '#12 ផ្លូវ 271, ភ្នំពេញ', order_type: 'delivery', status: 'delivered', payment_method: 'cash', payment_status: 'paid', delivery_fee: 2.00, itemCount: 3, items: [{ id: 101, product_id: 'p003', productName: 'Red Tomato', quantity: 8, unitName: 'kg', unit_price: 4.00 }, { id: 102, product_id: 'p010', productName: 'Sweet Banana', quantity: 12, unitName: 'kg', unit_price: 2.50 }, { id: 103, product_id: 'p001', productName: 'Fresh Cabbage', quantity: 5, unitName: 'kg', unit_price: 2.50 }], lastUpdateAt: '2026-08-19T14:00:00Z', createdAt: '2026-08-18T10:00:00Z' },
  { id: 2, code: 'ORD-081826-002', receiverName: 'ឃួន សុម៉ាលី', receiverAddress: '#45 ផ្លូវ 63, សែនសុខ', order_type: 'delivery', status: 'delivered', payment_method: 'bank_transfer', bank: 'aba', payment_status: 'paid', delivery_fee: 1.50, itemCount: 2, items: [{ id: 201, product_id: 'p003', productName: 'Red Tomato', quantity: 5, unitName: 'kg', unit_price: 4.00 }, { id: 202, product_id: 'p010', productName: 'Sweet Banana', quantity: 10, unitName: 'kg', unit_price: 2.50 }], lastUpdateAt: '2026-08-19T09:00:00Z', createdAt: '2026-08-18T08:00:00Z' },
  { id: 3, code: 'ORD-081826-003', receiverName: 'ហែម ស្រីពេជ្រ', receiverAddress: '#78 ផ្លូវ 598, ទួលគោក', order_type: 'walk_in', status: 'delivered', payment_method: 'cash', payment_status: 'paid', delivery_fee: 0, itemCount: 2, items: [{ id: 301, product_id: 'p011', productName: 'Ripe Mango', quantity: 20, unitName: 'kg', unit_price: 5.00 }, { id: 302, product_id: 'p002', productName: 'Organic Carrot', quantity: 8, unitName: 'kg', unit_price: 3.00 }], lastUpdateAt: '2026-08-19T16:00:00Z', createdAt: '2026-08-18T12:00:00Z' },
  { id: 4, code: 'ORD-082426-001', receiverName: 'ប៊ុន សុជាតិ', receiverAddress: '#32 ផ្លូវ 128, ចំការមន', order_type: 'delivery', status: 'out_for_delivery', payment_method: null, payment_status: 'unpaid', delivery_fee: 2.00, itemCount: 2, items: [{ id: 401, product_id: 'p003', productName: 'Red Tomato', quantity: 15, unitName: 'kg', unit_price: 4.00 }, { id: 402, product_id: 'p015', productName: 'Sweet Watermelon', quantity: 5, unitName: 'piece', unit_price: 7.00 }], lastUpdateAt: '2026-08-25T11:00:00Z', createdAt: '2026-08-24T07:00:00Z' },
  { id: 5, code: 'ORD-082426-002', receiverName: 'នី សុភា', receiverAddress: '#65 ផ្លូវ 360, ដង្កោ', order_type: 'delivery', status: 'ready', payment_method: null, payment_status: 'unpaid', delivery_fee: 1.50, itemCount: 1, items: [{ id: 501, product_id: 'p001', productName: 'Fresh Cabbage', quantity: 20, unitName: 'kg', unit_price: 2.50 }], lastUpdateAt: '2026-08-25T08:00:00Z', createdAt: '2026-08-24T06:00:00Z' },
  { id: 6, code: 'ORD-081926-001', receiverName: 'សុខ វណ្ណា', receiverAddress: '#98 ផ្លូវ 182, រុស្សីកែវ', order_type: 'walk_in', status: 'delivered', payment_method: 'bank_transfer', bank: 'acleda', payment_status: 'paid', delivery_fee: 0, itemCount: 2, items: [{ id: 601, product_id: 'p004', productName: 'Crisp Lettuce', quantity: 10, unitName: 'piece', unit_price: 2.00 }, { id: 602, product_id: 'p005', productName: 'Bell Pepper', quantity: 6, unitName: 'kg', unit_price: 5.00 }], lastUpdateAt: '2026-08-20T10:00:00Z', createdAt: '2026-08-19T08:00:00Z' },
  { id: 7, code: 'ORD-081926-002', receiverName: 'ចេង សុភ័ក្រ', receiverAddress: '#15 ផ្លូវ 215, មានជ័យ', order_type: 'delivery', status: 'delivered', payment_method: 'bank_transfer', bank: 'chipmong', payment_status: 'paid', delivery_fee: 3.00, itemCount: 2, items: [{ id: 701, product_id: 'p011', productName: 'Ripe Mango', quantity: 12, unitName: 'kg', unit_price: 5.00 }, { id: 702, product_id: 'p012', productName: 'Red Apple', quantity: 8, unitName: 'kg', unit_price: 6.00 }], lastUpdateAt: '2026-08-20T16:00:00Z', createdAt: '2026-08-19T12:00:00Z' },
  { id: 8, code: 'ORD-082426-003', receiverName: 'ហួត រតនា', receiverAddress: '#75 ផ្លូវ 430, ព្រែកព្នៅ', order_type: 'delivery', status: 'pending', payment_method: null, payment_status: 'unpaid', delivery_fee: 2.50, itemCount: 2, items: [{ id: 801, product_id: 'p013', productName: 'Fresh Orange', quantity: 14, unitName: 'kg', unit_price: 5.50 }, { id: 802, product_id: 'p014', productName: 'Seedless Grape', quantity: 7, unitName: 'kg', unit_price: 8.00 }], lastUpdateAt: '2026-08-25T12:00:00Z', createdAt: '2026-08-24T10:00:00Z' },
  { id: 9, code: 'ORD-082526-001', receiverName: 'កុយ សុវណ្ណ', receiverAddress: '#22 ផ្លូវ 310, ច្បារអំពៅ', order_type: 'walk_in', status: 'pending', payment_method: null, payment_status: 'unpaid', delivery_fee: 0, itemCount: 1, items: [{ id: 901, product_id: 'p001', productName: 'Fresh Cabbage', quantity: 18, unitName: 'kg', unit_price: 2.50 }], lastUpdateAt: '2026-08-25T13:00:00Z', createdAt: '2026-08-25T09:00:00Z' },
  { id: 10, code: 'ORD-082126-001', receiverName: 'ធី ស្រីមុំ', receiverAddress: '#10 ផ្លូវ 105, ភ្នំពេញ', order_type: 'delivery', status: 'delivered', payment_method: 'bank_transfer', bank: 'wing', payment_status: 'paid', delivery_fee: 2.00, itemCount: 2, items: [{ id: 1001, product_id: 'p010', productName: 'Sweet Banana', quantity: 18, unitName: 'kg', unit_price: 2.50 }, { id: 1002, product_id: 'p011', productName: 'Ripe Mango', quantity: 10, unitName: 'kg', unit_price: 5.00 }], lastUpdateAt: '2026-08-22T10:00:00Z', createdAt: '2026-08-21T08:00:00Z' },
  { id: 11, code: 'ORD-082026-001', receiverName: 'អ៊ុក សុភា', receiverAddress: '#55 ផ្លូវ 472, សែនសុខ', order_type: 'walk_in', status: 'delivered', payment_method: 'cash', payment_status: 'paid', delivery_fee: 0, itemCount: 1, items: [{ id: 1101, product_id: 'p015', productName: 'Sweet Watermelon', quantity: 3, unitName: 'piece', unit_price: 7.00 }], lastUpdateAt: '2026-08-21T14:00:00Z', createdAt: '2026-08-20T10:00:00Z' },
  { id: 12, code: 'ORD-082426-004', receiverName: 'សែម វិសាល', receiverAddress: '#33 ផ្លូវ 271, ភ្នំពេញ', order_type: 'delivery', status: 'out_for_delivery', payment_method: 'bank_transfer', bank: 'aba', payment_status: 'partial', delivery_fee: 2.00, itemCount: 2, items: [{ id: 1201, product_id: 'p003', productName: 'Red Tomato', quantity: 10, unitName: 'kg', unit_price: 4.00 }, { id: 1202, product_id: 'p002', productName: 'Organic Carrot', quantity: 6, unitName: 'kg', unit_price: 3.00 }], lastUpdateAt: '2026-08-25T10:00:00Z', createdAt: '2026-08-24T08:00:00Z' },
  { id: 13, code: 'ORD-082426-005', receiverName: 'រ៉ន ចាន់ថា', receiverAddress: '#88 ផ្លូវ 199, ចំការមន', order_type: 'delivery', status: 'ready', payment_method: null, payment_status: 'unpaid', delivery_fee: 2.50, itemCount: 2, items: [{ id: 1301, product_id: 'p006', productName: 'Yellow Onion', quantity: 8, unitName: 'kg', unit_price: 2.80 }, { id: 1302, product_id: 'p012', productName: 'Red Apple', quantity: 5, unitName: 'kg', unit_price: 6.00 }], lastUpdateAt: '2026-08-25T09:00:00Z', createdAt: '2026-08-24T11:00:00Z' },
  { id: 14, code: 'ORD-082226-001', receiverName: 'ប៉ែន សុជាតា', receiverAddress: '#44 ផ្លូវ 63, ដង្កោ', order_type: 'walk_in', status: 'delivered', payment_method: 'cash', payment_status: 'paid', delivery_fee: 0, itemCount: 3, items: [{ id: 1401, product_id: 'p020', productName: 'Fresh Whole Milk 1L', quantity: 10, unitName: 'piece', unit_price: 3.50 }, { id: 1402, product_id: 'p021', productName: 'Greek Yogurt 500ml', quantity: 6, unitName: 'piece', unit_price: 2.80 }, { id: 1403, product_id: 'p024', productName: 'Natural Mineral Water 500ml', quantity: 24, unitName: 'piece', unit_price: 1.00 }], lastUpdateAt: '2026-08-23T15:00:00Z', createdAt: '2026-08-22T09:00:00Z' },
  { id: 15, code: 'ORD-082126-002', receiverName: 'ជិន ដារ៉ា', receiverAddress: '#77 ផ្លូវ 136, ទួលគោក', order_type: 'delivery', status: 'delivered', payment_method: 'bank_transfer', bank: 'acleda', payment_status: 'paid', delivery_fee: 2.00, itemCount: 2, items: [{ id: 1501, product_id: 'p001', productName: 'Fresh Cabbage', quantity: 15, unitName: 'kg', unit_price: 2.50 }, { id: 1502, product_id: 'p005', productName: 'Bell Pepper', quantity: 4, unitName: 'kg', unit_price: 5.00 }], lastUpdateAt: '2026-08-22T16:00:00Z', createdAt: '2026-08-21T14:00:00Z' },
  { id: 16, code: 'ORD-082526-002', receiverName: 'ស្រី លក្ខិណា', receiverAddress: '#18 ផ្លូវ 169, ភ្នំពេញ', order_type: 'delivery', status: 'pending', payment_method: 'bank_transfer', bank: 'aba', payment_status: 'paid', delivery_fee: 2.00, itemCount: 2, items: [{ id: 1601, product_id: 'p003', productName: 'Red Tomato', quantity: 10, unitName: 'kg', unit_price: 4.00 }, { id: 1602, product_id: 'p011', productName: 'Ripe Mango', quantity: 6, unitName: 'kg', unit_price: 5.00 }], lastUpdateAt: '2026-08-25T14:00:00Z', createdAt: '2026-08-25T10:00:00Z' },
  { id: 17, code: 'ORD-082426-006', receiverName: 'ណារី សុខា', receiverAddress: '#55 ផ្លូវ 310, ចំការមន', order_type: 'walk_in', status: 'delivered', payment_method: 'cash', payment_status: 'paid', delivery_fee: 0, itemCount: 3, items: [{ id: 1701, product_id: 'p025', productName: 'Cola Classic 330ml', quantity: 24, unitName: 'piece', unit_price: 1.50 }, { id: 1702, product_id: 'p028', productName: 'Salted Potato Chips 50g', quantity: 12, unitName: 'piece', unit_price: 1.50 }, { id: 1703, product_id: 'p029', productName: 'Butter Cookies Pack 250g', quantity: 8, unitName: 'piece', unit_price: 2.50 }], lastUpdateAt: '2026-08-24T11:00:00Z', createdAt: '2026-08-24T09:00:00Z' },
  { id: 18, code: 'ORD-082426-007', receiverName: 'វណ្ណ ចន្ទា', receiverAddress: '#102 ផ្លូវ 271, ទួលគោក', order_type: 'delivery', status: 'out_for_delivery', payment_method: 'bank_transfer', bank: 'wing', payment_status: 'paid', delivery_fee: 2.50, itemCount: 2, items: [{ id: 1801, product_id: 'p012', productName: 'Red Apple', quantity: 10, unitName: 'kg', unit_price: 6.00 }, { id: 1802, product_id: 'p013', productName: 'Fresh Orange', quantity: 8, unitName: 'kg', unit_price: 5.50 }], lastUpdateAt: '2026-08-25T09:30:00Z', createdAt: '2026-08-24T15:00:00Z' },
  { id: 19, code: 'ORD-082526-003', receiverName: 'ពិសី មករា', receiverAddress: '#34 ផ្លូវ 598, សែនសុខ', order_type: 'delivery', status: 'ready', payment_method: null, payment_status: 'unpaid', delivery_fee: 1.50, itemCount: 3, items: [{ id: 1901, product_id: 'p022', productName: 'Cheddar Cheese Block', quantity: 3, unitName: 'piece', unit_price: 8.00 }, { id: 1902, product_id: 'p026', productName: 'Fresh Orange Juice 1L', quantity: 6, unitName: 'piece', unit_price: 3.50 }, { id: 1903, product_id: 'p030', productName: 'Milk Chocolate Bar 100g', quantity: 10, unitName: 'piece', unit_price: 2.00 }], lastUpdateAt: '2026-08-25T10:30:00Z', createdAt: '2026-08-25T08:00:00Z' },
  { id: 20, code: 'ORD-082226-002', receiverName: 'ចាន់ ដារា', receiverAddress: '#67 ផ្លូវ 136, ដង្កោ', order_type: 'delivery', status: 'delivered', payment_method: 'bank_transfer', bank: 'aba', payment_status: 'paid', delivery_fee: 2.00, itemCount: 3, items: [{ id: 2001, product_id: 'p010', productName: 'Sweet Banana', quantity: 15, unitName: 'kg', unit_price: 2.50 }, { id: 2002, product_id: 'p011', productName: 'Ripe Mango', quantity: 8, unitName: 'kg', unit_price: 5.00 }, { id: 2003, product_id: 'p014', productName: 'Seedless Grape', quantity: 4, unitName: 'kg', unit_price: 8.00 }], lastUpdateAt: '2026-08-23T16:00:00Z', createdAt: '2026-08-22T11:00:00Z' },
  { id: 21, code: 'ORD-082526-004', receiverName: 'លក្ខិណា ពេជ្រ', receiverAddress: '#9 ផ្លូវ 430, ភ្នំពេញ', order_type: 'walk_in', status: 'pending', payment_method: 'bank_transfer', bank: 'chipmong', payment_status: 'paid', delivery_fee: 0, itemCount: 2, items: [{ id: 2101, product_id: 'p004', productName: 'Crisp Lettuce', quantity: 20, unitName: 'piece', unit_price: 2.00 }, { id: 2102, product_id: 'p005', productName: 'Bell Pepper', quantity: 5, unitName: 'kg', unit_price: 5.00 }], lastUpdateAt: '2026-08-25T15:00:00Z', createdAt: '2026-08-25T13:00:00Z' },
  { id: 22, code: 'ORD-082126-003', receiverName: 'សុផល ចន្ទបុប្ផា', receiverAddress: '#23 ផ្លូវ 63, ទួលគោក', order_type: 'delivery', status: 'delivered', payment_method: 'cash', payment_status: 'paid', delivery_fee: 2.50, itemCount: 2, items: [{ id: 2201, product_id: 'p003', productName: 'Red Tomato', quantity: 20, unitName: 'kg', unit_price: 4.00 }, { id: 2202, product_id: 'p002', productName: 'Organic Carrot', quantity: 12, unitName: 'kg', unit_price: 3.00 }], lastUpdateAt: '2026-08-22T14:00:00Z', createdAt: '2026-08-21T10:00:00Z' },
  { id: 23, code: 'ORD-082526-005', receiverName: 'រតនា វិចិត្រ', receiverAddress: '#88 ផ្លូវ 199, ចំការមន', order_type: 'delivery', status: 'out_for_delivery', payment_method: null, payment_status: 'unpaid', delivery_fee: 3.00, itemCount: 2, items: [{ id: 2301, product_id: 'p012', productName: 'Red Apple', quantity: 18, unitName: 'kg', unit_price: 6.00 }, { id: 2302, product_id: 'p015', productName: 'Sweet Watermelon', quantity: 2, unitName: 'piece', unit_price: 7.00 }], lastUpdateAt: '2026-08-25T11:30:00Z', createdAt: '2026-08-25T07:00:00Z' },
  { id: 24, code: 'ORD-082226-003', receiverName: 'ហេង សំអាន', receiverAddress: '#41 ផ្លូវ 215, រុស្សីកែវ', order_type: 'walk_in', status: 'delivered', payment_method: 'bank_transfer', bank: 'chipmong', payment_status: 'paid', delivery_fee: 0, itemCount: 1, items: [{ id: 2401, product_id: 'p001', productName: 'Fresh Cabbage', quantity: 30, unitName: 'kg', unit_price: 2.50 }], lastUpdateAt: '2026-08-23T10:00:00Z', createdAt: '2026-08-22T14:00:00Z' },
  { id: 25, code: 'ORD-082526-006', receiverName: 'មាស ច័ន្ទថា', receiverAddress: '#76 ផ្លូវ 472, ដង្កោ', order_type: 'delivery', status: 'pending', payment_method: null, payment_status: 'unpaid', delivery_fee: 2.00, itemCount: 3, items: [{ id: 2501, product_id: 'p003', productName: 'Red Tomato', quantity: 8, unitName: 'kg', unit_price: 4.00 }, { id: 2502, product_id: 'p006', productName: 'Yellow Onion', quantity: 10, unitName: 'kg', unit_price: 2.80 }, { id: 2503, product_id: 'p013', productName: 'Fresh Orange', quantity: 6, unitName: 'kg', unit_price: 5.50 }], lastUpdateAt: '2026-08-25T14:30:00Z', createdAt: '2026-08-25T11:00:00Z' },
  { id: 26, code: 'ORD-082026-002', receiverName: 'ស្រីលក្ខណ៍ ចន្ទ', receiverAddress: '#13 ផ្លូវ 360, ភ្នំពេញ', order_type: 'delivery', status: 'delivered', payment_method: 'bank_transfer', bank: 'acleda', payment_status: 'paid', delivery_fee: 1.50, itemCount: 2, items: [{ id: 2601, product_id: 'p011', productName: 'Ripe Mango', quantity: 14, unitName: 'kg', unit_price: 5.00 }, { id: 2602, product_id: 'p010', productName: 'Sweet Banana', quantity: 20, unitName: 'kg', unit_price: 2.50 }], lastUpdateAt: '2026-08-21T15:00:00Z', createdAt: '2026-08-20T09:00:00Z' },
  { id: 27, code: 'ORD-081926-003', receiverName: 'ទេពី ណុប', receiverAddress: '#99 ផ្លូវ 105, សែនសុខ', order_type: 'walk_in', status: 'delivered', payment_method: 'cash', payment_status: 'paid', delivery_fee: 0, itemCount: 2, items: [{ id: 2701, product_id: 'p004', productName: 'Crisp Lettuce', quantity: 15, unitName: 'piece', unit_price: 2.00 }, { id: 2702, product_id: 'p002', productName: 'Organic Carrot', quantity: 10, unitName: 'kg', unit_price: 3.00 }], lastUpdateAt: '2026-08-20T13:00:00Z', createdAt: '2026-08-19T15:00:00Z' },
  { id: 28, code: 'ORD-082526-007', receiverName: 'ប៊ុណ្ណា ឈន', receiverAddress: '#28 ផ្លូវ 128, ទួលគោក', order_type: 'delivery', status: 'ready', payment_method: 'cash', payment_status: 'paid', delivery_fee: 2.00, itemCount: 2, items: [{ id: 2801, product_id: 'p014', productName: 'Seedless Grape', quantity: 5, unitName: 'kg', unit_price: 8.00 }, { id: 2802, product_id: 'p012', productName: 'Red Apple', quantity: 8, unitName: 'kg', unit_price: 6.00 }], lastUpdateAt: '2026-08-25T13:00:00Z', createdAt: '2026-08-25T10:30:00Z' },
  { id: 29, code: 'ORD-082126-004', receiverName: 'ស្រីនី ម៉ន', receiverAddress: '#52 ផ្លូវ 169, ចំការមន', order_type: 'delivery', status: 'delivered', payment_method: 'bank_transfer', bank: 'aba', payment_status: 'partial', delivery_fee: 2.50, itemCount: 3, items: [{ id: 2901, product_id: 'p001', productName: 'Fresh Cabbage', quantity: 25, unitName: 'kg', unit_price: 2.50 }, { id: 2902, product_id: 'p003', productName: 'Red Tomato', quantity: 12, unitName: 'kg', unit_price: 4.00 }, { id: 2903, product_id: 'p005', productName: 'Bell Pepper', quantity: 6, unitName: 'kg', unit_price: 5.00 }], lastUpdateAt: '2026-08-22T17:00:00Z', createdAt: '2026-08-21T12:00:00Z' },
  { id: 30, code: 'ORD-082526-008', receiverName: 'ពិទូ ស', receiverAddress: '#63 ផ្លូវ 310, ដង្កោ', order_type: 'walk_in', status: 'pending', payment_method: 'bank_transfer', bank: 'wing', payment_status: 'paid', delivery_fee: 0, itemCount: 1, items: [{ id: 3001, product_id: 'p013', productName: 'Fresh Orange', quantity: 20, unitName: 'kg', unit_price: 5.50 }], lastUpdateAt: '2026-08-25T15:30:00Z', createdAt: '2026-08-25T14:00:00Z' },
]

const SEED_PAYMENTS: Payment[] = [
  { id: 'pay-001', payment_id: 'PAY-001', direction: 'outgoing', party_name: 'Chip Mong', related_order_id: 'po-seed-001', related_order_code: 'PO-CM-001', amount: 490.00, amount_paid: 490.00, payment_date: '2026-08-07', due_date: '2026-08-10', method: 'bank_transfer', status: 'paid', notes: 'Paid in full', created_at: '2026-08-06T10:00:00Z' },
  { id: 'pay-002', payment_id: 'PAY-002', direction: 'outgoing', party_name: 'Local Farm', related_order_id: 'po-seed-002', related_order_code: 'PO-LF-001', amount: 226.00, amount_paid: 226.00, payment_date: '2026-08-08', due_date: '2026-08-12', method: 'cash', status: 'paid', notes: 'Paid in full', created_at: '2026-08-07T09:00:00Z' },
  // Incoming (customer sales) — all paid at order creation
  { id: 'pay-003', payment_id: 'PAY-003', direction: 'incoming', party_name: 'រីលក្ខណ៍', related_order_id: '1', related_order_code: 'ORD-081826-001', amount: 125.50, amount_paid: 125.50, payment_date: '2026-08-06', due_date: null, method: 'cash', status: 'paid', notes: 'Cash on delivery', created_at: '2026-08-06T14:00:00Z' },
  { id: 'pay-004', payment_id: 'PAY-004', direction: 'incoming', party_name: 'ឃួន សុម៉ាលី', related_order_id: '2', related_order_code: 'ORD-081826-002', amount: 89.00, amount_paid: 89.00, payment_date: '2026-08-07', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-07T08:00:00Z' },
  { id: 'pay-005', payment_id: 'PAY-005', direction: 'incoming', party_name: 'ហែម ស្រីពេជ្រ', related_order_id: '3', related_order_code: 'ORD-081826-003', amount: 156.00, amount_paid: 156.00, payment_date: '2026-08-05', due_date: null, method: 'cash', status: 'paid', notes: 'Cash', created_at: '2026-08-05T12:00:00Z' },
  { id: 'pay-006', payment_id: 'PAY-006', direction: 'incoming', party_name: 'ប៊ុន សុជាតិ', related_order_id: '4', related_order_code: 'ORD-082426-001', amount: 210.00, amount_paid: 210.00, payment_date: '2026-08-08', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-08T10:00:00Z' },
  { id: 'pay-007', payment_id: 'PAY-007', direction: 'incoming', party_name: 'នី សុភា', related_order_id: '5', related_order_code: 'ORD-082426-002', amount: 78.50, amount_paid: 78.50, payment_date: '2026-08-08', due_date: null, method: 'cash', status: 'paid', notes: 'Cash on delivery', created_at: '2026-08-08T11:00:00Z' },
  { id: 'pay-008', payment_id: 'PAY-008', direction: 'incoming', party_name: 'សុខ វណ្ណា', related_order_id: '6', related_order_code: 'ORD-081926-001', amount: 342.00, amount_paid: 342.00, payment_date: '2026-08-09', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-09T09:00:00Z' },
  { id: 'pay-009', payment_id: 'PAY-009', direction: 'incoming', party_name: 'ចេង សុភ័ក្រ', related_order_id: '7', related_order_code: 'ORD-081926-002', amount: 95.00, amount_paid: 95.00, payment_date: '2026-08-09', due_date: null, method: 'cash', status: 'paid', notes: 'Cash', created_at: '2026-08-09T14:00:00Z' },
  { id: 'pay-010', payment_id: 'PAY-010', direction: 'incoming', party_name: 'ហួត រតនា', related_order_id: '8', related_order_code: 'ORD-082426-003', amount: 167.50, amount_paid: 167.50, payment_date: '2026-08-10', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-10T08:00:00Z' },
  { id: 'pay-011', payment_id: 'PAY-011', direction: 'incoming', party_name: 'កុយ សុវណ្ណ', related_order_id: '9', related_order_code: 'ORD-082526-001', amount: 234.00, amount_paid: 234.00, payment_date: '2026-08-10', due_date: null, method: 'cash', status: 'paid', notes: 'Cash on delivery', created_at: '2026-08-10T15:00:00Z' },
  { id: 'pay-012', payment_id: 'PAY-012', direction: 'incoming', party_name: 'ធី ស្រីមុំ', related_order_id: '10', related_order_code: 'ORD-082126-001', amount: 112.00, amount_paid: 112.00, payment_date: '2026-08-11', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-11T10:00:00Z' },
  { id: 'pay-013', payment_id: 'PAY-013', direction: 'incoming', party_name: 'សុខ វណ្ណា', related_order_id: '26', related_order_code: 'ORD-082026-002', amount: 78.50, amount_paid: 78.50, payment_date: '2026-08-09', due_date: null, method: 'cash', status: 'paid', notes: 'Cash', created_at: '2026-08-09T12:00:00Z' },
  { id: 'pay-014', payment_id: 'PAY-014', direction: 'incoming', party_name: 'ចេង សុភ័ក្រ', related_order_id: '27', related_order_code: 'ORD-081926-003', amount: 185.00, amount_paid: 185.00, payment_date: '2026-08-10', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-10T10:00:00Z' },
  { id: 'pay-015', payment_id: 'PAY-015', direction: 'incoming', party_name: 'ហួត រតនា', related_order_id: '28', related_order_code: 'ORD-082526-007', amount: 92.00, amount_paid: 92.00, payment_date: '2026-08-10', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-10T15:00:00Z' },
  { id: 'pay-016', payment_id: 'PAY-016', direction: 'incoming', party_name: 'ធី ស្រីមុំ', related_order_id: '30', related_order_code: 'ORD-082526-008', amount: 145.00, amount_paid: 145.00, payment_date: '2026-08-11', due_date: null, method: 'cash', status: 'paid', notes: 'Cash on delivery', created_at: '2026-08-11T11:00:00Z' },
  { id: 'pay-017', payment_id: 'PAY-017', direction: 'incoming', party_name: 'សែម វិសាល', related_order_id: '32', related_order_code: 'ORD-0032', amount: 198.00, amount_paid: 198.00, payment_date: '2026-08-11', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-11T17:00:00Z' },
  { id: 'pay-018', payment_id: 'PAY-018', direction: 'incoming', party_name: 'ប៉ែន សុជាតា', related_order_id: '34', related_order_code: 'ORD-0034', amount: 167.00, amount_paid: 167.00, payment_date: '2026-08-10', due_date: null, method: 'cash', status: 'paid', notes: 'Cash', created_at: '2026-08-10T12:00:00Z' },
  { id: 'pay-019', payment_id: 'PAY-019', direction: 'incoming', party_name: 'ជិន ដារ៉ា', related_order_id: '35', related_order_code: 'ORD-0035', amount: 156.00, amount_paid: 156.00, payment_date: '2026-08-09', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-09T16:00:00Z' },
  { id: 'pay-020', payment_id: 'PAY-020', direction: 'incoming', party_name: 'ប៊ុន សុជាតិ', related_order_id: '39', related_order_code: 'ORD-0039', amount: 88.00, amount_paid: 88.00, payment_date: '2026-08-09', due_date: null, method: 'bank_transfer', status: 'paid', notes: 'Bank transfer', created_at: '2026-08-09T10:00:00Z' },
  { id: 'pay-021', payment_id: 'PAY-021', direction: 'outgoing', party_name: 'Imported', related_order_id: 'po-seed-005', related_order_code: 'PO-CM-004', amount: 540.00, amount_paid: 300.00, payment_date: '2026-08-10', due_date: '2026-08-15', method: 'bank_transfer', status: 'partial', notes: 'Partial payment', created_at: '2026-08-09T14:00:00Z' },
]

interface AppContextValue {
  products: Product[]
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
  stockIn: StockInEntry[]
  setStockIn: React.Dispatch<React.SetStateAction<StockInEntry[]>>
  catalog: CatalogItem[]
  setCatalog: React.Dispatch<React.SetStateAction<CatalogItem[]>>
  purchaseOrders: PurchaseOrder[]
  setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>
  salesOrders: SalesOrder[]
  setSalesOrders: React.Dispatch<React.SetStateAction<SalesOrder[]>>
  payments: Payment[]
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>
  stockCounts: StockCountEntry[]
  setStockCounts: React.Dispatch<React.SetStateAction<StockCountEntry[]>>
  banners: Banner[]
  setBanners: React.Dispatch<React.SetStateAction<Banner[]>>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS)
  const [stockIn, setStockIn] = useState<StockInEntry[]>(SEED_STOCK_IN)
  const [catalog, setCatalog] = useState<CatalogItem[]>(SEED_CATALOG)
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([
    { id: 'po-seed-001', order_id: 'PO-CM-001', supplier: 'Chip Mong', lines: [{ catalog_item_id: 'cat003', product_name: 'Red Tomato', code: 'VEG003', unit: 'kg', quantity: 50, unit_cost: 2.50, min_order_qty: 20 }, { catalog_item_id: 'cat005', product_name: 'Fresh Whole Milk 1L', code: 'MLK001', unit: 'piece', quantity: 100, unit_cost: 2.40, min_order_qty: 30 }], total_cost: 490.00, status: 'awaiting_delivery', order_date: '2026-08-06', expected_date: '2026-08-09', notes: '', created_at: '2026-08-06T08:00:00Z' },
    { id: 'po-seed-002', order_id: 'PO-LF-001', supplier: 'Local Farm', lines: [{ catalog_item_id: 'cat001', product_name: 'Fresh Cabbage', code: 'VEG001', unit: 'kg', quantity: 80, unit_cost: 1.40, min_order_qty: 20 }, { catalog_item_id: 'cat002', product_name: 'Organic Carrot', code: 'VEG002', unit: 'kg', quantity: 60, unit_cost: 1.90, min_order_qty: 15 }], total_cost: 226.00, status: 'partially_received', order_date: '2026-08-07', expected_date: '2026-08-10', notes: 'Restock vegetables', created_at: '2026-08-07T08:00:00Z' },
    { id: 'po-seed-003', order_id: 'PO-CM-002', supplier: 'Chip Mong', lines: [{ catalog_item_id: 'cat005', product_name: 'Fresh Whole Milk 1L', code: 'MLK001', unit: 'piece', quantity: 200, unit_cost: 2.40, min_order_qty: 30 }, { catalog_item_id: 'cat003', product_name: 'Red Tomato', code: 'VEG003', unit: 'kg', quantity: 75, unit_cost: 2.50, min_order_qty: 20 }, { catalog_item_id: 'cat001', product_name: 'Fresh Cabbage', code: 'VEG001', unit: 'kg', quantity: 120, unit_cost: 1.50, min_order_qty: 20 }], total_cost: 1035.00, status: 'awaiting_delivery', order_date: '2026-08-08', expected_date: '2026-08-11', notes: 'Weekly restock', created_at: '2026-08-08T08:00:00Z' },
    { id: 'po-seed-004', order_id: 'PO-CM-003', supplier: 'Chip Mong', lines: [{ catalog_item_id: 'cat002', product_name: 'Organic Carrot', code: 'VEG002', unit: 'kg', quantity: 90, unit_cost: 2.00, min_order_qty: 15 }, { catalog_item_id: 'cat005', product_name: 'Fresh Whole Milk 1L', code: 'MLK001', unit: 'piece', quantity: 150, unit_cost: 2.40, min_order_qty: 30 }], total_cost: 540.00, status: 'partially_received', order_date: '2026-08-05', expected_date: '2026-08-08', notes: 'Partial delivery received', created_at: '2026-08-05T08:00:00Z' },
    { id: 'po-seed-005', order_id: 'PO-CM-004', supplier: 'Chip Mong', lines: [{ catalog_item_id: 'cat003', product_name: 'Red Tomato', code: 'VEG003', unit: 'kg', quantity: 60, unit_cost: 2.50, min_order_qty: 20 }], total_cost: 150.00, status: 'awaiting_delivery', order_date: '2026-08-09', expected_date: '2026-08-12', notes: 'Urgent restock', created_at: '2026-08-09T08:00:00Z' },
    { id: 'po-seed-006', order_id: 'PO-LF-002', supplier: 'Local Farm', lines: [{ catalog_item_id: 'cat004', product_name: 'Sweet Banana', code: 'FRT001', unit: 'kg', quantity: 100, unit_cost: 1.45, min_order_qty: 25 }, { catalog_item_id: 'cat001', product_name: 'Fresh Cabbage', code: 'VEG001', unit: 'kg', quantity: 50, unit_cost: 1.40, min_order_qty: 20 }], total_cost: 215.00, status: 'awaiting_delivery', order_date: '2026-08-09', expected_date: '2026-08-12', notes: 'Fruit & veg restock', created_at: '2026-08-09T08:00:00Z' },
  ])
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(SEED_SALES_ORDERS)
  const [payments, setPayments] = useState<Payment[]>(SEED_PAYMENTS)
  const [stockCounts, setStockCounts] = useState<StockCountEntry[]>(SEED_STOCK_COUNTS)
  const [banners, setBanners] = useState<Banner[]>(() => {
    try {
      const stored = localStorage.getItem('kdl-banners')
      return stored ? JSON.parse(stored) : SEED_BANNERS
    } catch { return SEED_BANNERS }
  })

  // Sync banners to localStorage whenever they change so client can read them
  useEffect(() => {
    try { localStorage.setItem('kdl-banners', JSON.stringify(banners)) } catch {}
  }, [banners])

  return (
    <AppContext.Provider value={{ products, setProducts, stockIn, setStockIn, catalog, setCatalog, purchaseOrders, setPurchaseOrders, salesOrders, setSalesOrders, payments, setPayments, stockCounts, setStockCounts, banners, setBanners }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}

// Backward compat
export function useProducts() {
  return useAppContext()
}
