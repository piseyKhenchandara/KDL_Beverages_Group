import { useState, useEffect, useRef, createContext, useContext, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import {
  CheckCircle,
  ChevronRight,
  Clock,
  MapPin,
  ArrowRight,
  Package as PackageIcon,
  TrendingUp,
  Truck,
  AlertCircle,
  RefreshCw,
  X,
  Upload,
} from 'lucide-react'
import ExcelJS from 'exceljs'
import { useLanguage } from '../language/LanguageContext'
import { useAppContext } from '../context/ProductsContext'
import type { SalesOrder, Product } from '../context/ProductsContext'
import { DATE_PRESETS, presetToRange, type PeriodPreset } from '../lib/kpi'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts'

// ─── Utilities ───────────────────────────────────────────

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function formatTime(date: string | Date): string {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatRelative(date: string | Date, t: (key: string) => string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return t('justNow')
  if (mins < 60) return t('minutesAgo').replace('{0}', String(mins))
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return t('hoursAgo').replace('{0}', String(hrs))
  return t('daysAgo').replace('{0}', String(Math.floor(hrs / 24)))
}

// ─── Types ───────────────────────────────────────────────

interface OrderItem {
  id: number
  productName: string
  quantity: number
  unitName: string
}

interface Order {
  id: number
  code: string
  receiverName: string
  receiverAddress?: string
  status: 'pending' | 'out_for_delivery' | 'delivered' | 'confirmed'
  itemCount: number
  items: OrderItem[]
  lastUpdateAt: string
}

interface Stats {
  newOrders: number
  outForDelivery: number
  deliveredPendingConfirmation: number
  confirmedDeliveries: number
  categoryBreakdown: { category: string; count: number }[]
  topProducts: { name: string; quantity: number }[]
}

interface Activity {
  id: number
  type: string
  description: string
  timestamp: string
}

// ─── Derive stats from real orders ───────────────────────

function buildStats(orders: SalesOrder[], products: Product[]): Stats {
  // product_id → category lookup
  const categoryById: Record<string, string> = {}
  products.forEach(p => { categoryById[p.id] = p.category })

  // top products by qty sold
  const productQty: Record<string, number> = {}
  orders.forEach(o => o.items.forEach(item => {
    productQty[item.productName] = (productQty[item.productName] || 0) + item.quantity
  }))
  const topProducts = Object.entries(productQty)
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)

  // category breakdown by qty sold — include ALL product categories (0 if not sold)
  const ALL_CATEGORIES = ['Vegetable', 'Fruit', 'Milk', 'Dairy', 'Beverage', 'Snack']
  const categoryMap: Record<string, number> = {}
  ALL_CATEGORIES.forEach(c => { categoryMap[c] = 0 })
  orders.forEach(o => o.items.forEach(item => {
    const cat = categoryById[item.product_id] ?? 'Other'
    categoryMap[cat] = (categoryMap[cat] || 0) + item.quantity
  }))
  const categoryBreakdown = Object.entries(categoryMap)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)

  return {
    newOrders:                    orders.filter(o => o.status === 'pending').length,
    outForDelivery:               orders.filter(o => o.status === 'out_for_delivery').length,
    deliveredPendingConfirmation: orders.filter(o => o.status === 'ready').length,
    confirmedDeliveries:          orders.filter(o => o.status === 'delivered').length,
    categoryBreakdown,
    topProducts,
  }
}

// ─── Toast System ────────────────────────────────────────

interface Toast {
  id: number
  title: string
  message: string
  type: 'success' | 'error'
}

const ToastContext = createContext<{
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
} | null>(null)

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (title: string, message: string, type: Toast['type']) => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, title, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000)
  }

  return (
    <ToastContext.Provider value={{
      success: (t, m = '') => addToast(t, m, 'success'),
      error: (t, m = '') => addToast(t, m, 'error'),
    }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl px-4 py-3 shadow-lg border min-w-[280px] ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.message && <p className="text-xs mt-0.5 opacity-80">{toast.message}</p>}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) return { success: () => {}, error: () => {} }
  return ctx
}

