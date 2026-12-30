import { useState, useMemo, Fragment } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  ChevronDown,
  Package,
  ClipboardList,
  Truck,
  CheckCircle2,
} from 'lucide-react'
import { useAppContext, PurchaseOrder, StockInEntry, Product } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'
import { exportSheet, downloadWorkbook, XLSXStyle } from '../lib/exportExcel'

type TypeFilter = 'all' | 'orders' | 'deliveries'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function getStatusColor(status: PurchaseOrder['status']): string {
  switch (status) {
    case 'awaiting_delivery': return 'bg-blue-100 text-blue-700'
    case 'partially_received': return 'bg-amber-100 text-amber-700'
    case 'received': return 'bg-emerald-100 text-emerald-700'
    case 'cancelled': return 'bg-slate-200 text-slate-600'
  }
}

function getStatusLabel(status: PurchaseOrder['status'], t: (key: string) => string): string {
  switch (status) {
    case 'awaiting_delivery': return t('awaiting')
    case 'partially_received': return t('partial')
    case 'received': return t('received')
    case 'cancelled': return t('cancelled')
  }
}

function computeReceivedByCode(po: PurchaseOrder, entries: StockInEntry[], products: Product[]): Record<string, number> {
  const receivedByCode: Record<string, number> = {}
  entries.forEach(e => {
    const baseId = e.delivery_id.replace(/-[A-Z]$/, '')
    if (baseId !== po.order_id) return
    const product = products.find(p => p.id === e.product_id)
    if (!product) return
    receivedByCode[product.code] = (receivedByCode[product.code] || 0) + e.quantity
  })
  return receivedByCode
}

// ─── Unified row type ────────────────────────────────────
interface HistoryRow {
  id: string
  type: 'order' | 'delivery'
  date: string
  supplier: string
  identifier: string
  itemCount: number
  total: number
  status?: PurchaseOrder['status']
  raw: PurchaseOrder | StockInEntry
}

// ─── Delivery group builder (from Receiving history) ─────
type DeliveryGroup = {
  baseId: string
  mainEntries: StockInEntry[]
  followUps: { deliveryId: string; entries: StockInEntry[] }[]
}

function buildDeliveryGroups(entries: StockInEntry[]): DeliveryGroup[] {
  const groupMap = new Map<string, DeliveryGroup>()
  const followUpMap = new Map<string, { deliveryId: string; entries: StockInEntry[] }[]>()

  entries.forEach(e => {
    const baseId = e.delivery_id.replace(/-[A-Z]$/, '')
    const isFollowUp = baseId !== e.delivery_id
    if (!isFollowUp) {
      if (!groupMap.has(baseId)) groupMap.set(baseId, { baseId, mainEntries: [], followUps: [] })
      groupMap.get(baseId)!.mainEntries.push(e)
    } else {
      if (!followUpMap.has(baseId)) followUpMap.set(baseId, [])
      const existing = followUpMap.get(baseId)!
      const existingFu = existing.find(f => f.deliveryId === e.delivery_id)
      if (existingFu) existingFu.entries.push(e)
      else existing.push({ deliveryId: e.delivery_id, entries: [e] })
    }
  })

  followUpMap.forEach((followUps, baseId) => {
    if (groupMap.has(baseId)) {
      groupMap.get(baseId)!.followUps = followUps.sort((a, b) => a.deliveryId.localeCompare(b.deliveryId))
    } else {
      groupMap.set(baseId, { baseId, mainEntries: [], followUps })
    }
  })

  return Array.from(groupMap.values())
}

// ─── History Page ────────────────────────────────────────

