import { useState, useEffect, useRef, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import {
  Search,
  CheckCircle,
  Clock,
  MapPin,
  ArrowRight,
  Package as PackageIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Filter,
  Banknote,
  Smartphone,
  Building2,
  Truck,
} from 'lucide-react'
import { useAppContext, SalesOrder, SalesOrderItem } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'
import { exportSheet, downloadWorkbook, XLSXStyle } from '../lib/exportExcel'
import { DATE_PRESETS, presetToRange, type PeriodPreset } from '../lib/kpi'

type Order = SalesOrder
type OrderItem = SalesOrderItem
type StatusFilter = 'all' | 'pending' | 'ready' | 'out_for_delivery' | 'delivered'
type DateRange = 'today' | 'week' | 'month' | 'all'

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function getPresetDates(preset: DateRange): { from: string; to: string } {
  const today = todayStr()
  if (preset === 'all') return { from: '', to: '' }
  if (preset === 'today') return { from: today, to: today }
  if (preset === 'week') {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    return { from: weekAgo.toISOString().slice(0, 10), to: today }
  }
  if (preset === 'month') {
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    return { from: monthAgo.toISOString().slice(0, 10), to: today }
  }
  return { from: '', to: '' }
}

// ─── Utilities ───────────────────────────────────────────

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function formatRelative(date: string | Date, t: (key: string) => string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return t('justNow')
  if (mins < 60) return t('minutesAgo').replace('{0}', String(mins))
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return t('hoursAgo').replace('{0}', String(hrs))
  const days = Math.floor(hrs / 24)
  if (days < 7) return t('daysAgo').replace('{0}', String(days))
  return t('weeksAgo').replace('{0}', String(Math.floor(days / 7)))
}

function avatarUrl(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  const id = (Math.abs(hash) % 70) + 1
  return `https://i.pravatar.cc/80?img=${id}`
}

function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const sz = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10'
  return (
    <img
      src={avatarUrl(name)}
      alt={name}
      className={cn('rounded-full object-cover flex-shrink-0 border-2 border-white shadow-sm', sz)}
    />
  )
}

// ─── Mock Data ───────────────────────────────────────────

const CUSTOMERS = [
  { name: 'រីលក្ខណ៍', address: '123 Moi Ave, Nairobi' },
  { name: 'ឃួន សុម៉ាលី', address: '456 Kenyatta Rd, Mombasa' },
  { name: 'ហែម ស្រីពេជ្រ', address: '789 Kisumu Blvd, Kisumu' },
  { name: 'ប៊ុន សុជាតិ', address: '321 Nyeri St, Nyeri' },
  { name: 'នី សុភា', address: '654 Eldoret Ave, Eldoret' },
  { name: 'សុខ វណ្ណា', address: '987 Thika Rd, Thika' },
  { name: 'ចេង សុភ័ក្រ', address: '159 Nakuru Rd, Nakuru' },
  { name: 'ហួត រតនា', address: '753 Malindi Rd, Malindi' },
  { name: 'កុយ សុវណ្ណ', address: '357 Iten Rd, Iten' },
  { name: 'ធី ស្រីមុំ', address: '951 Kericho St, Kericho' },
  { name: 'អ៊ុក សុភា', address: '486 Embu Rd, Embu' },
  { name: 'សែម វិសាល', address: '729 Meru Ave, Meru' },
  { name: 'រ៉ន ចាន់ថា', address: '147 Bungoma Rd, Bungoma' },
  { name: 'ប៉ែន សុជាតា', address: '852 Machakos Rd, Machakos' },
  { name: 'ជិន ដារ៉ា', address: '963 Homa Bay Rd, Homa Bay' },
  { name: 'រីលក្ខណ៍', address: '258 Naivasha Rd, Naivasha' },
  { name: 'ឃួន សុម៉ាលី', address: '369 Nanyuki Rd, Nanyuki' },
  { name: 'ហែម ស្រីពេជ្រ', address: '147 Kisii Rd, Kisii' },
  { name: 'ប៊ុន សុជាតិ', address: '789 Eldama Ravine, Baringo' },
  { name: 'នី សុភា', address: '456 Nyahururu Rd, Nyahururu' },
]

