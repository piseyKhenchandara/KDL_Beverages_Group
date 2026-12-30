import type {
  Product,
  SalesOrder,
  SalesOrderItem,
  StockInEntry,
  PurchaseOrder,
  Payment,
  StockCountEntry,
} from '../context/ProductsContext'

// ─── Types ───────────────────────────────────────────────

export interface DateRange {
  start: string // 'YYYY-MM-DD'
  end: string // 'YYYY-MM-DD'
}

export interface PeriodPair {
  current: DateRange
  previous: DateRange
  label: string
}

export type PeriodPreset = 'today' | 'yesterday' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'lastMonth' | 'thisYear'

export interface KpiValue {
  current: number
  previous: number
  delta: number
  deltaPct: number | null
}

export interface Kpis {
  revenue: KpiValue
  grossProfit: KpiValue
  grossMarginPct: KpiValue
  ordersCount: KpiValue
  averageOrderValue: KpiValue
  receivables: number
  payables: number
  inventoryValue: number
  spoilageCost: number
}

export interface AlertItem {
  severity: 'critical' | 'warning' | 'info'
  title: string
  detail: string
  link: string
  count: number
}

export interface Alerts {
  lowStock: { product: Product; currentStock: number; reorderMinimum: number }[]
  stockouts: Product[]
  nearExpiry: { product: Product; qty: number; value: number }[]
  highVariance: StockCountEntry[]
  stuckOrders: SalesOrder[]
  overdueReceivables: Payment[]
  overduePayables: Payment[]
}

export interface ProcurementSnapshot {
  openPoValue: number
  openPoCount: number
  receivedQty: number
  receivedValue: number
  topSuppliers: { supplier: string; value: number }[]
}

export interface ActivityEvent {
  id: string
  type: 'order' | 'delivery' | 'payment' | 'stockin' | 'count' | 'spoilage'
  title: string
  description: string
  timestamp: string
}

export interface DashboardInputs {
  products: Product[]
  salesOrders: SalesOrder[]
  stockIn: StockInEntry[]
  purchaseOrders: PurchaseOrder[]
  payments: Payment[]
  stockCounts: StockCountEntry[]
}

// ─── Constants ───────────────────────────────────────────

const REVENUE_STATUSES: SalesOrder['status'][] = ['delivered', 'awaiting_payment']
const NEAR_EXPIRY_WARNING_DAYS = 2
const VARIANCE_THRESHOLD = 0.10
const STUCK_ORDER_HOURS = 24

// ─── Helpers ─────────────────────────────────────────────

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function dateInRange(dateStr: string, range: DateRange): boolean {
  const d = dateStr.slice(0, 10)
  return d >= range.start && d <= range.end
}

function productById(products: Product[]): Map<string, Product> {
  return new Map(products.map(p => [p.id, p]))
}

// ─── Period Math ─────────────────────────────────────────

