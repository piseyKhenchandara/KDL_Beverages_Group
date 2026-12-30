export interface DashboardStats {
  newOrders: number
  outForDelivery: number
  deliveredPendingConfirmation: number
  confirmedDeliveries: number
  categoryBreakdown: { category: string; count: number }[]
  topProducts: { name: string; quantity: number }[]
}

export interface OrderItem {
  id: number
  productName: string
  quantity: number
  unitName: string
}

export interface OrderActionItem {
  id: number
  code: string
  receiverName: string
  receiverAddress?: string
  status: 'pending' | 'out_for_delivery' | 'delivered' | 'confirmed'
  itemCount: number
  items: OrderItem[]
  lastUpdateAt: string
}

export interface Delivery {
  id: number
  code: string
  status: 'pending' | 'out_for_delivery' | 'delivered' | 'confirmed'
  receiverName: string
  receiverAddress?: string
  itemCount: number
  items: OrderItem[]
  lastUpdateAt: string
  createdAt?: string
  note?: string
}