const STATUSES: Order['status'][] = ['pending', 'ready', 'out_for_delivery', 'delivered']
const DELIVERERS = [
  { name: 'រីលក្ខណ៍', status: 'available' },
  { name: 'ឃួន សុម៉ាលី', status: 'on_delivery' },
  { name: 'ហែម ស្រីពេជ្រ', status: 'available' },
  { name: 'ប៊ុន សុជាតិ', status: 'off_duty' },
]
// ─── Status Transition Map ───────────────────────────────

const NEXT_STATUS: Record<string, Order['status'] | null> = {
  pending: 'ready',
  ready: 'out_for_delivery',
  out_for_delivery: 'delivered',
  delivered: null,
}

// ─── Color System ────────────────────────────────────────
// STATUS (pill + filter chip) — SAME color, one per status:
//   New (pending)         = slate/gray
//   Ready to Send (ready) = blue
//   Delivering            = amber
//   Delivered (terminal)  = purple
//
// ACTION BUTTONS — progression system, all solid/saturated:
//   Prepare (pending)     = slate-600
//   Send to Driver (ready)= blue-600
//   Mark Delivered        = amber-600
//   (Delivered = terminal, no action button)
// Status pill/chip and action button colors are INDEPENDENT by design.

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-red-50 text-red-700 border-red-200',
  ready: 'bg-slate-100 text-slate-600 border-slate-200',
  out_for_delivery: 'bg-amber-50 text-amber-700 border-amber-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

const STATUS_DOT_COLORS: Record<string, string> = {
  pending: 'bg-red-500',
  ready: 'bg-slate-400',
  out_for_delivery: 'bg-amber-400',
  delivered: 'bg-emerald-500',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'New',
  ready: 'Ready to Send',
  out_for_delivery: 'Delivering',
  delivered: 'Delivered',
}

const FILTER_COLORS: Record<string, { active: string; dot: string; count: string }> = {
  all: { active: 'bg-slate-800 text-white', dot: 'bg-slate-400', count: 'bg-white/20 text-white' },
  pending: { active: 'bg-red-600 text-white', dot: 'bg-red-400', count: 'bg-white/20 text-white' },
  ready: { active: 'bg-slate-600 text-white', dot: 'bg-slate-400', count: 'bg-white/20 text-white' },
  out_for_delivery: { active: 'bg-amber-500 text-white', dot: 'bg-amber-400', count: 'bg-white/20 text-white' },
  delivered: { active: 'bg-emerald-600 text-white', dot: 'bg-emerald-500', count: 'bg-white/20 text-white' },
}

function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage()
  const STATUS_LABELS: Record<string, string> = {
    pending: t('new'),
    ready: t('readyToSend'),
    out_for_delivery: t('delivering'),
    delivered: t('delivered'),
  }
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
      STATUS_STYLES[status] || 'bg-gray-50 text-gray-600 border-gray-200'
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full', STATUS_DOT_COLORS[status] || 'bg-gray-400')} />
      {STATUS_LABELS[status] || status}
    </span>
  )
}

// ─── Items Popover ───────────────────────────────────────