export function buildPeriods(preset: PeriodPreset): PeriodPair {
  const now = new Date()
  const today = toDateStr(now)

  const addDays = (d: Date, n: number) => {
    const r = new Date(d)
    r.setDate(r.getDate() + n)
    return r
  }

  const startOfWeek = (d: Date) => {
    const r = new Date(d)
    const day = r.getDay()
    r.setDate(r.getDate() - day)
    return r
  }

  let current: DateRange
  let previous: DateRange
  let label: string

  switch (preset) {
    case 'today':
      current = { start: today, end: today }
      const yesterday = addDays(now, -1)
      previous = { start: toDateStr(yesterday), end: toDateStr(yesterday) }
      label = 'Today vs Yesterday'
      break
    case 'yesterday':
      const yest = addDays(now, -1)
      const dayBefore = addDays(now, -2)
      current = { start: toDateStr(yest), end: toDateStr(yest) }
      previous = { start: toDateStr(dayBefore), end: toDateStr(dayBefore) }
      label = 'Yesterday vs Day Before'
      break
    case 'thisWeek': {
      const weekStart = startOfWeek(now)
      current = { start: toDateStr(weekStart), end: today }
      const prevWeekStart = addDays(weekStart, -7)
      const prevWeekEnd = addDays(prevWeekStart, 6)
      previous = { start: toDateStr(prevWeekStart), end: toDateStr(prevWeekEnd) }
      label = 'This Week vs Last Week'
      break
    }
    case 'lastWeek': {
      const thisWeekStart = startOfWeek(now)
      const lastWeekStart = addDays(thisWeekStart, -7)
      const lastWeekEnd = addDays(lastWeekStart, 6)
      current = { start: toDateStr(lastWeekStart), end: toDateStr(lastWeekEnd) }
      const prevWeekStart2 = addDays(lastWeekStart, -7)
      const prevWeekEnd2 = addDays(prevWeekStart2, 6)
      previous = { start: toDateStr(prevWeekStart2), end: toDateStr(prevWeekEnd2) }
      label = 'Last Week vs Week Before'
      break
    }
    case 'thisMonth': {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      current = { start: toDateStr(monthStart), end: today }
      const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
      previous = { start: toDateStr(prevMonthStart), end: toDateStr(prevMonthEnd) }
      label = 'This Month vs Last Month'
      break
    }
    case 'lastMonth': {
      const lmStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lmEnd = new Date(now.getFullYear(), now.getMonth(), 0)
      current = { start: toDateStr(lmStart), end: toDateStr(lmEnd) }
      const plmStart = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      const plmEnd = new Date(now.getFullYear(), now.getMonth() - 1, 0)
      previous = { start: toDateStr(plmStart), end: toDateStr(plmEnd) }
      label = 'Last Month vs Month Before'
      break
    }
    case 'thisYear': {
      const yearStart = new Date(now.getFullYear(), 0, 1)
      current = { start: toDateStr(yearStart), end: today }
      const prevYearStart = new Date(now.getFullYear() - 1, 0, 1)
      const prevYearEnd = new Date(now.getFullYear() - 1, 11, 31)
      previous = { start: toDateStr(prevYearStart), end: toDateStr(prevYearEnd) }
      label = 'This Year vs Last Year'
      break
    }
  }

  return { current, previous, label }
}

// Convenience: just the from/to strings for simple date filtering
export function presetToRange(preset: PeriodPreset | 'all'): { from: string; to: string } {
  if (preset === 'all') return { from: '', to: '' }
  const { current } = buildPeriods(preset)
  return { from: current.start, to: current.end }
}

export const DATE_PRESETS: { key: PeriodPreset | 'all'; label: string }[] = [
  { key: 'today',      label: 'Today' },
  { key: 'yesterday',  label: 'Yesterday' },
  { key: 'thisWeek',   label: 'This Week' },
  { key: 'lastWeek',   label: 'Last Week' },
  { key: 'thisMonth',  label: 'This Month' },
  { key: 'lastMonth',  label: 'Last Month' },
  { key: 'thisYear',   label: 'This Year' },
  { key: 'all',        label: 'All' },
]

// ─── Revenue & Profit ────────────────────────────────────

export function revenueInRange(
  orders: SalesOrder[],
  products: Product[],
  range: DateRange,
  statuses: SalesOrder['status'][] = REVENUE_STATUSES
): number {
  const pById = productById(products)
  let total = 0
  for (const o of orders) {
    if (!statuses.includes(o.status)) continue
    if (!dateInRange(o.createdAt, range)) continue
    for (const item of o.items) {
      const product = pById.get(item.product_id)
      const price = product?.sell_price ?? 0
      total += item.quantity * price
    }
  }
  return total
}

export function cogsInRange(
  orders: SalesOrder[],
  products: Product[],
  range: DateRange,
  statuses: SalesOrder['status'][] = REVENUE_STATUSES
): number {
  const pById = productById(products)
  let total = 0
  for (const o of orders) {
    if (!statuses.includes(o.status)) continue
    if (!dateInRange(o.createdAt, range)) continue
    for (const item of o.items) {
      const product = pById.get(item.product_id)
      const cost = product?.cost_price ?? 0
      total += item.quantity * cost
    }
  }
  return total
}

function ordersInRange(orders: SalesOrder[], range: DateRange): SalesOrder[] {
  return orders.filter(o => dateInRange(o.createdAt, range))
}

// ─── Current Stock Estimation ────────────────────────────