// ─── Status Badge ────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-green-50 text-[#16a34a] border-red-100',
  out_for_delivery: 'bg-amber-50 text-amber-700 border-amber-200',
  delivered: 'bg-purple-50 text-purple-700 border-purple-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage()
  const STATUS_LABELS: Record<string, string> = {
    pending: t('new'),
    out_for_delivery: t('inTransit'),
    delivered: t('awaitingConfirm'),
    confirmed: t('confirmed'),
  }
  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
      STATUS_STYLES[status] || 'bg-gray-50 text-gray-600 border-gray-200'
    )}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}

// ─── Avatar ──────────────────────────────────────────────

function avatarUrl(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return `https://i.pravatar.cc/80?img=${(Math.abs(hash) % 70) + 1}`
}

// ─── Items Popover ───────────────────────────────────────

function ItemsPopover({ order, anchorRef, isOpen }: { order: Order; anchorRef: React.RefObject<HTMLElement | null>; isOpen: boolean }) {
  const { t } = useLanguage()
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const popoverRef = useRef<HTMLDivElement>(null)

  // Recalculate position every time popover opens or window scrolls
  useEffect(() => {
    if (!isOpen || !anchorRef.current) return

    const calculatePosition = () => {
      const rect = anchorRef.current!.getBoundingClientRect()
      const popoverHeight = popoverRef.current?.offsetHeight || 160
      setPos({
        top: rect.top - popoverHeight - 10,
        left: rect.left + rect.width / 2,
      })
    }

    calculatePosition()
    window.addEventListener('scroll', calculatePosition, true)
    return () => window.removeEventListener('scroll', calculatePosition, true)
  }, [isOpen, anchorRef])

  if (!isOpen) return null

  return createPortal(
    <motion.div
      ref={popoverRef}
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed z-[9999] w-64 bg-white rounded-xl border-2 border-[#16a34a] shadow-xl p-3 text-left"
      style={{
        top: pos.top,
        left: pos.left,
        transform: 'translate(-50%, 0)',
      }}
    >
      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-[#16a34a] rotate-45" />
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-gray-500 mb-2">
        {order.itemCount} {order.itemCount !== 1 ? t('items') : t('item')}
      </p>
      <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
        {order.items.map((it) => (
          <div key={it.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
            <span className="text-gray-800 flex-1 truncate">{it.productName}</span>
            <span className="text-gray-500 ml-2 flex-shrink-0 font-medium">{it.quantity} {it.unitName}</span>
          </div>
        ))}
      </div>
      {order.receiverAddress && (
        <div className="mt-2 pt-2 border-t border-slate-100">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-gray-500 mb-0.5">{t('deliverTo')}</p>
          <p className="text-xs text-gray-700 flex items-start gap-1.5">
            <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0 text-gray-400" />
            <span>{order.receiverAddress}</span>
          </p>
        </div>
      )}
    </motion.div>,
    document.body
  )
}

// ─── KPI Card ────────────────────────────────────────────

function KpiCard({ icon, iconBg, label, value, sub, delay = 0 }: {
  icon: React.ReactNode; iconBg: string; label: string; value: number; sub?: string; delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', iconBg)}>{icon}</div>
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-[#16a34a]">{value.toLocaleString()}</p>
        <p className="text-xs text-gray-500 mt-0.5 font-medium">{label}</p>
        {sub && <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  )
}

// ─── Donut Chart ─────────────────────────────────────────

function OrdersStatusDonut({ stats }: { stats: Stats }) {
  const { t } = useLanguage()
  const STATUS_SEGMENTS = [
    { label: t('new'),        value: stats.newOrders,                    color: '#EF4444' }, // red    = pending
    { label: t('ready'),      value: stats.deliveredPendingConfirmation, color: '#94A3B8' }, // gray   = ready
    { label: t('delivering'), value: stats.outForDelivery,               color: '#F59E0B' }, // amber  = out_for_delivery
    { label: t('delivered'),  value: stats.confirmedDeliveries,          color: '#10B981' }, // green  = delivered (complete)
  ]
  const data = STATUS_SEGMENTS.map((s) => ({ name: s.label, value: s.value, fill: s.color }))
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const colorByName = Object.fromEntries(data.map((d) => [d.name, d.fill]))

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="bg-slate-50 rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="mb-3">
        <h4 className="text-base font-semibold text-gray-800">{t('ordersByStatus')}</h4>
        <p className="text-xs text-gray-600 mt-0.5">{total} {t('totalOrders')}</p>
      </div>
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex-shrink-0" style={{ width: 200, height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2}
                dataKey="value" animationBegin={200} animationDuration={700} stroke="transparent"
                label={(props: any) => {
                  const { value, name, cx, cy, midAngle, innerRadius, outerRadius } = props
                  if (!value) return null
                  const rad = (-midAngle * Math.PI) / 180
                  const radius = (innerRadius + outerRadius) / 2
                  const x = cx + radius * Math.cos(rad)
                  const y = cy + radius * Math.sin(rad)
                  const pct = total > 0 ? Math.round((value / total) * 100) : 0
                  return (
                    <g>
                      <circle cx={x} cy={y} r={14} fill={colorByName[name] ?? '#94A3B8'} opacity={0.95} />
                      <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 12, fontWeight: 700, fill: '#fff' }}>
                        <tspan x={x} dy="-0.35em">{value}</tspan>
                        <tspan x={x} dy="1.2em" style={{ fontSize: 8, fontWeight: 600 }}>{pct}%</tspan>
                      </text>
                    </g>
                  )
                }} labelLine={false}>
                {data.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-[#16a34a]">{total}</span>
            <span className="text-[10px] uppercase tracking-wide text-gray-600">{t('orders2')}</span>
          </div>
        </div>
        <div className="w-full">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-[12%] right-[12%] h-0.5 bg-slate-200" />
            {data.map((d) => (
              <div key={d.name} className="flex flex-col items-center gap-1.5 relative z-10 flex-1">
                <div className="w-8 h-8 rounded-full flex items-center justify-center border-2 bg-white" style={{ borderColor: d.fill }}>
                  <span className="text-xs font-bold" style={{ color: d.fill }}>{d.value}</span>
                </div>
                <span className="text-[10px] font-medium text-gray-500 text-center leading-tight max-w-[70px]">{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Categories Card ─────────────────────────────────────

function CategoriesCard({ categoryBreakdown }: { categoryBreakdown: { category: string; count: number }[] }) {
  const { t } = useLanguage()
  const total = categoryBreakdown.reduce((sum, c) => sum + c.count, 0)
  const COLORS = ['#16a34a', '#f59e0b', '#fb923c', '#84cc16', '#22d3ee', '#a3e635']

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.24 }}
      className="bg-slate-50 rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col min-w-0">
      <div className="mb-3">
        <h4 className="text-base font-semibold text-gray-800">{t('categories')}</h4>
        <p className="text-xs text-gray-600 mt-0.5">{total} {t('unitsSoldAcross')} {categoryBreakdown.filter(c => c.count > 0).length} {t('categories')}</p>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={categoryBreakdown} cx="50%" cy="45%" outerRadius={80} paddingAngle={1}
              dataKey="count" nameKey="category"
              label={(props: any) => {
                const { name, value, cx, cy, midAngle, outerRadius } = props
                if (!value) return null
                const pct = total > 0 ? Math.round((value / total) * 100) : 0
                if (pct < 4) return null
                const rad = (-midAngle * Math.PI) / 180
                const x = cx + (outerRadius + 22) * Math.cos(rad)
                const y = cy + (outerRadius + 22) * Math.sin(rad)
                return (
                  <g>
                    <text x={x} y={y - 5} textAnchor="middle" style={{ fontSize: 9, fontWeight: 600, fill: '#03045E' }}>{name}</text>
                    <text x={x} y={y + 6} textAnchor="middle" style={{ fontSize: 9, fill: '#64748B' }}>{pct}%</text>
                  </g>
                )
              }} labelLine={false}>
              {categoryBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />)}
            </Pie>
            <Tooltip formatter={(value: number, name: string) => {
              const pct = total > 0 ? Math.round((value / total) * 100) : 0
              return [`${value} products (${pct}%)`, name]
            }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

// ─── Top Products Card ───────────────────────────────────

function TopProductsCard({ topProducts }: { topProducts: { name: string; quantity: number }[] }) {
  const { t } = useLanguage()
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.32 }}
      className="bg-slate-50 rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col">
      <div className="mb-3">
        <h4 className="text-base font-semibold text-gray-800">{t('topProducts')}</h4>
        <p className="text-xs text-gray-600 mt-0.5">{t('mostSold')}</p>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={topProducts} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }} barSize={18}>
            <XAxis type="number" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={{ stroke: '#E2E8F0' }} />
            <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10, fill: '#03045E' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={{ stroke: '#E2E8F0' }} />
            <Tooltip formatter={(value: number) => [`${value} sold`, 'Quantity']} />
            <Bar dataKey="quantity" fill="#16a34a" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}

// ─── Activity Dot ────────────────────────────────────────

function ActivityDot({ type }: { type: string }) {
  const colors: Record<string, string> = {
    'check-in': 'bg-emerald-500', 'check-out': 'bg-[#16a34a]', checkin: 'bg-emerald-500',
    checkout: 'bg-[#16a34a]', delivery: 'bg-red-400', expiry: 'bg-amber-500', default: 'bg-gray-400',
  }
  return <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5', colors[type] || colors.default)} />
}

// ─── Status Update Modal ─────────────────────────────────

function StatusUpdateModal({ delivery, onConfirm, onCancel, confirming }: {
  delivery: Order; onConfirm: (note: string) => void; onCancel: () => void; confirming: boolean
}) {
  const { t } = useLanguage()
  const [note, setNote] = useState('')
  const nextLabel = delivery.status === 'pending' ? t('outForDelivery') : delivery.status === 'out_for_delivery' ? t('delivered') : t('confirmed')

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onCancel} className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
          <div className="px-6 pt-5 pb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#16a34a]">{t('updateStatus')}</h3>
            <button onClick={onCancel} className="p-1.5 rounded-xl hover:bg-slate-100 transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          <div className="px-6 pb-5 space-y-4">
            <div className="flex items-center justify-center gap-3 py-3">
              <StatusBadge status={delivery.status} />
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-semibold text-gray-800">{nextLabel}</span>
            </div>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('addNoteOptional')} rows={3}
              className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
          </div>
          <div className="px-6 pb-5 flex items-center gap-2">
            <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-gray-500 hover:bg-slate-50">{t('cancel')}</button>
            <button onClick={() => onConfirm(note)} disabled={confirming}
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#16a34a] text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-50">
              {confirming ? t('updating') : t('confirm')}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  )
}

// ─── Live Clock ──────────────────────────────────────────

function LiveClock() {
  const { t } = useLanguage()
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="flex items-center gap-2 text-xs text-gray-500">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
      </span>
      <span className="font-medium">{t('live')}</span>
      <span className="text-gray-400">•</span>
      <span className="font-mono tabular-nums">{now.toLocaleTimeString()}</span>
    </div>
  )
}

// ─── Main Dashboard ──────────────────────────────────────

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function DashboardContent() {
  const { success } = useToast()
  const { t } = useLanguage()
  const { salesOrders, products } = useAppContext()
  const [statusModalOrder, setStatusModalOrder] = useState<Order | null>(null)
  const [datePreset, setDatePreset] = useState<PeriodPreset | 'all'>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Filter orders by date range
  const filteredOrders = salesOrders.filter(o => {
    const d = o.createdAt.slice(0, 10)
    if (dateFrom && d < dateFrom) return false
    if (dateTo && d > dateTo) return false
    return true
  })

  const STATS = buildStats(filteredOrders, products)

  // Map SalesOrder → Order shape for components
  const ORDERS: Order[] = filteredOrders
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map(o => ({
      id: o.id,
      code: o.code,
      receiverName: o.receiverName,
      receiverAddress: o.receiverAddress,
      status: (o.status === 'ready' ? 'out_for_delivery' : o.status) as Order['status'],
      itemCount: o.itemCount,
      items: o.items.map(i => ({ id: i.id, productName: i.productName, quantity: i.quantity, unitName: i.unitName })),
      lastUpdateAt: o.lastUpdateAt,
    }))

  // Build activity feed from recent status changes
  const ACTIVITY: Activity[] = filteredOrders
    .sort((a, b) => new Date(b.lastUpdateAt).getTime() - new Date(a.lastUpdateAt).getTime())
    .slice(0, 6)
    .map(o => ({
      id: o.id,
      type: o.status === 'delivered' ? 'delivery' : o.status === 'out_for_delivery' ? 'checkout' : 'checkin',
      description: `${o.code} — ${o.receiverName} · ${t(o.status === 'pending' ? 'new' : o.status === 'ready' ? 'readyToSend' : o.status === 'out_for_delivery' ? 'delivering' : 'delivered')}`,
      timestamp: o.lastUpdateAt,
    }))

  // Export Sales Dashboard to Excel with styled headers
  const handleExportExcel = async () => {
    const wb = new ExcelJS.Workbook()
    wb.creator = 'KDL Beverages Group'
    wb.created = new Date()

    const headerFill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FF16A34A' } }
    const headerFont = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
    const titleFill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FF15803D' } }
    const titleFont = { bold: true, color: { argb: 'FFFFFFFF' }, size: 14 }
    const border = { top: { style: 'thin' as const, color: { argb: 'FFD1D5DB' } }, bottom: { style: 'thin' as const, color: { argb: 'FFD1D5DB' } }, left: { style: 'thin' as const, color: { argb: 'FFD1D5DB' } }, right: { style: 'thin' as const, color: { argb: 'FFD1D5DB' } } }

    const addSheet = (name: string, title: string, headers: string[], rows: any[][], colWidths: number[]) => {
      const ws = wb.addWorksheet(name)
      // Title row
      ws.mergeCells('A1:B1')
      const titleRow = ws.getRow(1)
      titleRow.getCell(1).value = title
      titleRow.getCell(1).fill = titleFill
      titleRow.getCell(1).font = titleFont
      titleRow.getCell(1).alignment = { horizontal: 'center' }
      // Header row
      const headerRow = ws.getRow(3)
      headers.forEach((h, i) => {
        const cell = headerRow.getCell(i + 1)
        cell.value = h
        cell.fill = headerFill
        cell.font = headerFont
        cell.border = border
        cell.alignment = { horizontal: 'center' }
      })
      // Data rows
      rows.forEach((rowData) => {
        const row = ws.addRow(rowData)
        row.eachCell((cell) => { cell.border = border })
      })
      // Column widths
      colWidths.forEach((w, i) => { ws.getColumn(i + 1).width = w })
    }

    // Sheet 1: Dashboard Summary
    addSheet('Dashboard', 'Sales Dashboard Summary',
      ['Metric', 'Value'],
      [
        ['New Orders', STATS.newOrders],
        ['Out for Delivery', STATS.outForDelivery],
        ['Awaiting Confirmation', STATS.deliveredPendingConfirmation],
        ['Confirmed Deliveries', STATS.confirmedDeliveries],
      ],
      [25, 15]
    )

    // Sheet 2: Orders
    addSheet('Orders', 'Sales Orders',
      ['Order', 'Customer', 'Status', 'Items', 'Total', 'Payment', 'Date'],
      filteredOrders.map(o => {
        const total = o.items.reduce((s, i) => s + (i.unit_price ?? 0) * i.quantity, 0) + (o.delivery_fee ?? 0)
        return [o.code, o.receiverName, o.status, o.itemCount, `$${total.toFixed(2)}`, o.payment_status, o.createdAt.slice(0, 10)]
      }),
      [20, 22, 16, 8, 10, 10, 14]
    )

    // Sheet 3: Top Products
    addSheet('Top Products', 'Top Products by Quantity',
      ['Product', 'Quantity Sold'],
      STATS.topProducts.map(p => [p.name, p.quantity]),
      [25, 15]
    )

    // Download
    const buffer = await wb.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Sales_Dashboard_${new Date().toISOString().slice(0, 10)}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  }

  const confirmStatusUpdate = (note: string) => {
    if (!statusModalOrder) return
    success('Status Updated', `${statusModalOrder.code} status updated`)
    setStatusModalOrder(null)
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{t('salesDashboard')}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{t('todaysOverview')}</p>
          </div>
          <div className="flex items-center gap-2">
            <LiveClock />
            <button onClick={handleExportExcel} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors shadow-sm bg-green-600 text-white hover:bg-green-700" title="Export Excel">
              <Upload className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm">
          <span className="text-xs font-semibold text-gray-500 flex-shrink-0">{t('filterByDate')}</span>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 ml-auto flex-wrap">
            {DATE_PRESETS.map(p => (
              <button key={p.key} onClick={() => { setDatePreset(p.key); const r = presetToRange(p.key); setDateFrom(r.from); setDateTo(r.to) }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${datePreset === p.key ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                {t(p.key as Parameters<typeof t>[0])}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <OrdersStatusDonut stats={STATS} />
        <CategoriesCard categoryBreakdown={STATS.categoryBreakdown} />
        <TopProductsCard topProducts={STATS.topProducts} />
      </div>

      {/* Recent Orders - 5 max */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-gray-800">{t('ordersNeedingAction')}</h3>
          <Link to="/orders" className="text-xs text-[#16a34a] font-medium hover:underline">{t('viewAll')}</Link>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
          {ORDERS.slice(0, 5).map((order) => {
            const STATUS_STYLES: Record<string, string> = {
              pending:          'bg-green-50 text-green-700 border-green-200',
              out_for_delivery: 'bg-amber-50 text-amber-700 border-amber-200',
              delivered:        'bg-emerald-50 text-emerald-700 border-emerald-200',
              confirmed:        'bg-slate-100 text-slate-600 border-slate-200',
            }
            const STATUS_LABELS: Record<string, string> = {
              pending: t('new'), out_for_delivery: t('delivering'), delivered: t('delivered'), confirmed: t('ready'),
            }
            return (
              <Link key={order.id} to="/orders"
                className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <img src={avatarUrl(order.receiverName)} alt="" className="w-9 h-9 rounded-full bg-slate-100 flex-shrink-0 object-cover" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-[#16a34a] transition-colors">{order.receiverName}</p>
                    <p className="text-xs text-gray-400 truncate">{order.code} · {order.itemCount} {t('items')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={cn('text-[10px] font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap', STATUS_STYLES[order.status] || STATUS_STYLES.confirmed)}>
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                  <span className="text-xs text-gray-400 hidden sm:inline">{formatRelative(order.lastUpdateAt, t)}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#16a34a] transition-colors" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="text-base font-semibold text-gray-800 mb-3">{t('recentActivity')}</h3>
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-base font-semibold text-gray-800">{t('todaysActivity')}</h4>
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs text-emerald-600 font-medium">{t('live')}</span>
            </div>
          </div>
          <div className="space-y-0">
            {ACTIVITY.slice(0, 6).map((activity, i) => (
              <motion.div key={activity.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: 0.45 + i * 0.05 }}
                className="flex items-start gap-3 py-3 border-b border-slate-200 last:border-0">
                <ActivityDot type={activity.type} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{activity.description}</p>
                </div>
                <span className="text-xs text-gray-600 flex-shrink-0">{formatTime(activity.timestamp)}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Drawer */}

      {/* Modal */}
      <AnimatePresence>
        {statusModalOrder && (
          <StatusUpdateModal delivery={statusModalOrder} onConfirm={confirmStatusUpdate}
            onCancel={() => setStatusModalOrder(null)} confirming={false} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Dashboard() {
  return (
    <ToastProvider>
      <DashboardContent />
    </ToastProvider>
  )
}
