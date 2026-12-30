import type { Delivery, OrderActionItem, DashboardStats } from '@/types/api'

// ─── Mock Data ───────────────────────────────────────────

const MOCK_STATS: DashboardStats = {
  newOrders: 12,
  outForDelivery: 8,
  deliveredPendingConfirmation: 5,
  confirmedDeliveries: 23,
  categoryBreakdown: [
    { category: 'Water', count: 45 },
    { category: 'Soda', count: 32 },
    { category: 'Juice', count: 28 },
    { category: 'Energy Drinks', count: 18 },
    { category: 'Tea', count: 15 },
    { category: 'Coffee', count: 12 },
  ],
  topProducts: [
    { name: 'Aqua 500ml', quantity: 156 },
    { name: 'Coca-Cola 330ml', quantity: 128 },
    { name: 'Sprite 330ml', quantity: 95 },
    { name: 'Orange Juice 1L', quantity: 72 },
    { name: 'Red Bull 250ml', quantity: 64 },
  ],
}

const MOCK_ORDERS: OrderActionItem[] = [
  {
    id: 1,
    code: 'ORD-2024-001',
    receiverName: 'រីលក្ខណ៍',
    receiverAddress: '123 Moi Ave, Nairobi',
    status: 'pending',
    itemCount: 3,
    lastUpdateAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    items: [
      { id: 1, productName: 'Aqua 500ml', quantity: 24, unitName: 'pcs' },
      { id: 2, productName: 'Coca-Cola 330ml', quantity: 12, unitName: 'pcs' },
      { id: 3, productName: 'Sprite 330ml', quantity: 12, unitName: 'pcs' },
    ],
  },
  {
    id: 2,
    code: 'ORD-2024-002',
    receiverName: 'ឃួន សុម៉ាលី',
    receiverAddress: '456 Kenyatta Rd, Mombasa',
    status: 'out_for_delivery',
    itemCount: 2,
    lastUpdateAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    items: [
      { id: 4, productName: 'Orange Juice 1L', quantity: 10, unitName: 'pcs' },
      { id: 5, productName: 'Red Bull 250ml', quantity: 6, unitName: 'pcs' },
    ],
  },
  {
    id: 3,
    code: 'ORD-2024-003',
    receiverName: 'ហែម ស្រីពេជ្រ',
    receiverAddress: '789 Kisumu Blvd, Kisumu',
    status: 'delivered',
    itemCount: 4,
    lastUpdateAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    items: [
      { id: 6, productName: 'Aqua 500ml', quantity: 48, unitName: 'pcs' },
      { id: 7, productName: 'Coca-Cola 330ml', quantity: 24, unitName: 'pcs' },
      { id: 8, productName: 'Sprite 330ml', quantity: 24, unitName: 'pcs' },
      { id: 9, productName: 'Fanta 330ml', quantity: 12, unitName: 'pcs' },
    ],
  },
  {
    id: 4,
    code: 'ORD-2024-004',
    receiverName: 'ប៊ុន សុជាតិ',
    receiverAddress: '321 Nyeri St, Nyeri',
    status: 'delivered',
    itemCount: 1,
    lastUpdateAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
    items: [
      { id: 10, productName: 'Tea Pack 1kg', quantity: 5, unitName: 'pcs' },
    ],
  },
  {
    id: 5,
    code: 'ORD-2024-005',
    receiverName: 'នី សុភា',
    receiverAddress: '654 Eldoret Ave, Eldoret',
    status: 'out_for_delivery',
    itemCount: 2,
    lastUpdateAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    items: [
      { id: 11, productName: 'Coffee Pack 500g', quantity: 8, unitName: 'pcs' },
      { id: 12, productName: 'Sugar 1kg', quantity: 10, unitName: 'pcs' },
    ],
  },
  {
    id: 6,
    code: 'ORD-2024-006',
    receiverName: 'សុខ វណ្ណា',
    receiverAddress: '987 Thika Rd, Thika',
    status: 'pending',
    itemCount: 3,
    lastUpdateAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    items: [
      { id: 13, productName: 'Energy Drink 500ml', quantity: 20, unitName: 'pcs' },
      { id: 14, productName: 'Water 1L', quantity: 15, unitName: 'pcs' },
      { id: 15, productName: 'Soda 500ml', quantity: 12, unitName: 'pcs' },
    ],
  },
]

const MOCK_ACTIVITY = [
  { id: 1, type: 'delivery', description: 'ORD-2024-003 delivered to ហែម ស្រីពេជ្រ', timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString() },
  { id: 2, type: 'checkin', description: 'Driver ចេង សុភ័ក្រ checked in at warehouse', timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString() },
  { id: 3, type: 'delivery', description: 'ORD-2024-002 dispatched for delivery', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
  { id: 4, type: 'checkin', description: 'New order ORD-2024-006 from សុខ វណ្ណា', timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
  { id: 5, type: 'checkout', description: 'Driver ហួត រតនា checked out with 3 orders', timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
  { id: 6, type: 'expiry', description: '5 products expiring within 7 days', timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
]

// ─── API Client ──────────────────────────────────────────

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const deliveriesApi = {
  async getDelivery(id: number): Promise<Delivery> {
    await delay(300)
    const order = MOCK_ORDERS.find((o) => o.id === id)
    if (!order) throw new Error('Delivery not found')
    return {
      ...order,
      status: order.status as Delivery['status'],
    } as Delivery
  },

  async updateStatus(id: number, data: { status: string; note?: string }): Promise<Delivery> {
    await delay(500)
    const idx = MOCK_ORDERS.findIndex((o) => o.id === id)
    if (idx === -1) throw new Error('Delivery not found')
    MOCK_ORDERS[idx].status = data.status as OrderActionItem['status']
    MOCK_ORDERS[idx].lastUpdateAt = new Date().toISOString()
    return MOCK_ORDERS[idx] as unknown as Delivery
  },

  async getAll(): Promise<OrderActionItem[]> {
    await delay(300)
    return MOCK_ORDERS
  },
}

export const statsApi = {
  async getStats(): Promise<DashboardStats> {
    await delay(400)
    return MOCK_STATS
  },
}

export const ordersApi = {
  async getNeedingAction(): Promise<OrderActionItem[]> {
    await delay(350)
    return MOCK_ORDERS.filter((o) => o.status !== 'confirmed')
  },
}

export const activityApi = {
  async getRecent(): Promise<typeof MOCK_ACTIVITY> {
    await delay(250)
    return MOCK_ACTIVITY
  },
}