export function estimateCurrentStock(
  product: Product,
  counts: StockCountEntry[],
  stockIn: StockInEntry[],
  salesOrders: SalesOrder[],
  asOf: string
): number {
  // Get latest count for this product on or before asOf
  const productCounts = counts
    .filter(c => c.product_id === product.id && c.count_date <= asOf)
    .sort((a, b) => b.count_date.localeCompare(a.count_date))

  const latestCount = productCounts[0]
  let stock = latestCount?.final_total ?? 0
  const lastCountDate = latestCount?.count_date ?? '2000-01-01'

  // Add usable stock-in after last count date
  for (const si of stockIn) {
    if (si.product_id !== product.id) continue
    if (si.date_received <= lastCountDate) continue
    if (si.date_received > asOf) continue
    stock += (si.quantity - si.damaged_quantity)
  }

  // Subtract delivered sales after last count date
  for (const o of salesOrders) {
    if (o.status !== 'delivered') continue
    const oDate = o.createdAt.slice(0, 10)
    if (oDate <= lastCountDate) continue
    if (oDate > asOf) continue
    for (const item of o.items) {
      if (item.product_id === product.id) stock -= item.quantity
    }
  }

  return Math.max(0, stock)
}

// ─── Payables / Receivables ──────────────────────────────

export function autoPopulatedPayables(purchaseOrders: PurchaseOrder[], payments: Payment[]): Payment[] {
  const paidOrderIds = new Set(
    payments.filter(p => p.direction === 'outgoing' && p.related_order_id).map(p => p.related_order_id!)
  )
  const result: Payment[] = []
  for (const po of purchaseOrders) {
    if (po.status !== 'received' && po.status !== 'partially_received') continue
    if (paidOrderIds.has(po.id)) continue
    result.push({
      id: `auto-${po.id}`,
      payment_id: '',
      direction: 'outgoing',
      party_name: po.supplier,
      related_order_id: po.id,
      related_order_code: po.order_id,
      amount: po.total_cost,
      amount_paid: 0,
      payment_date: null,
      due_date: po.expected_date,
      method: null,
      status: 'unpaid',
      notes: 'Auto-detected from PO',
      created_at: po.created_at,
    })
  }
  return result
}

function allPayables(inputs: DashboardInputs): Payment[] {
  const real = inputs.payments.filter(p => p.direction === 'outgoing')
  const auto = autoPopulatedPayables(inputs.purchaseOrders, inputs.payments)
  return [...real, ...auto]
}

function allReceivables(payments: Payment[]): Payment[] {
  return payments.filter(p => p.direction === 'incoming')
}

// ─── KPI Computation ─────────────────────────────────────

function calcKpiValue(current: number, previous: number): KpiValue {
  const delta = current - previous
  const deltaPct = previous === 0 ? (current === 0 ? 0 : 100) : ((delta / previous) * 100)
  return { current, previous, delta, deltaPct: Math.round(deltaPct * 10) / 10 }
}

export function computeKpis(inputs: DashboardInputs, current: DateRange, previous: DateRange): Kpis {
  const { products, salesOrders, stockIn, purchaseOrders, payments, stockCounts } = inputs

  // Revenue
  const revCurrent = revenueInRange(salesOrders, products, current)
  const revPrevious = revenueInRange(salesOrders, products, previous)

  // COGS
  const cogsCurrent = cogsInRange(salesOrders, products, current)
  const cogsPrevious = cogsInRange(salesOrders, products, previous)

  // Orders
  const ordersCurrent = ordersInRange(salesOrders, current)
  const ordersPrevious = ordersInRange(salesOrders, previous)

  // Gross profit
  const gpCurrent = revCurrent - cogsCurrent
  const gpPrevious = revPrevious - cogsPrevious

  // Gross margin %
  const gmCurrent = revCurrent > 0 ? (gpCurrent / revCurrent) * 100 : 0
  const gmPrevious = revPrevious > 0 ? (gpPrevious / revPrevious) * 100 : 0

  // AOV
  const aovCurrent = ordersCurrent.length > 0 ? revCurrent / ordersCurrent.length : 0
  const aovPrevious = ordersPrevious.length > 0 ? revPrevious / ordersPrevious.length : 0

  // Receivables / Payables (point-in-time)
  const receivables = allReceivables(payments)
    .filter(p => p.status === 'unpaid' || p.status === 'partial')
    .reduce((sum, p) => sum + (p.amount - p.amount_paid), 0)

  const payables = allPayables(inputs)
    .filter(p => p.status === 'unpaid' || p.status === 'partial')
    .reduce((sum, p) => sum + (p.amount - p.amount_paid), 0)

  // Inventory value at cost
  const asOf = current.end
  let inventoryValue = 0
  for (const product of products) {
    if (!product.is_active) continue
    const stock = estimateCurrentStock(product, stockCounts, stockIn, salesOrders, asOf)
    inventoryValue += stock * (product.cost_price ?? 0)
  }

  // Spoilage cost (from stock counts in current period)
  const spoilageCost = stockCounts
    .filter(c => dateInRange(c.count_date, current))
    .reduce((sum, c) => {
      const product = products.find(p => p.id === c.product_id)
      return sum + c.spoilage_quantity * (product?.cost_price ?? 0)
    }, 0)

  return {
    revenue: calcKpiValue(revCurrent, revPrevious),
    grossProfit: calcKpiValue(gpCurrent, gpPrevious),
    grossMarginPct: calcKpiValue(Math.round(gmCurrent * 10) / 10, Math.round(gmPrevious * 10) / 10),
    ordersCount: calcKpiValue(ordersCurrent.length, ordersPrevious.length),
    averageOrderValue: calcKpiValue(Math.round(aovCurrent * 100) / 100, Math.round(aovPrevious * 100) / 100),
    receivables,
    payables,
    inventoryValue: Math.round(inventoryValue * 100) / 100,
    spoilageCost: Math.round(spoilageCost * 100) / 100,
  }
}