function ItemsPopover({ order, anchorRef, isOpen }: { order: Order; anchorRef: React.RefObject<HTMLElement | null>; isOpen: boolean }) {
  const { t } = useLanguage()
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const popoverRef = useRef<HTMLDivElement>(null)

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
      className="fixed z-[9999] w-72 bg-white rounded-xl border-2 border-[#16a34a] shadow-xl p-4 text-left"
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
      <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
        {order.items.map((it) => (
          <div key={it.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
            <span className="text-gray-800 flex-1 truncate">{it.productName}</span>
            <span className="text-gray-500 ml-2 flex-shrink-0 font-medium">{it.quantity} {it.unitName}</span>
          </div>
        ))}
      </div>
      {order.receiverAddress && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-gray-500 mb-1">{t('deliverTo')}</p>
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

// ─── Order Drawer ────────────────────────────────────────

function PaymentBadge({ status, method }: { status: Order['payment_status']; method: Order['payment_method'] }) {
  const { t } = useLanguage()
  const METHOD_LABELS: Record<string, string> = { cash: t('cash'), qr_bank: 'QR Bank', bank_transfer: t('bankTransfer') }
  if (status === 'paid') return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <CheckCircle className="w-3 h-3" />
      {t('paid')}{method ? ` · ${METHOD_LABELS[method]}` : ''}
    </span>
  )
  if (status === 'partial') return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" />
      {t('partialPayment')}
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
      <Clock className="w-3 h-3" />
      {t('unpaid')}
    </span>
  )
}

const BANK_INFO = {
  aba:      { label: 'ABA Bank',      logo: '/bank/aba_logo.png' },
  acleda:   { label: 'ACLEDA Bank',   logo: '/bank/acelida.png' },
  chipmong: { label: 'Chip Mong Bank',logo: '/bank/chipmong_bank.png' },
  wing:     { label: 'Wing Bank',     logo: '/bank/wing_bank.png' },
}

const DELIVERER_STATUS_STYLE: Record<string, { dot: string; badge: string }> = {
  available:   { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  on_delivery: { dot: 'bg-amber-500',   badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  off_duty:    { dot: 'bg-slate-300',   badge: 'bg-slate-50 text-slate-500 border-slate-200' },
}

function OrderDrawer({ order, onClose, onAssignDeliverer }: { order: Order; onClose: () => void; onAssignDeliverer: (orderId: number, deliverer: string) => void }) {
  const { t } = useLanguage()
  const [selectedDeliverer, setSelectedDeliverer] = useState(order.deliverer || '')

  const subtotal = order.items.reduce((sum, item) => sum + (item.unit_price ?? 0) * item.quantity, 0)
  const total = subtotal + (order.delivery_fee ?? 0)
  const hasPrice = order.items.some(i => i.unit_price != null)
  const isDelivery = order.order_type === 'delivery'

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 pointer-events-none">
        <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto pointer-events-auto">

          {/* ── Header ── */}
          <div className={cn('px-6 py-4 rounded-t-3xl sm:rounded-t-2xl flex items-center justify-between gap-4', order.payment_status === 'paid' ? 'bg-green-50 border-b border-green-100' : order.payment_status === 'partial' ? 'bg-amber-50 border-b border-amber-100' : 'bg-red-50 border-b border-red-100')}>
            <div className="flex items-center gap-4">
              <Avatar name={order.receiverName} />
              <div>
                <p className="text-gray-900 font-bold text-lg leading-tight">{order.receiverName}</p>
                <p className="text-gray-500 text-sm font-semibold mt-0.5 tracking-wide">{order.code} · {new Date(order.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              {order.payment_status === 'paid' && (
                <div className="flex items-center gap-2 bg-green-100 border border-green-200 rounded-xl px-3 py-2">
                  {order.bank && BANK_INFO[order.bank] ? (
                    <img src={BANK_INFO[order.bank].logo} alt={order.bank} className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <Banknote className="w-4 h-4 text-green-600" />
                  )}
                  <div>
                    <p className="text-green-700 font-bold text-sm leading-none">{t('paid')}</p>
                    {order.bank && <p className="text-green-500 text-[10px] mt-0.5">{BANK_INFO[order.bank]?.label.replace(' Bank','')}</p>}
                  </div>
                  <CheckCircle className="w-4 h-4 text-green-500 ml-1" />
                </div>
              )}
              {order.payment_status === 'unpaid' && (
                <div className="flex items-center gap-1.5 bg-red-100 border border-red-200 rounded-xl px-3 py-2">
                  <Clock className="w-4 h-4 text-red-400" />
                  <span className="text-red-600 font-semibold text-sm">{t('unpaid')}</span>
                </div>
              )}
              {order.payment_status === 'partial' && (
                <div className="flex items-center gap-1.5 bg-amber-100 border border-amber-200 rounded-xl px-3 py-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span className="text-amber-600 font-semibold text-sm">{t('partialPayment')}</span>
                </div>
              )}
              <button onClick={onClose} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* ── Body: 2 columns ── */}
          <div className="grid grid-cols-2 gap-5 p-6 items-stretch">

            {/* LEFT */}
            <div className="flex flex-col gap-4">

              {/* Delivery location */}
              {isDelivery && (
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="relative h-24 bg-[#eef3ee] overflow-hidden">
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `linear-gradient(rgba(80,120,80,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(80,120,80,0.5) 1px, transparent 1px)`, backgroundSize: '24px 24px' }} />
                    <div className="absolute top-[40%] left-0 right-0 h-2 bg-white/60" />
                    <div className="absolute top-0 bottom-0 left-[38%] w-2 bg-white/60" />
                    <div className="absolute top-[65%] left-0 right-0 h-1.5 bg-white/40" />
                    <div className="absolute top-0 bottom-0 left-[65%] w-1.5 bg-white/40" />
                    <div className="absolute top-[36%] left-[38%] -translate-x-1/2 -translate-y-full flex flex-col items-center">
                      <div className="relative">
                        <div className="absolute -inset-2 bg-[#16a34a]/20 rounded-full animate-ping" />
                        <div className="relative w-7 h-7 bg-[#16a34a] rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                          <MapPin className="w-3.5 h-3.5 text-white" />
                        </div>
                      </div>
                      <div className="w-1.5 h-1.5 bg-[#16a34a] rounded-full mt-0.5" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-white">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <p className="text-sm font-medium text-gray-800 truncate">{order.receiverAddress}</p>
                  </div>
                </div>
              )}

              {/* Walk-in indicator */}
              {!isDelivery && (
                <div className="border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-2">
                  <PackageIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <p className="text-sm font-medium text-gray-700">{t('walkInCustomer')}</p>
                </div>
              )}

              {/* Deliverer */}
              {isDelivery && (
                <div className="border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-3">{t('assignDeliverer')}</p>
                  <div className="space-y-2">
                    {DELIVERERS.map(driver => {
                      const st = DELIVERER_STATUS_STYLE[driver.status]
                      const isSelected = selectedDeliverer === driver.name
                      const isAssigned = order.deliverer === driver.name
                      const canSelect = driver.status === 'available'
                      return (
                        <button key={driver.name} disabled={!canSelect}
                          onClick={() => canSelect && setSelectedDeliverer(isSelected ? '' : driver.name)}
                          className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-left transition-all',
                            isSelected ? 'border-[#16a34a] bg-green-50' : 'border-slate-200 bg-white',
                            !canSelect && 'opacity-50 cursor-not-allowed'
                          )}>
                          <Avatar name={driver.name} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-gray-800 truncate">{driver.name}</p>
                            <div className="flex items-center gap-1 mt-0.5">
                              <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', st.dot)} />
                              <span className="text-[10px] text-gray-500">
                              {driver.status === 'available' ? t('available') : driver.status === 'on_delivery' ? t('onDelivery') : t('offDuty')}
                            </span>
                            </div>
                          </div>
                          {isAssigned && <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />}
                        </button>
                      )
                    })}
                  </div>
                  {selectedDeliverer && selectedDeliverer !== order.deliverer && (
                    <button onClick={() => { onAssignDeliverer(order.id, selectedDeliverer) }}
                      className="w-full mt-3 py-2.5 rounded-xl bg-[#16a34a] text-sm font-bold text-white hover:bg-[#15803d] transition-colors">
                      {t('confirm')} — {selectedDeliverer}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT: Items + Total */}
            <div className="flex flex-col h-full">
              <div className="border border-slate-200 rounded-xl overflow-hidden flex-1 flex flex-col">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-500">{t('items')} ({order.itemCount})</p>
                </div>
                <div className="grid grid-cols-12 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 border-b border-slate-100">
                  <span className="col-span-5">{t('product')}</span>
                  <span className="col-span-2 text-right">{t('qty')}</span>
                  <span className="col-span-2 text-right">{t('unitPrice')}</span>
                  <span className="col-span-3 text-right">{t('amount')}</span>
                </div>
                {order.items.map((item, idx) => (
                  <div key={item.id} className={cn('grid grid-cols-12 px-4 py-2.5 text-sm items-center', idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50')}>
                    <span className="col-span-5 font-medium text-gray-800 truncate">{item.productName}</span>
                    <span className="col-span-2 text-right text-gray-600">{item.quantity}</span>
                    <span className="col-span-2 text-right text-gray-400 text-xs">{item.unit_price != null ? `$${item.unit_price.toFixed(2)}` : '—'}</span>
                    <span className="col-span-3 text-right font-semibold text-gray-800">{item.unit_price != null ? `$${(item.unit_price * item.quantity).toFixed(2)}` : '—'}</span>
                  </div>
                ))}
                {hasPrice && (
                  <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 space-y-1.5">
                    {isDelivery && (
                      <div className="flex justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Truck className="w-3 h-3" />{t('deliveryFee')}</span>
                        <span>${(order.delivery_fee ?? 0).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                      <span className="text-sm font-bold text-gray-700">{t('total')}</span>
                      <span className="text-xl font-bold text-gray-900">${total.toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-center text-[10px] text-gray-300 mt-3">{t('lastUpdated')}: {formatRelative(order.lastUpdateAt, t)}</p>
            </div>

          </div>
        </div>
      </motion.div>
    </>
  )
}

// ─── Main Orders Page ────────────────────────────────────

export default function OrdersPage() {
  const { t } = useLanguage()
  const { salesOrders: orders, setSalesOrders: setOrders } = useAppContext()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [datePreset, setDatePreset] = useState<PeriodPreset | 'all'>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [drawerOrderId, setDrawerOrderId] = useState<number | null>(null)
  const [hoveredRowId, setHoveredRowId] = useState<number | null>(null)

  const applyPreset = (preset: PeriodPreset | 'all') => {
    setDatePreset(preset)
    const { from, to } = presetToRange(preset)
    setDateFrom(from)
    setDateTo(to)
  }

  // Status transition function
  const advanceStatus = (orderId: number, paymentMethod?: 'cash' | 'bank_transfer') => {
    setOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order
      // walk-in orders skip out_for_delivery
      let nextStatus: Order['status'] | null = NEXT_STATUS[order.status]
      if (order.order_type === 'walk_in' && order.status === 'ready') nextStatus = 'delivered'
      if (!nextStatus) return order
      return { ...order, status: nextStatus, payment_method: paymentMethod || order.payment_method, lastUpdateAt: new Date().toISOString() }
    }))
  }

  // Assign deliverer function
  const assignDeliverer = (orderId: number, deliverer: string) => {
    setOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order
      return { ...order, deliverer: deliverer || undefined }
    }))
  }

  // Filter orders
  const filteredOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).filter((order) => {
    const matchesSearch = search === '' ||
      order.receiverName.toLowerCase().includes(search.toLowerCase()) ||
      order.code.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    const matchesDate = (() => {
      if (!dateFrom && !dateTo) return true
      const orderDate = order.createdAt.slice(0, 10)
      if (dateFrom && orderDate < dateFrom) return false
      if (dateTo && orderDate > dateTo) return false
      return true
    })()
    return matchesSearch && matchesStatus && matchesDate
  })

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + pageSize)

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [search, statusFilter, dateFrom, dateTo, pageSize, datePreset])

  // Status counts reflect the currently selected date range
  const dateFilteredOrders = orders.filter(order => {
    if (!dateFrom && !dateTo) return true
    const orderDate = order.createdAt.slice(0, 10)
    if (dateFrom && orderDate < dateFrom) return false
    if (dateTo && orderDate > dateTo) return false
    return true
  })
  const statusCounts = {
    all: dateFilteredOrders.length,
    pending: dateFilteredOrders.filter(o => o.status === 'pending').length,
    ready: dateFilteredOrders.filter(o => o.status === 'ready').length,
    out_for_delivery: dateFilteredOrders.filter(o => o.status === 'out_for_delivery').length,
    delivered: dateFilteredOrders.filter(o => o.status === 'delivered').length,
  }

  const orderTotal = (o: Order) => o.items.reduce((s, i) => s + (i.unit_price ?? 0) * i.quantity, 0) + (o.delivery_fee ?? 0)

  const totalRevenue = dateFilteredOrders.filter(o => o.payment_status === 'paid').reduce((s, o) => s + orderTotal(o), 0)
  const totalUnpaid = dateFilteredOrders.filter(o => o.payment_status === 'unpaid').reduce((s, o) => s + orderTotal(o), 0)

  // Revenue by payment method
  const revenueByMethod = {
    cash: dateFilteredOrders.filter(o => o.payment_status === 'paid' && o.payment_method === 'cash').reduce((s, o) => s + orderTotal(o), 0),
    aba: dateFilteredOrders.filter(o => o.payment_status === 'paid' && o.bank === 'aba').reduce((s, o) => s + orderTotal(o), 0),
    acleda: dateFilteredOrders.filter(o => o.payment_status === 'paid' && o.bank === 'acleda').reduce((s, o) => s + orderTotal(o), 0),
    chipmong: dateFilteredOrders.filter(o => o.payment_status === 'paid' && o.bank === 'chipmong').reduce((s, o) => s + orderTotal(o), 0),
    wing: dateFilteredOrders.filter(o => o.payment_status === 'paid' && o.bank === 'wing').reduce((s, o) => s + orderTotal(o), 0),
  }
  // Pending money = active orders not yet paid
  const pendingMoney = dateFilteredOrders
    .filter(o => ['pending','ready','out_for_delivery'].includes(o.status) && o.payment_status !== 'paid')
    .reduce((s, o) => s + orderTotal(o), 0)

  // Get live drawer order data
  const drawerOrder = drawerOrderId ? orders.find(o => o.id === drawerOrderId) || null : null

  const handleExport = () => {
    const wb = XLSXStyle.utils.book_new()
    const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

    // Sheet 1: Order summary
    const wsSummary = exportSheet(
      'SALES ORDERS REPORT',
      ['Order Code', 'Customer', 'Type', 'Status', 'Items', 'Subtotal', 'Delivery Fee', 'Total', 'Payment', 'Bank', 'Date'],
      filteredOrders.map(o => {
        const sub = o.items.reduce((s, i) => s + (i.unit_price ?? 0) * i.quantity, 0)
        return [o.code, o.receiverName, o.order_type, o.status, o.itemCount, sub, o.delivery_fee ?? 0, sub + (o.delivery_fee ?? 0), o.payment_status, o.bank ?? '', o.createdAt.slice(0, 10)]
      }),
      { moneyCols: [5, 6, 7], dateCols: [10], subTitle: `Exported ${date} · ${filteredOrders.length} orders`, colWidths: [20, 22, 10, 16, 6, 10, 12, 10, 10, 10, 12] }
    )
    XLSXStyle.utils.book_append_sheet(wb, wsSummary, 'Orders')

    // Sheet 2: Order line items (one row per product per order)
    const wsItems = exportSheet(
      'ORDER LINE ITEMS',
      ['Order Code', 'Customer', 'Date', 'Product', 'Qty', 'Unit', 'Unit Price', 'Line Total'],
      filteredOrders.flatMap(o =>
        o.items.map(i => {
          const lineTotal = (i.unit_price ?? 0) * i.quantity
          return [o.code, o.receiverName, o.createdAt.slice(0, 10), i.productName, i.quantity, i.unitName, i.unit_price ?? '', lineTotal || '']
        })
      ),
      { moneyCols: [6, 7], dateCols: [2], subTitle: `${filteredOrders.reduce((s, o) => s + o.items.length, 0)} line items`, colWidths: [20, 22, 12, 20, 8, 8, 12, 12] }
    )
    XLSXStyle.utils.book_append_sheet(wb, wsItems, 'Line Items')

    downloadWorkbook(wb, `Sales_Orders_${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('salesOrdersPage')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('manageOrders')}</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          {t('exportExcel')}
        </button>
      </div>
      {/* Filters - Sticky */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4 sticky top-0 z-30">
        {/* Search and Date */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a] transition-all"
            />
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 flex-wrap">
            {DATE_PRESETS.map((p) => (
              <button key={p.key} onClick={() => applyPreset(p.key)}
                className={cn('px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap',
                  datePreset === p.key ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700')}>
                {t(p.key as Parameters<typeof t>[0])}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-2 flex-wrap">
          {([
            { key: 'all', label: t('all'), count: statusCounts.all },
            { key: 'pending', label: t('new'), count: statusCounts.pending },
            { key: 'ready', label: t('ready'), count: statusCounts.ready },
            { key: 'out_for_delivery', label: t('delivering'), count: statusCounts.out_for_delivery },
            { key: 'delivered', label: t('delivered'), count: statusCounts.delivered },
          ] as const).map((opt) => {
            const active = statusFilter === opt.key
            const colors = FILTER_COLORS[opt.key] || FILTER_COLORS.all
            return (
              <button
                key={opt.key}
                onClick={() => setStatusFilter(opt.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
                  active
                    ? colors.active + ' shadow-sm'
                    : 'bg-white text-gray-600 border border-slate-200 hover:bg-slate-50 hover:text-gray-800'
                )}
              >
                {!active && <span className={cn('w-1.5 h-1.5 rounded-full', colors.dot)} />}
                {opt.label}
                <span className={cn(
                  'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                  active ? colors.count : 'bg-slate-100 text-gray-500'
                )}>
                  {opt.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3">
        {/* Revenue by method */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 mb-3">{t('totalRevenue')} · <span className="text-[#16a34a] font-bold">${totalRevenue.toFixed(2)}</span></p>
          <div className="space-y-2">
            {revenueByMethod.cash > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-xs text-gray-600">{t('cash')}</span>
                </div>
                <span className="text-xs font-semibold text-gray-800">${revenueByMethod.cash.toFixed(2)}</span>
              </div>
            )}
            {(['aba','acleda','chipmong','wing'] as const).map(bank => revenueByMethod[bank] > 0 && (
              <div key={bank} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={BANK_INFO[bank].logo} alt={bank} className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
                  <span className="text-xs text-gray-600">{BANK_INFO[bank].label.replace(' Bank','')}</span>
                </div>
                <span className="text-xs font-semibold text-gray-800">${revenueByMethod[bank].toFixed(2)}</span>
              </div>
            ))}
            {totalRevenue === 0 && <p className="text-xs text-gray-400 italic">{t('noRevenueYet')}</p>}
          </div>
        </div>

        {/* Pending money */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('pendingCollection')}</p>
            <p className="text-2xl font-bold text-amber-500">${pendingMoney.toFixed(2)}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{t('activeOrdersNotPaid')}</p>
          </div>
        </div>
      </div>


      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-green-50 border-b border-green-100">
                <th className="text-left text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('customer')}</th>
                <th className="text-left text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('order')}</th>
                <th className="text-left text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('items')}</th>
                <th className="text-left text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('type')}</th>
                <th className="text-left text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('status')}</th>
                <th className="text-left text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('total')}</th>
                <th className="text-left text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('lastUpdated')}</th>
                <th className="text-right text-xs font-semibold text-black whitespace-nowrap py-3 px-4">{t('action')}</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {paginatedOrders.map((order, i) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    index={i}
                    isHovered={hoveredRowId === order.id}
                    dimOthers={hoveredRowId !== null && hoveredRowId !== order.id}
                    onRowClick={() => setDrawerOrderId(order.id)}
                    onHoverStart={() => setHoveredRowId(order.id)}
                    onHoverEnd={() => setHoveredRowId(null)}
                    onAdvanceStatus={advanceStatus}
                  />
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredOrders.length === 0 && (
          <div className="py-16 text-center">
            <Filter className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-600">{t('noOrdersFound')}</p>
            <p className="text-xs text-gray-400 mt-1">{t('tryAdjusting')}</p>
          </div>
        )}

        {/* Pagination */}
        {filteredOrders.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t border-slate-200 bg-slate-50">
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">{t('show')}</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="px-2 py-1 text-xs border border-slate-200 rounded-xl bg-white"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="text-xs text-gray-500">
                {t('showing')} {startIndex + 1}–{Math.min(startIndex + pageSize, filteredOrders.length)} {t('of')} {filteredOrders.length} {t('orders2')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <span className="text-xs text-gray-600 min-w-[60px] text-center">
                {t('page')} {currentPage} {t('of')} {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {drawerOrder && <OrderDrawer order={drawerOrder} onClose={() => setDrawerOrderId(null)} onAssignDeliverer={assignDeliverer} />}
      </AnimatePresence>
    </div>
  )
}

// ─── Total Cell ──────────────────────────────────────────

function TotalCell({ order }: { order: Order }) {
  const { t } = useLanguage()
  const subtotal = order.items.reduce((sum, item) => sum + (item.unit_price ?? 0) * item.quantity, 0)
  const total = subtotal + (order.delivery_fee ?? 0)
  const hasPrice = order.items.some(i => i.unit_price != null)

  const PAYMENT_DOT: Record<string, string> = {
    paid: 'bg-emerald-500',
    partial: 'bg-amber-500',
    unpaid: 'bg-red-400',
  }

  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-sm font-semibold text-gray-800">{hasPrice ? `$${total.toFixed(2)}` : '—'}</span>
      <div className="inline-flex items-center gap-1">
        <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', PAYMENT_DOT[order.payment_status] || 'bg-gray-300')} />
        <span className="text-[10px] text-gray-500">
          {order.payment_status === 'paid' ? t('paid') : order.payment_status === 'partial' ? t('partialPayment') : t('unpaid')}
        </span>
        {order.payment_status === 'paid' && order.bank && (
          <img src={BANK_INFO[order.bank]?.logo} alt={order.bank} className="h-5 w-5 object-cover rounded-full ml-0.5" />
        )}
      </div>
    </div>
  )
}

// ─── Table Row Component ─────────────────────────────────

function OrderRow({ order, index, isHovered, dimOthers, onRowClick, onHoverStart, onHoverEnd, onAdvanceStatus }: {
  order: Order
  index: number
  isHovered: boolean
  dimOthers: boolean
  onRowClick: () => void
  onHoverStart: () => void
  onHoverEnd: () => void
  onAdvanceStatus: (orderId: number, paymentMethod?: 'cash' | 'bank_transfer') => void
}) {
  const [itemsOpen, setItemsOpen] = useState(false)
  const [showPaymentOptions, setShowPaymentOptions] = useState(false)
  const buttonRef = useRef<HTMLDivElement>(null)

  // Action buttons — only for non-terminal states. Delivered = final, no action.
  const { t } = useLanguage()
  const isWalkIn = order.order_type === 'walk_in'
  const ACTION_STYLES: Record<string, { label: string; color: string } | undefined> = {
    pending: { label: t('prepare'), color: 'bg-slate-600 hover:bg-slate-700 text-white' },
    // walk-in: ready → mark delivered directly; delivery: ready → send to driver
    ready: isWalkIn
      ? { label: t('confirmPickup'), color: 'bg-emerald-600 hover:bg-emerald-700 text-white' }
      : { label: t('sendToDriver'), color: 'bg-blue-600 hover:bg-blue-700 text-white' },
    // out_for_delivery = driver's responsibility, no admin action
    // delivered = terminal state, no action button
  }
  const action = ACTION_STYLES[order.status]

  return (
    <motion.tr
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      onClick={onRowClick}
      onMouseEnter={() => { setItemsOpen(true); onHoverStart() }}
      onMouseLeave={() => { setItemsOpen(false); onHoverEnd() }}
      className={cn(
        'group cursor-pointer transition-colors border-b border-slate-200 last:border-0',
        isHovered ? 'bg-slate-100' : dimOthers ? 'opacity-60' : 'hover:bg-slate-50'
      )}
    >
      <td className="py-3 px-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Avatar name={order.receiverName} size="sm" />
            <span className="text-sm font-medium text-gray-900 truncate">{order.receiverName}</span>
          </div>
          {order.deliverer && order.status !== 'pending' && (
            <p className="text-[11px] text-gray-400 mt-0.5 ml-10.5">→ {order.deliverer}</p>
          )}
        </div>
      </td>
      <td className="py-3 px-4">
        <span className="font-mono text-sm text-gray-600 whitespace-nowrap">{order.code}</span>
      </td>
      <td className="py-3 px-4">
        <div ref={buttonRef} className="relative inline-block">
          <button
            onClick={(e) => { e.stopPropagation(); setItemsOpen((v) => !v) }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-[#16a34a] text-xs font-medium hover:bg-green-100 transition-colors"
          >
            <PackageIcon className="w-3 h-3" />
            {order.itemCount} {order.itemCount !== 1 ? t('items') : t('item')}
          </button>
          <AnimatePresence>
            {itemsOpen && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
                <ItemsPopover order={order} anchorRef={buttonRef} isOpen={itemsOpen} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </td>
      <td className="py-3 px-4">
        <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border', order.order_type === 'delivery' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-600 border-slate-200')}>
          {order.order_type === 'delivery' ? <Truck className="w-3 h-3" /> : <PackageIcon className="w-3 h-3" />}
          {order.order_type === 'delivery' ? t('delivery') : t('walkIn')}
        </span>
      </td>
      <td className="py-3 px-4"><StatusBadge status={order.status} /></td>
      <td className="py-3 px-4">
        <TotalCell order={order} />
      </td>
      <td className="py-3 px-4">
        <span className="text-xs text-gray-600 flex items-center gap-1 whitespace-nowrap">
          <Clock className="w-3 h-3" />
          {formatRelative(order.lastUpdateAt, t)}
        </span>
      </td>
      <td className="py-3 px-4 text-right">
        {order.status === 'out_for_delivery' ? (
          <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-medium">
            <Truck className="w-3 h-3" /> {t('onTheWay')}
          </span>
        ) : action ? (
          <button
            onClick={(e) => { e.stopPropagation(); onAdvanceStatus(order.id) }}
            className={cn('inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]', action.color)}
          >
            {action.label}
            <ArrowRight className="w-3 h-3" />
          </button>
        ) : (
          <span className="text-[10px] text-slate-400 italic">{t('completedStatus')}</span>
        )}
      </td>
    </motion.tr>
  )
}