export default function HistoryPage() {
  const { t } = useLanguage()
  const { purchaseOrders, stockIn, products } = useAppContext()

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [supplierFilter, setSupplierFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // All suppliers from both orders and deliveries
  const allSuppliers = useMemo(() => {
    const set = new Set<string>()
    purchaseOrders.forEach(o => set.add(o.supplier))
    stockIn.forEach(e => set.add(e.supplier))
    return Array.from(set).sort()
  }, [purchaseOrders, stockIn])

  // Build unified rows
  const rows = useMemo(() => {
    const result: HistoryRow[] = []

    if (typeFilter === 'all' || typeFilter === 'orders') {
      purchaseOrders.forEach(o => {
        result.push({
          id: `order-${o.id}`,
          type: 'order',
          date: o.order_date,
          supplier: o.supplier,
          identifier: o.order_id,
          itemCount: o.lines.length,
          total: o.total_cost,
          status: o.status,
          raw: o,
        })
      })
    }

    if (typeFilter === 'all' || typeFilter === 'deliveries') {
      // Group deliveries by base delivery_id for grouping display
      const groups = buildDeliveryGroups(stockIn)
      groups.forEach(group => {
        const allEntries = [...group.mainEntries, ...group.followUps.flatMap(f => f.entries)]
        const dateKey = allEntries[0]?.date_received || ''
        const supplier = allEntries[0]?.supplier || 'Unknown'
        const totalQty = allEntries.reduce((s, e) => s + e.quantity, 0)
        result.push({
          id: `delivery-${group.baseId}`,
          type: 'delivery',
          date: dateKey,
          supplier,
          identifier: group.baseId,
          itemCount: allEntries.length,
          total: totalQty,
          raw: allEntries[0]!,
        })
      })
    }

    // Apply filters
    let filtered = result
    if (supplierFilter) filtered = filtered.filter(r => r.supplier === supplierFilter)
    if (dateFrom) filtered = filtered.filter(r => r.date >= dateFrom)
    if (dateTo) filtered = filtered.filter(r => r.date <= dateTo)
    if (search) {
      const q = search.toLowerCase()
      filtered = filtered.filter(r =>
        r.identifier.toLowerCase().includes(q) ||
        r.supplier.toLowerCase().includes(q)
      )
    }

    // Sort newest first
    filtered.sort((a, b) => b.date.localeCompare(a.date))
    return filtered
  }, [purchaseOrders, stockIn, typeFilter, supplierFilter, dateFrom, dateTo, search])

  const getProduct = (id: string) => products.find(p => p.id === id)

  return (
    <div className="space-y-4 overflow-x-hidden">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('history')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t('historySubtitle')}</p>
        </div>
        <button onClick={() => {
          const wb = XLSXStyle.utils.book_new()
          const ws = exportSheet('PROCUREMENT HISTORY', ['ID', 'Type', 'Supplier', 'Date', 'Items', 'Total Cost', 'Status'],
            rows.map(r => [r.identifier, r.type === 'order' ? 'Purchase Order' : 'Delivery', r.supplier, r.date, r.itemCount, r.total, r.status ?? '']),
            { moneyCols: [5], dateCols: [3], subTitle: `${rows.length} records`, colWidths: [16, 16, 18, 12, 30, 12, 16] }
          )
          XLSXStyle.utils.book_append_sheet(wb, ws, 'History')
          downloadWorkbook(wb, `Procurement_History_${new Date().toISOString().slice(0,10)}.xlsx`)
        }} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          Export Excel
        </button>
      </div>

      {/* Type filter chips */}
      <div className="flex items-center gap-2">
        {([
          { id: 'all' as const, labelKey: 'all', icon: ClipboardList },
          { id: 'orders' as const, labelKey: 'historyOrdersTab', icon: Package },
          { id: 'deliveries' as const, labelKey: 'historyDeliveriesTab', icon: Truck },
        ]).map(f => {
          const Icon = f.icon
          return (
            <button
              key={f.id}
              onClick={() => { setTypeFilter(f.id); setExpandedId(null) }}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                typeFilter === f.id
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {t(f.labelKey)}
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white">
            <option value="">{t('allSuppliers')}</option>
            {allSuppliers.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white" />
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t('searchByIdOrSupplier')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {rows.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">No records found</p>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-green-50 border-b border-green-100">
                  <th className="text-left px-4 py-2.5" />
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('date')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('type')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('id')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('supplier')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('itemsHeader')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('total')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('status')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <Fragment key={row.id}>
                    <tr
                      className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors cursor-pointer"
                      onClick={() => setExpandedId(expandedId === row.id ? null : row.id)}
                    >
                      <td className="px-4 py-3">
                        <ChevronDown className={cn('w-4 h-4 text-slate-400 transition-transform', expandedId === row.id && 'rotate-180')} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">{row.date}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold',
                          row.type === 'order' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                        )}>
                          {row.type === 'order' ? <Package className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                          {row.type === 'order' ? t('historyOrdersTab') : t('historyDeliveriesTab')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-800 font-mono font-semibold">{row.identifier}</td>
                      <td className="px-4 py-3 text-xs text-slate-700">{row.supplier}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 text-right">{row.itemCount}</td>
                      <td className="px-4 py-3 text-xs text-slate-800 text-right font-semibold tabular-nums">
                        {row.type === 'order' ? `$${row.total.toFixed(2)}` : row.total}
                      </td>
                      <td className="px-4 py-3">
                        {row.status ? (
                          <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold', getStatusColor(row.status))}>
                            {getStatusLabel(row.status, t)}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">—</span>
                        )}
                      </td>
                    </tr>

                    {/* Expanded detail */}
                    <AnimatePresence>
                      {expandedId === row.id && (
                        <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <td colSpan={8} className="p-0">
                            <div className="bg-slate-50/50 px-8 py-3">
                              {row.type === 'order' ? (
                                <OrderDetail order={row.raw as PurchaseOrder} stockIn={stockIn} products={products} receivedByCode={computeReceivedByCode(row.raw as PurchaseOrder, stockIn, products)} />
                              ) : (
                                <DeliveryDetail baseId={(row.raw as StockInEntry).delivery_id.replace(/-[A-Z]$/, '')} stockIn={stockIn} products={products} />
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-[11px] text-slate-400 text-right">{rows.length} records</p>
    </div>
  )
}

// ─── Order detail (expanded row) ─────────────────────────

function OrderDetail({ order, receivedByCode }: { order: PurchaseOrder; stockIn: StockInEntry[]; products: Product[]; receivedByCode: Record<string, number> }) {
  const { t } = useLanguage()
  const totalExpected = order.lines.reduce((s, l) => s + l.quantity, 0)
  const totalReceived = order.lines.reduce((s, l) => s + (receivedByCode[l.code] || 0), 0)

  return (
    <>
      <table className="w-full">
        <thead>
          <tr className="bg-green-50 border-b border-green-100">
            <th className="text-left px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('code')}</th>
            <th className="text-left px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('product')}</th>
            <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('expectedCol')}</th>
            <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('receivedCol')}</th>
            <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('status')}</th>
            <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('unitCostCol')}</th>
            <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('subtotalCol')}</th>
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line, idx) => {
            const received = receivedByCode[line.code] || 0
            const variance = received - line.quantity
            const fullyReceived = received >= line.quantity && received > 0
            const partial = received > 0 && received < line.quantity
            return (
              <tr key={idx} className="border-b border-slate-100/50">
                <td className="px-3 py-2 text-[11px] text-slate-600 font-mono">{line.code}</td>
                <td className="px-3 py-2 text-[11px] text-slate-700">{line.product_name}</td>
                <td className="px-3 py-2 text-[11px] text-slate-600 text-right tabular-nums">{line.quantity} {line.unit}s</td>
                <td className="px-3 py-2 text-right">
                  <span className={cn('text-[11px] tabular-nums', received > 0 ? 'text-slate-800' : 'text-slate-400')}>
                    {received} {line.unit}s
                  </span>
                </td>
                <td className="px-3 py-2 text-right">
                  {received === 0 ? (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-blue-50 text-blue-600">Awaiting</span>
                  ) : fullyReceived ? (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium tabular-nums bg-emerald-50 text-emerald-600">Paid</span>
                  ) : partial ? (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium tabular-nums bg-red-50 text-red-600">{variance}</span>
                  ) : (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium tabular-nums bg-emerald-50 text-emerald-600">+{variance}</span>
                  )}
                </td>
                <td className="px-3 py-2 text-[11px] text-slate-500 text-right tabular-nums">{line.unit_cost != null ? `$${line.unit_cost.toFixed(2)}` : '—'}</td>
                <td className="px-3 py-2 text-[11px] text-slate-700 text-right font-medium tabular-nums">${((line.unit_cost || 0) * line.quantity).toFixed(2)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/60">
        <span className="text-[10px] text-slate-400">Received vs Expected</span>
        <span className={cn('text-xs font-semibold tabular-nums', totalReceived >= totalExpected && totalReceived > 0 ? 'text-emerald-600' : totalReceived > 0 ? 'text-amber-600' : 'text-slate-400')}>
          {totalReceived} / {totalExpected}
        </span>
      </div>
    </>
  )
}

// ─── Delivery detail (expanded row) ──────────────────────

function DeliveryDetail({ baseId, stockIn, products }: { baseId: string; stockIn: StockInEntry[]; products: Product[] }) {
  const { t } = useLanguage()
  const getProduct = (id: string) => products.find(p => p.id === id)

  // Gather all entries for this delivery group
  const allEntries = stockIn.filter(e => e.delivery_id.replace(/-[A-Z]$/, '') === baseId)
  const sortedEntries = [...allEntries].sort((a, b) => a.date_received.localeCompare(b.date_received) || a.delivery_id.localeCompare(b.delivery_id))

  return (
    <table className="w-full">
      <thead>
        <tr className="bg-green-50 border-b border-green-100">
          <th className="text-left px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('product')}</th>
          <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('receivedCol')}</th>
          <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('damaged')}</th>
          <th className="text-right px-3 py-1.5 text-[9px] font-semibold uppercase text-black">{t('refCol')}</th>
        </tr>
      </thead>
      <tbody>
        {sortedEntries.map(entry => {
          const product = getProduct(entry.product_id)
          return (
            <tr key={entry.id} className="border-b border-slate-100/50">
              <td className="px-3 py-2 text-[11px] text-slate-700">{product?.name || 'Unknown'}</td>
              <td className="px-3 py-2 text-[11px] text-slate-800 text-right tabular-nums">{entry.quantity}</td>
              <td className="px-3 py-2 text-[11px] text-slate-500 text-right tabular-nums">{entry.damaged_quantity || '—'}</td>
              <td className="px-3 py-2 text-[11px] text-slate-400 text-right font-mono">{entry.delivery_id}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