// ─── Alerts ──────────────────────────────────────────────

export function computeAlerts(inputs: DashboardInputs, now: Date = new Date()): Alerts {
  const { products, salesOrders, stockIn, payments, stockCounts } = inputs
  const asOf = toDateStr(now)

  // Low stock & stockouts
  const lowStock: Alerts['lowStock'] = []
  const stockouts: Product[] = []
  for (const product of products) {
    if (!product.is_active) continue
    const reorderMin = product.reorder_minimum ?? 0
    if (reorderMin <= 0) continue
    const stock = estimateCurrentStock(product, stockCounts, stockIn, salesOrders, asOf)
    if (stock === 0) {
      stockouts.push(product)
    } else if (stock < reorderMin) {
      lowStock.push({ product, currentStock: stock, reorderMinimum: reorderMin })
    }
  }

  // Near-expiry
  const nearExpiry: Alerts['nearExpiry'] = []
  for (const product of products) {
    if (!product.is_active || !product.shelf_life_days) continue
    const stock = estimateCurrentStock(product, stockCounts, stockIn, salesOrders, asOf)
    if (stock <= 0) continue
    let nearQty = 0
    for (const si of stockIn) {
      if (si.product_id !== product.id) continue
      const daysSinceReceived = Math.floor((now.getTime() - new Date(si.date_received).getTime()) / 86400000)
      const daysToExpiry = product.shelf_life_days - daysSinceReceived
      if (daysToExpiry >= 0 && daysToExpiry <= NEAR_EXPIRY_WARNING_DAYS) {
        nearQty += Math.max(0, si.quantity - si.damaged_quantity)
      }
    }
    if (nearQty > 0) {
      nearExpiry.push({ product, qty: nearQty, value: nearQty * (product.cost_price ?? 0) })
    }
  }

  // High variance
  const highVariance = stockCounts.filter(c => {
    if (c.variance === 0) return false
    const threshold = Math.abs(c.final_total) * VARIANCE_THRESHOLD
    return Math.abs(c.variance) > threshold
  })

  // Stuck orders
  const stuckOrders = salesOrders.filter(o => {
    if (o.status !== 'out_for_delivery') return false
    const hoursSinceUpdate = (now.getTime() - new Date(o.lastUpdateAt).getTime()) / 3600000
    return hoursSinceUpdate >= STUCK_ORDER_HOURS
  })

  // Overdue payments
  const today = toDateStr(now)
  const overdueReceivables = allReceivables(payments).filter(
    p => (p.status === 'unpaid' || p.status === 'partial') && p.due_date && p.due_date < today
  )
  const overduePayables = allPayables(inputs).filter(
    p => (p.status === 'unpaid' || p.status === 'partial') && p.due_date && p.due_date < today
  )

  return { lowStock, stockouts, nearExpiry, highVariance, stuckOrders, overdueReceivables, overduePayables }
}

// ─── Procurement ─────────────────────────────────────────

export function computeProcurement(inputs: DashboardInputs, range: DateRange): ProcurementSnapshot {
  const { purchaseOrders, stockIn } = inputs

  const openPOs = purchaseOrders.filter(p => p.status === 'awaiting_delivery' || p.status === 'partially_received')
  const openPoValue = openPOs.reduce((sum, p) => sum + p.total_cost, 0)

  const receivedInRange = stockIn.filter(si => dateInRange(si.date_received, range))
  const receivedQty = receivedInRange.reduce((sum, si) => sum + si.quantity, 0)
  const receivedValue = receivedInRange.reduce((sum, si) => sum + si.quantity * (si.cost_per_unit ?? 0), 0)

  // Top suppliers by received value
  const supplierMap = new Map<string, number>()
  for (const si of receivedInRange) {
    supplierMap.set(si.supplier, (supplierMap.get(si.supplier) ?? 0) + si.quantity * (si.cost_per_unit ?? 0))
  }
  const topSuppliers = [...supplierMap.entries()]
    .map(([supplier, value]) => ({ supplier, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  return {
    openPoValue: Math.round(openPoValue * 100) / 100,
    openPoCount: openPOs.length,
    receivedQty,
    receivedValue: Math.round(receivedValue * 100) / 100,
    topSuppliers,
  }
}

// ─── Analytics Series (App Visits vs New Users) ─────────

export interface AnalyticsPoint {
  label: string
  visits: number
  newUsers: number
}

export function analyticsSeries(
  orders: SalesOrder[],
  range: DateRange
): AnalyticsPoint[] {
  const days: Map<string, { visits: number; newCustomers: Set<string> }> = new Map()

  // Generate all days in range
  const start = new Date(range.start)
  const end = new Date(range.end)
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    days.set(toDateStr(d), { visits: 0, newCustomers: new Set() })
  }

  // Track first order date per customer to identify "new" users
  const firstOrderDate = new Map<string, string>()
  for (const o of orders) {
    const customer = o.receiverName
    const orderDate = o.createdAt.slice(0, 10)
    const existing = firstOrderDate.get(customer)
    if (!existing || orderDate < existing) {
      firstOrderDate.set(customer, orderDate)
    }
  }

  // Aggregate visits and new users per day
  for (const o of orders) {
    const day = o.createdAt.slice(0, 10)
    const bucket = days.get(day)
    if (!bucket) continue
    bucket.visits += 1
    // Check if this customer's first order was on this day (within range)
    const customerFirstDate = firstOrderDate.get(o.receiverName)
    if (customerFirstDate === day) {
      bucket.newCustomers.add(o.receiverName)
    }
  }

  return [...days.entries()].map(([label, val]) => ({
    label: label.slice(5), // MM-DD
    visits: val.visits,
    newUsers: val.newCustomers.size,
  }))
}

// ─── Revenue Series (for charts) ─────────────────────────

export interface SeriesPoint {
  label: string
  revenue: number
  profit: number
}

export function revenueSeries(
  orders: SalesOrder[],
  products: Product[],
  range: DateRange
): SeriesPoint[] {
  const pById = productById(products)
  const days: Map<string, { revenue: number; cogs: number }> = new Map()

  // Generate all days in range
  const start = new Date(range.start)
  const end = new Date(range.end)
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    days.set(toDateStr(d), { revenue: 0, cogs: 0 })
  }

  for (const o of orders) {
    if (!REVENUE_STATUSES.includes(o.status)) continue
    const day = o.createdAt.slice(0, 10)
    const bucket = days.get(day)
    if (!bucket) continue
    for (const item of o.items) {
      const product = pById.get(item.product_id)
      bucket.revenue += item.quantity * (product?.sell_price ?? 0)
      bucket.cogs += item.quantity * (product?.cost_price ?? 0)
    }
  }

  return [...days.entries()].map(([label, val]) => ({
    label: label.slice(5), // MM-DD
    revenue: Math.round(val.revenue * 100) / 100,
    profit: Math.round((val.revenue - val.cogs) * 100) / 100,
  }))
}

// ─── Revenue by Product / Customer ───────────────────────

export function revenueByProduct(
  orders: SalesOrder[],
  products: Product[],
  range: DateRange
): { name: string; revenue: number }[] {
  const pById = productById(products)
  const map = new Map<string, number>()

  for (const o of orders) {
    if (!REVENUE_STATUSES.includes(o.status)) continue
    if (!dateInRange(o.createdAt, range)) continue
    for (const item of o.items) {
      const product = pById.get(item.product_id)
      const price = product?.sell_price ?? 0
      const name = product?.name ?? item.productName
      map.set(name, (map.get(name) ?? 0) + item.quantity * price)
    }
  }

  return [...map.entries()]
    .map(([name, revenue]) => ({ name, revenue: Math.round(revenue * 100) / 100 }))
    .sort((a, b) => b.revenue - a.revenue)
}

export function revenueByCustomer(
  orders: SalesOrder[],
  products: Product[],
  range: DateRange
): { customer: string; revenue: number }[] {
  const pById = productById(products)
  const map = new Map<string, number>()

  for (const o of orders) {
    if (!REVENUE_STATUSES.includes(o.status)) continue
    if (!dateInRange(o.createdAt, range)) continue
    let orderRevenue = 0
    for (const item of o.items) {
      const product = pById.get(item.product_id)
      orderRevenue += item.quantity * (product?.sell_price ?? 0)
    }
    map.set(o.receiverName, (map.get(o.receiverName) ?? 0) + orderRevenue)
  }

  return [...map.entries()]
    .map(([customer, revenue]) => ({ customer, revenue: Math.round(revenue * 100) / 100 }))
    .sort((a, b) => b.revenue - a.revenue)
}

// ─── Order Status Counts ─────────────────────────────────

export function orderStatusCounts(orders: SalesOrder[]): { status: string; label: string; count: number; color: string }[] {
  const labels: Record<string, string> = {
    pending: 'New',
    ready: 'Ready',
    out_for_delivery: 'In Transit',
    delivered: 'Confirmed',
  }
  const colors: Record<string, string> = {
    pending: '#DC2626',
    ready: '#F59E0B',
    out_for_delivery: '#8B5CF6',
    delivered: '#0D9488',
  }
  const counts: Record<string, number> = {}
  for (const o of orders) {
    // Skip awaiting_payment — we don't show it in the dashboard
    if (o.status === 'awaiting_payment') continue
    counts[o.status] = (counts[o.status] ?? 0) + 1
  }
  return Object.entries(counts).map(([status, count]) => ({
    status,
    label: labels[status] ?? status,
    count,
    color: colors[status] ?? '#94A3B8',
  }))
}

// ─── District Order Counts (Kandal Province) ─────────────

export interface DistrictCount {
  district: string
  count: number
}

// Mock data for prototype — uses GADM district IDs from public/geo/kandal-districts.json
const MOCK_DISTRICT_DATA: DistrictCount[] = [
  { district: 'khm.8.11_2', count: 12 },  // TaKhmao
  { district: 'khm.8.1_2', count: 8 },    // AngkSnuol
  { district: 'khm.8.2_2', count: 5 },    // KandalStueng
  { district: 'khm.8.4_2', count: 4 },    // KhsachKandal
  { district: 'khm.8.5_2', count: 3 },    // KienSvay
  { district: 'khm.8.9_2', count: 3 },    // PonheaLueu
  { district: 'khm.8.3_2', count: 2 },    // KaohThum
  { district: 'khm.8.6_2', count: 1 },    // LeukDaek
  { district: 'khm.8.7_2', count: 1 },    // LveaAem
  { district: 'khm.8.8_2', count: 1 },    // MukhKampul
  { district: 'khm.8.10_2', count: 1 },   // S'ang
]

export function ordersByDistrict(orders: SalesOrder[]): DistrictCount[] {
  // Return mock data for prototype presentation
  // TODO: Replace with real matching once orders have district fields
  return MOCK_DISTRICT_DATA

  // Real implementation (uncomment when district data is available):
  // const districtKeywords: Record<string, string[]> = {
  //   'ta-khmao': ['ta khmao', 'takhmao', 'phnom penh'],
  //   'arey-ksat': ['arey ksat', 'areyksat'],
  //   'sampov-poun': ['sampov poun', 'sampovpoun'],
  //   'angk-snuol': ['angk snuol', 'angksnuol'],
  //   'kandal-stueng': ['kandal stueng', 'kandalstueng'],
  //   'khsach-kandal': ['khsach kandal', 'khsachkandal'],
  //   'kien-svay': ['kien svay', 'kiensvay'],
  //   'kaoh-thum': ['kaoh thum', 'kaohthum'],
  //   'leuk-daek': ['leuk daek', 'leukdaek'],
  //   'lvea-aem': ['lvea aem', 'lveaaem'],
  //   'mukh-kampul': ['mukh kampul', 'mukhkampul'],
  //   'ponhea-lueu': ['ponhea lueu', 'ponhealueu'],
  //   's-ang': ['s\'ang', 'sang'],
  // }
  // const counts: Record<string, number> = {}
  // let totalMatched = 0
  // for (const o of orders) {
  //   const address = o.receiverAddress.toLowerCase()
  //   for (const [district, keywords] of Object.entries(districtKeywords)) {
  //     if (keywords.some(kw => address.includes(kw))) {
  //       counts[district] = (counts[district] ?? 0) + 1
  //       totalMatched++
  //       break
  //     }
  //   }
  // }
  // if (totalMatched === 0) return []
  // return Object.entries(counts)
  //   .map(([district, count]) => ({ district, count }))
  //   .sort((a, b) => b.count - a.count)
}

// ─── Activity Feed ───────────────────────────────────────

export function buildActivity(inputs: DashboardInputs, limit = 8): ActivityEvent[] {
  const events: ActivityEvent[] = []

  // High-value orders (top 5 by value)
  const pById = productById(inputs.products)
  const orderValues = inputs.salesOrders.map(o => {
    const value = o.items.reduce((sum, item) => {
      const product = pById.get(item.product_id)
      return sum + item.quantity * (product?.sell_price ?? 0)
    }, 0)
    return { order: o, value }
  }).sort((a, b) => b.value - a.value).slice(0, 5)

  for (const { order, value } of orderValues) {
    events.push({
      id: `order-${order.id}`,
      type: 'order',
      title: `New order ${order.code}`,
      description: `${order.receiverName} — $${value.toFixed(2)}`,
      timestamp: order.createdAt,
    })
  }

  // Large deliveries (stock-in with high quantity)
  const largeDeliveries = inputs.stockIn
    .filter(si => si.quantity >= 50)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3)

  for (const si of largeDeliveries) {
    events.push({
      id: `stockin-${si.id}`,
      type: 'stockin',
      title: `Delivery received`,
      description: `${si.quantity} units from ${si.supplier}`,
      timestamp: si.created_at,
    })
  }

  // Payments recorded
  const recentPayments = inputs.payments
    .filter(p => p.payment_date)
    .sort((a, b) => (b.payment_date ?? '').localeCompare(a.payment_date ?? ''))
    .slice(0, 3)

  for (const p of recentPayments) {
    events.push({
      id: `payment-${p.id}`,
      type: 'payment',
      title: p.direction === 'incoming' ? 'Payment received' : 'Payment sent',
      description: `${p.party_name} — $${(p.amount_paid > 0 ? p.amount_paid : p.amount).toFixed(2)}`,
      timestamp: p.payment_date!,
    })
  }

  // High variance counts
  const highVar = inputs.stockCounts
    .filter(c => c.variance !== 0 && Math.abs(c.variance) > Math.abs(c.final_total) * VARIANCE_THRESHOLD)
    .slice(0, 2)

  for (const c of highVar) {
    const product = inputs.products.find(p => p.id === c.product_id)
    events.push({
      id: `count-${c.id}`,
      type: 'spoilage',
      title: 'High variance detected',
      description: `${product?.name ?? 'Product'} — variance of ${c.variance} units`,
      timestamp: c.created_at,
    })
  }

  return events.sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, limit)
}

// ─── Sparkline Data (last 7 points for KPI cards) ────────

export function sparklineSeries(
  orders: SalesOrder[],
  products: Product[],
  range: DateRange,
  metric: 'revenue' | 'orders' | 'profit' = 'revenue'
): number[] {
  const pById = productById(products)
  const days: Map<string, number> = new Map()
  const start = new Date(range.start)
  const end = new Date(range.end)
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    days.set(toDateStr(d), 0)
  }
  for (const o of orders) {
    if (!REVENUE_STATUSES.includes(o.status)) continue
    const day = o.createdAt.slice(0, 10)
    const bucket = days.get(day)
    if (bucket === undefined) continue
    if (metric === 'orders') {
      days.set(day, bucket + 1)
    } else {
      let val = 0
      for (const item of o.items) {
        const product = pById.get(item.product_id)
        const price = metric === 'profit'
          ? (product?.sell_price ?? 0) - (product?.cost_price ?? 0)
          : (product?.sell_price ?? 0)
        val += item.quantity * price
      }
      days.set(day, bucket + val)
    }
  }
  return [...days.values()]
}

// ─── Waterfall Data (Revenue → COGS → Gross Profit) ──────

export interface WaterfallPoint {
  label: string
  value: number
  color: string
}

export function waterfallData(inputs: DashboardInputs, range: DateRange): WaterfallPoint[] {
  const revenue = revenueInRange(inputs.salesOrders, inputs.products, range)
  const cogs = cogsInRange(inputs.salesOrders, inputs.products, range)
  const profit = revenue - cogs
  return [
    { label: 'Revenue', value: revenue, color: '#4F46E5' },
    { label: 'COGS', value: -cogs, color: '#DC2626' },
    { label: 'Gross Profit', value: profit, color: '#0D9488' },
  ]
}

// ─── Funnel Data (Order Status Progression) ──────────────

export interface FunnelPoint {
  stage: string
  count: number
  color: string
  pct: number
}

export function funnelData(orders: SalesOrder[]): FunnelPoint[] {
  const total = orders.length
  const stages = [
    { status: 'pending', label: 'New', color: '#DC2626' },
    { status: 'ready', label: 'Ready', color: '#F59E0B' },
    { status: 'out_for_delivery', label: 'In Transit', color: '#4F46E5' },
    { status: 'awaiting_payment', label: 'Awaiting Pay', color: '#8B5CF6' },
    { status: 'delivered', label: 'Delivered', color: '#0D9488' },
  ]
  return stages.map(s => {
    const count = orders.filter(o => o.status === s.status).length
    return { stage: s.label, count, color: s.color, pct: total > 0 ? Math.round((count / total) * 100) : 0 }
  }).filter(s => s.count > 0)
}

// ─── Treemap Data (Products by Revenue) ──────────────────

export interface TreemapPoint {
  name: string
  value: number
  color: string
}

const TREEMAP_COLORS = ['#4F46E5', '#0D9488', '#F59E0B', '#DC2626', '#8B5CF6', '#0891B2', '#65A30D', '#E11D48', '#7C3AED', '#0E7490']

export function treemapData(
  orders: SalesOrder[],
  products: Product[],
  range: DateRange,
  limit = 8
): TreemapPoint[] {
  const data = revenueByProduct(orders, products, range).slice(0, limit)
  return data.map((d, i) => ({ name: d.name, value: d.revenue, color: TREEMAP_COLORS[i % TREEMAP_COLORS.length] }))
}

// ─── Health Score ────────────────────────────────────────

export interface HealthScore {
  score: number
  parts: {
    margin: number
    stock: number
    payment: number
    delivery: number
  }
}

export function computeHealthScore(kpis: Kpis, alerts: Alerts, orders: SalesOrder[]): HealthScore {
  // Margin health (0-25): based on gross margin %
  const margin = kpis.grossMarginPct.current
  const marginScore = Math.min(25, Math.max(0, (margin / 40) * 25)) // 40% margin = full score

  // Stock health (0-25): penalize low stock and stockouts
  const totalProducts = alerts.lowStock.length + alerts.stockouts.length
  const stockPenalty = (alerts.stockouts.length * 10) + (alerts.lowStock.length * 3)
  const stockScore = Math.max(0, 25 - stockPenalty)

  // Payment health (0-25): penalize overdue
  const overdueCount = alerts.overdueReceivables.length + alerts.overduePayables.length
  const paymentScore = Math.max(0, 25 - (overdueCount * 5))

  // Delivery health (0-25): penalize stuck orders
  const deliveredRatio = orders.length > 0
    ? orders.filter(o => o.status === 'delivered').length / orders.length
    : 1
  const stuckPenalty = alerts.stuckOrders.length * 5
  const deliveryScore = Math.max(0, Math.min(25, deliveredRatio * 25 - stuckPenalty))

  const score = Math.round(marginScore + stockScore + paymentScore + deliveryScore)

  return {
    score: Math.max(0, Math.min(100, score)),
    parts: {
      margin: Math.round(marginScore),
      stock: Math.round(stockScore),
      payment: Math.round(paymentScore),
      delivery: Math.round(deliveryScore),
    },
  }
}
