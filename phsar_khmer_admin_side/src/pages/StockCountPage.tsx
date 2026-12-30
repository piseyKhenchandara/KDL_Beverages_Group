import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Download,
  Upload,
  Check,
  AlertCircle,
  Package,
  ClipboardCheck,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import { useAppContext, StockInEntry, Product, SalesOrder, StockCountEntry } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function nowIso() {
  return new Date().toISOString()
}

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

const VARIANCE_THRESHOLD = 0.10 // 10%
const NEAR_EXPIRY_WARNING_DAYS = 2 // within 2 days of expiry = warning

function calculateNearExpiry(product: Product, stockIn: StockInEntry[], countDate: string): number {
  if (!product.shelf_life_days) return 0
  const countTime = new Date(countDate).getTime()
  let atRiskQty = 0
  stockIn
    .filter(e => e.product_id === product.id && e.date_received <= countDate)
    .forEach(e => {
      const receivedTime = new Date(e.date_received).getTime()
      const daysSinceReceived = Math.floor((countTime - receivedTime) / (1000 * 60 * 60 * 24))
      const daysUntilExpiry = product.shelf_life_days! - daysSinceReceived
      const usable = e.quantity - e.damaged_quantity
      if (daysUntilExpiry <= NEAR_EXPIRY_WARNING_DAYS && daysUntilExpiry > -1 && usable > 0) {
        atRiskQty += usable
      }
    })
  return atRiskQty
}

// ─── Calculation Logic ──────────────────────────────────

function calculateCount(
  productId: string,
  countDate: string,
  stockIn: StockInEntry[],
  existingCounts: StockCountEntry[],
  returnsQty: number
): { openingBalance: number; usableReceived: number; expectedQty: number; finalTotal: number } {
  // 1. Opening Balance = previous day's Final Total (or 0 if no prior count)
  const priorCounts = existingCounts
    .filter(c => c.product_id === productId && c.count_date < countDate)
    .sort((a, b) => b.count_date.localeCompare(a.count_date))

  const openingBalance = priorCounts.length > 0 ? priorCounts[0].final_total : 0

  // 2. Usable Received since last count (or all-time if no prior count)
  const lastCountDate = priorCounts.length > 0 ? priorCounts[0].count_date : ''
  const usableReceived = stockIn
    .filter(e => {
      if (e.product_id !== productId) return false
      if (e.date_received > countDate) return false
      if (lastCountDate && e.date_received <= lastCountDate) return false
      return true
    })
    .reduce((sum, e) => sum + (e.quantity - e.damaged_quantity), 0)

  // 3. Expected Qty (Final Total) = Opening + Usable Received − Returns − Damaged/Spoiled
  //    (Returns and Damaged come from today's count input, passed as returnsQty)
  const expectedQty = openingBalance + usableReceived - returnsQty - 0 // Damaged applied at save time
  const finalTotal = expectedQty // Before count, expected = final (user adjusts via counted)
  return { openingBalance, usableReceived, expectedQty, finalTotal }
}

function calculateSold(
  productId: string,
  countDate: string,
  lastCountDate: string,
  salesOrders: SalesOrder[]
): number {
  // Only count orders with terminal status (delivered = final state)
  const TERMINAL_STATUSES: SalesOrder['status'][] = ['delivered']
  let sold = 0
  salesOrders
    .filter(o => TERMINAL_STATUSES.includes(o.status))
    .forEach(order => {
      order.items
        .filter(item => item.product_id === productId)
        .forEach(item => {
          // Filter to same date window as Received (since last count, or all-time)
          const orderDate = order.createdAt.slice(0, 10)
          if (orderDate > countDate) return
          if (lastCountDate && orderDate <= lastCountDate) return
          sold += item.quantity
        })
    })
  return sold
}

// ─── Stock Count Page ────────────────────────────────────

export default function StockCountPage() {
  const { t } = useLanguage()
  const { products, stockIn, catalog, salesOrders, stockCounts, setStockCounts } = useAppContext()
  const [view, setView] = useState<'count' | 'history' | 'summary'>('count')

  // Count entry state
  const [countDate, setCountDate] = useState(todayStr())
  const [countInputs, setCountInputs] = useState<Record<string, { counted: string; spoiled: string; returns: string; nearExpiry: string; remark: string }>>({})
  const [saveFeedback, setSaveFeedback] = useState('')

  // History filters
  const [historySearch, setHistorySearch] = useState('')
  const [historyDateFrom, setHistoryDateFrom] = useState('')
  const [historyDateTo, setHistoryDateTo] = useState('')
  const [historyProductFilter, setHistoryProductFilter] = useState('')
  const [historySortField, setHistorySortField] = useState<'date' | 'variance'>('date')
  const [historySortDir, setHistorySortDir] = useState<'asc' | 'desc'>('desc')

  // Summary filters
  const [summaryDateFrom, setSummaryDateFrom] = useState('')
  const [summaryDateTo, setSummaryDateTo] = useState('')

  const activeProducts = products.filter(p => p.is_active)

  const getSafetyStock = (productId: string): number | null => {
    const product = products.find(p => p.id === productId)
    if (!product) return null
    const catalogItem = catalog.find(c => c.linked_product_id === productId || c.code === product.code)
    return catalogItem?.safety_stock ?? null
  }

  // Count of Stock In deliveries for the selected count date
  const deliveriesOnCountDate = stockIn.filter(e => e.date_received === countDate).length

  // ─── Count entry logic ────────────────────────────────

  const getExistingCount = (productId: string) => {
    return stockCounts.find(c => c.product_id === productId && c.count_date === countDate)
  }

  const getCountData = (productId: string) => {
    const input = countInputs[productId]
    const returnsQty = parseFloat(input?.returns || '0')
    return calculateCount(productId, countDate, stockIn, stockCounts, returnsQty)
  }

  const handleCountChange = (productId: string, field: 'counted' | 'spoiled' | 'returns' | 'nearExpiry' | 'remark', value: string) => {
    setCountInputs(prev => {
      if (prev[productId]) {
        // Draft already exists this session — just update the changed field
        return { ...prev, [productId]: { ...prev[productId], [field]: value } }
      }
      // First edit this session — seed from saved entry if one exists, else defaults
      const saved = stockCounts.find(c => c.product_id === productId && c.count_date === countDate)
      const current = saved
        ? {
            counted: String(saved.counted_quantity),
            spoiled: String(saved.spoilage_quantity),
            returns: String(saved.returns),
            nearExpiry: String(saved.near_expiry),
            remark: saved.remark,
          }
        : { counted: '', spoiled: '0', returns: '0', nearExpiry: '', remark: '' }
      return { ...prev, [productId]: { ...current, [field]: value } }
    })
  }

  const handleSaveCount = (productId: string) => {
    const input = countInputs[productId]
    const counted = parseFloat(input?.counted || '0')
    const spoiled = parseFloat(input?.spoiled || '0')
    const returns = parseFloat(input?.returns || '0')
    const nearExpiry = parseFloat(input?.nearExpiry || '0')
    const remark = input?.remark || ''
    const { openingBalance, usableReceived } = getCountData(productId)
    // Calculate sold from delivered/completed sales orders
    const lastCountDate = stockCounts.filter(c => c.product_id === productId && c.count_date < countDate).sort((a, b) => b.count_date.localeCompare(a.count_date))[0]?.count_date || ''
    const soldQty = calculateSold(productId, countDate, lastCountDate, salesOrders)
    // Final Total = Opening + Usable Received − Returns − Spoiled − Sold
    const finalTotal = openingBalance + usableReceived - returns - spoiled - soldQty
    const variance = counted - finalTotal

    const existing = getExistingCount(productId)
    const entry: StockCountEntry = {
      id: existing?.id || generateId(),
      product_id: productId,
      count_date: countDate,
      opening_balance: openingBalance,
      usable_received: usableReceived,
      sold: soldQty,
      returns,
      near_expiry: nearExpiry,
      damaged: spoiled,
      expected_quantity: finalTotal,
      counted_quantity: counted,
      spoilage_quantity: spoiled,
      final_total: finalTotal,
      variance,
      remark,
      counted_by: '',
      created_at: existing?.created_at || nowIso(),
    }

    setStockCounts(prev => {
      const filtered = prev.filter(c => !(c.product_id === productId && c.count_date === countDate))
      return [...filtered, entry]
    })

    // Clear inputs for this product
    setCountInputs(prev => {
      const next = { ...prev }
      delete next[productId]
      return next
    })
  }

  // ─── History view ─────────────────────────────────────

  const filteredHistory = useMemo(() => {
    let list = [...stockCounts]
    if (historyDateFrom) list = list.filter(c => c.count_date >= historyDateFrom)
    if (historyDateTo) list = list.filter(c => c.count_date <= historyDateTo)
    if (historyProductFilter) list = list.filter(c => c.product_id === historyProductFilter)
    if (historySearch) {
      const q = historySearch.toLowerCase()
      list = list.filter(c => {
        const p = products.find(pr => pr.id === c.product_id)
        return p?.code.toLowerCase().includes(q) || p?.name.toLowerCase().includes(q)
      })
    }
    list.sort((a, b) => {
      if (historySortField === 'date') {
        return historySortDir === 'desc' ? b.count_date.localeCompare(a.count_date) : a.count_date.localeCompare(b.count_date)
      }
      return historySortDir === 'desc' ? Math.abs(b.variance) - Math.abs(a.variance) : Math.abs(a.variance) - Math.abs(b.variance)
    })
    return list
  }, [stockCounts, historyDateFrom, historyDateTo, historyProductFilter, historySearch, historySortField, historySortDir, products])

  // ─── Summary view ─────────────────────────────────────

  const summaryData = useMemo(() => {
    let list = [...stockCounts]
    if (summaryDateFrom) list = list.filter(c => c.count_date >= summaryDateFrom)
    if (summaryDateTo) list = list.filter(c => c.count_date <= summaryDateTo)

    const totalSpoilageQty = list.reduce((s, c) => s + c.spoilage_quantity, 0)
    const totalSpoilageCost = list.reduce((s, c) => {
      const product = products.find(p => p.id === c.product_id)
      return s + (c.spoilage_quantity * (product?.cost_price || 0))
    }, 0)
    const totalVariance = list.reduce((s, c) => s + Math.abs(c.variance), 0)

    const byProduct: Record<string, { qty: number; cost: number; variance: number }> = {}
    list.forEach(c => {
      if (!byProduct[c.product_id]) byProduct[c.product_id] = { qty: 0, cost: 0, variance: 0 }
      byProduct[c.product_id].qty += c.spoilage_quantity
      byProduct[c.product_id].cost += c.spoilage_quantity * (products.find(p => p.id === c.product_id)?.cost_price || 0)
      byProduct[c.product_id].variance += Math.abs(c.variance)
    })

    const topSpoilage = Object.entries(byProduct)
      .map(([id, data]) => ({ product: products.find(p => p.id === id), ...data }))
      .filter(x => x.product)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5)

    return { totalSpoilageQty, totalSpoilageCost, totalVariance, topSpoilage, entryCount: list.length }
  }, [stockCounts, summaryDateFrom, summaryDateTo, products])

  // ─── Export ───────────────────────────────────────────

  const handleExport = () => {
    const rows = [
      ['Date', 'Product Code', 'Product Name', 'Opening', 'Received', 'Sold', 'Returns', 'Near Expiry', 'Spoiled', 'Final Total', 'Counted', 'Variance', 'Remark'],
      ...filteredHistory.map(c => {
        const p = products.find(pr => pr.id === c.product_id)
        return [c.count_date, p?.code || '', p?.name || '', c.opening_balance, c.usable_received, c.sold || 0, c.returns, c.near_expiry, c.spoilage_quantity, c.final_total, c.counted_quantity, c.variance, c.remark]
      }),
    ]
    const ws = XLSX.utils.aoa_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Stock Count')
    XLSX.writeFile(wb, `StockCount_Export_${todayStr()}.xlsx`)
  }

  const getProduct = (id: string) => products.find(p => p.id === id)

  // ─── Render ───────────────────────────────────────────

  return (
    <div className="space-y-4 overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('stockCount')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t('stockCountSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          {view === 'history' && (
            <button
              onClick={handleExport}
              disabled={filteredHistory.length === 0}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium transition-colors shadow-sm',
                filteredHistory.length === 0 ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'
              )}
            >
              <Upload className="w-3.5 h-3.5" />
              Export Excel
            </button>
          )}
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex items-center gap-2">
        {(['count', 'history', 'summary'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-medium border transition-colors',
              view === v ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            )}
          >
            {v === 'count' ? t('dailyCount') : v === 'history' ? t('history') : t('summary')}
          </button>
        ))}
      </div>

      {/* ─── Count Entry View ──────────────────────────── */}
      {view === 'count' && (
        <div className="space-y-4">
          {/* Date selector */}
          <div className="bg-white rounded-[10px] border border-slate-200 p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Calendar className="w-4 h-4 text-slate-400" />
              <input
                type="date"
                value={countDate}
                onChange={(e) => setCountDate(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
              {deliveriesOnCountDate > 0 && (
                <span className="px-2 py-1 text-[10px] font-medium bg-blue-50 text-blue-600 rounded-full border border-blue-200">
                  {deliveriesOnCountDate} delivery{deliveriesOnCountDate !== 1 ? 'ies' : ''} on this date
                </span>
              )}
            </div>
          </div>

          {stockIn.length === 0 ? (
            <div className="bg-white rounded-[10px] border border-slate-200 py-16 text-center">
              <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No stock in data yet</p>
              <p className="text-xs text-slate-400 mt-1">Add stock entries first, then count</p>
            </div>
          ) : (
            <div className="bg-white rounded-[10px] border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto overflow-y-auto" style={{ maxWidth: '100%', maxHeight: '60vh', position: 'relative' }}>
                <table className="w-full" style={{ minWidth: '1200px', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: 0 }}>
                  <thead className="sticky top-0 z-20">
                    <tr className="bg-green-50 border-b border-green-100">
                      <th className="sticky top-0 left-0 z-30 bg-green-50 px-3 py-2 text-left text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '80px' }}>{t('code')}</th>
                      <th className="sticky top-0 left-[80px] z-30 bg-green-50 px-3 py-2 text-left text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100 border-r border-slate-200" style={{ width: '140px' }}>{t('name')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-center text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '45px' }}>{t('unit')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '65px' }}>{t('opening')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '65px' }}>{t('received')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-rose-500 whitespace-nowrap border-b border-green-100" style={{ width: '60px' }}>{t('sold')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '75px' }}>{t('nearExpiry')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-center text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '80px' }}>{t('returns')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-center text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '80px' }}>{t('damaged')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '70px' }}>{t('finalTotal')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '55px' }}>{t('safety')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-center text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '80px' }}>{t('counted')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '55px' }}>{t('variance')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '65px' }}>{t('pricePerUnit')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '85px' }}>{t('totalPrice')}</th>
                      <th className="sticky top-0 z-20 bg-green-50 px-2 py-2 text-center text-[9px] font-semibold uppercase tracking-wide text-black whitespace-nowrap border-b border-green-100" style={{ width: '100px' }}>{t('remark')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeProducts.map(product => {
                      const existing = getExistingCount(product.id)
                      const { openingBalance, usableReceived } = getCountData(product.id)
                      const hasStockIn = stockIn.some(e => e.product_id === product.id)
                      const input = countInputs[product.id]
                      const countedVal = input?.counted ? parseFloat(input.counted) : NaN
                      const spoiledVal = parseFloat(input?.spoiled || '0')
                      const returnsQty = parseFloat(input?.returns || '0')
                      const remark = input?.remark || ''
                      // Sold = sum of delivered/completed sales order line items for this product
                      const lastCountDate = stockCounts.filter(c => c.product_id === product.id && c.count_date < countDate).sort((a, b) => b.count_date.localeCompare(a.count_date))[0]?.count_date || ''
                      const soldQty = calculateSold(product.id, countDate, lastCountDate, salesOrders)
                      const finalTotal = openingBalance + usableReceived - returnsQty - spoiledVal - soldQty
                      const liveVariance = countedVal - finalTotal
                      const hasInput = input?.counted && parseFloat(input.counted) > 0
                      if (!hasStockIn && !existing) return null

                      const safetyStock = getSafetyStock(product.id)
                      const isLowStock = safetyStock != null && finalTotal < safetyStock
                      const isNegative = finalTotal < 0
                      const displayTotal = isNegative ? 0 : finalTotal
                      const price = product.cost_price || 0
                      const totalPrice = displayTotal * price
                      const nearExpiryQty = calculateNearExpiry(product, stockIn, countDate)
                      const step = ['piece', 'box', 'crate', 'carton'].includes(product.unit) ? '1' : '0.01'
                      const maxAvailable = openingBalance + usableReceived

                      return (
                        <tr key={product.id} className={cn('border-b border-slate-100 hover:bg-slate-50/50', existing && 'bg-emerald-50/20', isNegative && 'bg-red-50/40', isLowStock && !isNegative && 'bg-amber-50/40')}>
                          <td className="sticky left-0 z-10 bg-white px-3 py-2 text-[11px] font-mono text-slate-600 border-b border-slate-100">{product.code}</td>
                          <td className="sticky left-[80px] z-10 bg-white px-3 py-2 text-[11px] text-slate-800 font-medium border-b border-slate-100 border-r border-slate-200">{product.name}</td>
                          <td className="px-2 py-2 text-[10px] text-slate-500 text-center border-b border-slate-100">{product.unit}</td>
                          <td className="px-2 py-2 text-right text-[11px] text-slate-500 tabular-nums border-b border-slate-100">{openingBalance}</td>
                          <td className="px-2 py-2 text-right text-[11px] text-emerald-600 tabular-nums border-b border-slate-100">+{usableReceived}</td>
                          <td className="px-2 py-2 text-right text-[11px] text-rose-500 tabular-nums border-b border-slate-100">
                            {soldQty > 0 ? `-${soldQty}` : '—'}
                          </td>
                          <td className="px-2 py-2 border-b border-slate-100">
                            <input
                              type="number" step={step} min="0"
                              value={input?.nearExpiry !== undefined ? input.nearExpiry : (existing?.near_expiry ?? (nearExpiryQty || ''))}
                              onChange={(e) => handleCountChange(product.id, 'nearExpiry', e.target.value)}
                              className="w-full px-1 py-1 text-[11px] text-right tabular-nums border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
                              placeholder="0"
                            />
                          </td>
                          <td className="px-2 py-2 border-b border-slate-100">
                            <input
                              type="number" step={step} min="0" max={maxAvailable}
                              value={input?.returns !== undefined ? input.returns : (existing?.returns ?? '')}
                              onChange={(e) => {
                                const v = e.target.value
                                if (v === '') { handleCountChange(product.id, 'returns', ''); return }
                                const num = parseFloat(v)
                                if (num > maxAvailable) { handleCountChange(product.id, 'returns', String(maxAvailable)); return }
                                handleCountChange(product.id, 'returns', v)
                              }}
                              className="w-full px-1 py-1 text-[11px] text-right tabular-nums border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
                              placeholder="0"
                            />
                          </td>
                          <td className="px-2 py-2 border-b border-slate-100">
                            <input
                              type="number" step={step} min="0"
                              value={input?.spoiled !== undefined ? input.spoiled : (existing?.spoilage_quantity ?? '0')}
                              onChange={(e) => handleCountChange(product.id, 'spoiled', e.target.value)}
                              className="w-full px-1 py-1 text-[11px] text-right tabular-nums border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
                              placeholder="0"
                            />
                          </td>
                          <td className="px-2 py-2 text-right border-b border-slate-100">
                            <span className={cn('text-[11px] font-semibold tabular-nums inline-flex items-center gap-1', isNegative ? 'text-red-600' : isLowStock ? 'text-amber-600' : 'text-slate-800')}>
                              {isNegative && <AlertTriangle className="w-3 h-3 text-red-500" />}
                              {displayTotal}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-right text-[11px] text-slate-400 tabular-nums border-b border-slate-100">{safetyStock ?? '—'}</td>
                          <td className="px-2 py-2 border-b border-slate-100">
                            <input
                              type="number" step={step} min="0"
                              value={input?.counted !== undefined ? input.counted : (existing?.counted_quantity ?? '')}
                              onChange={(e) => handleCountChange(product.id, 'counted', e.target.value)}
                              className="w-full px-1 py-1 text-[11px] text-right tabular-nums border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 bg-white"
                              placeholder="0"
                            />
                          </td>
                          <td className="px-2 py-2 text-right border-b border-slate-100">
                            <span className={cn(
                              'inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold tabular-nums',
                              existing
                                ? (Math.abs(existing.variance) > Math.abs(finalTotal) * VARIANCE_THRESHOLD ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600')
                                : (!isNaN(liveVariance) && hasInput ? (Math.abs(liveVariance) > Math.abs(finalTotal) * VARIANCE_THRESHOLD ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600') : 'bg-slate-50 text-slate-400')
                            )}>
                              {existing ? existing.variance.toFixed(1) : (!isNaN(liveVariance) && hasInput ? liveVariance.toFixed(1) : '—')}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-right text-[11px] text-slate-500 tabular-nums border-b border-slate-100">{price > 0 ? `$${price.toFixed(2)}` : '—'}</td>
                          <td className="px-2 py-2 text-right text-[11px] text-slate-700 font-medium tabular-nums border-b border-slate-100">${totalPrice.toFixed(2)}</td>
                          <td className="px-2 py-2 border-b border-slate-100">
                            <input
                              type="text"
                              value={input?.remark !== undefined ? input.remark : (existing?.remark ?? '')}
                              onChange={(e) => handleCountChange(product.id, 'remark', e.target.value)}
                              className="w-full px-1 py-1 text-[11px] text-left border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:w-24 transition-all bg-white"
                              placeholder="..."
                            />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot className="sticky bottom-0 z-20">
                    <tr className="bg-slate-100 border-t-2 border-slate-300 font-semibold">
                      <td colSpan={12} className="px-3 py-2.5 text-xs text-slate-700 text-right">{t('grandTotal')}</td>
                      <td className="px-2 py-2.5 text-xs text-slate-700 text-right tabular-nums">${activeProducts.reduce((sum, product) => {
                        const { openingBalance, usableReceived } = getCountData(product.id)
                        const input = countInputs[product.id]
                        const spoiledVal = parseFloat(input?.spoiled || '0')
                        const returnsQty = parseFloat(input?.returns || '0')
                        const lastCountDate = stockCounts.filter(c => c.product_id === product.id && c.count_date < countDate).sort((a, b) => b.count_date.localeCompare(a.count_date))[0]?.count_date || ''
                        const soldQty = calculateSold(product.id, countDate, lastCountDate, salesOrders)
                        const finalTotal = openingBalance + usableReceived - returnsQty - spoiledVal - soldQty
                        return sum + (finalTotal * (product.cost_price || 0))
                      }, 0).toFixed(2)}</td>
                      <td className="px-2 py-2.5 text-xs text-slate-700 text-right tabular-nums">{activeProducts.reduce((sum, product) => {
                        const existing = getExistingCount(product.id)
                        const { openingBalance, usableReceived } = getCountData(product.id)
                        const input = countInputs[product.id]
                        const countedVal = input?.counted ? parseFloat(input.counted) : NaN
                        const spoiledVal = parseFloat(input?.spoiled || '0')
                        const returnsQty = parseFloat(input?.returns || '0')
                        const lastCountDate = stockCounts.filter(c => c.product_id === product.id && c.count_date < countDate).sort((a, b) => b.count_date.localeCompare(a.count_date))[0]?.count_date || ''
                        const soldQty = calculateSold(product.id, countDate, lastCountDate, salesOrders)
                        const finalTotal = openingBalance + usableReceived - returnsQty - spoiledVal - soldQty
                        if (existing) return sum + existing.variance
                        if (!isNaN(countedVal) && countedVal > 0) return sum + (countedVal - finalTotal)
                        return sum
                      }, 0).toFixed(1)}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <p className="text-[11px] text-slate-400">{t('productsCountPlain').replace('{0}', String(activeProducts.filter(p => stockIn.some(e => e.product_id === p.id)).length))}</p>
                  {saveFeedback && (
                    <motion.span initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} className="text-[11px] font-medium text-emerald-600">
                      Paid {saveFeedback}
                    </motion.span>
                  )}
                </div>
                <button
                  onClick={() => {
                    let savedCount = 0
                    activeProducts.forEach(product => {
                      const input = countInputs[product.id]
                      const hasAnyField = input && (
                        input.counted !== '' || input.spoiled !== '0' || input.returns !== '0' ||
                        input.nearExpiry !== '' || input.remark !== ''
                      )
                      if (hasAnyField) { handleSaveCount(product.id); savedCount++ }
                    })
                    if (savedCount > 0) {
                      setSaveFeedback(`${savedCount} row${savedCount !== 1 ? 's' : ''} saved`)
                      setTimeout(() => setSaveFeedback(''), 3000)
                    } else {
                      setSaveFeedback('Nothing to save — enter a value first')
                      setTimeout(() => setSaveFeedback(''), 3000)
                    }
                  }}
                  className="px-6 py-2 rounded-xl bg-slate-800 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
                >
                  Save All
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── History View ─────────────────────────────── */}
      {view === 'history' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white rounded-[10px] border border-slate-200 p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by product..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">From</label>
                <input type="date" value={historyDateFrom} onChange={(e) => setHistoryDateFrom(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">To</label>
                <input type="date" value={historyDateTo} onChange={(e) => setHistoryDateTo(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Product</label>
                <select value={historyProductFilter} onChange={(e) => setHistoryProductFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white">
                  <option value="">All products</option>
                  {activeProducts.map(p => <option key={p.id} value={p.id}>{p.code} — {p.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500">Sort:</span>
              <button
                onClick={() => { if (historySortField === 'date') setHistorySortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setHistorySortField('date'); setHistorySortDir('desc'); } }}
                className={cn('px-2 py-1 text-[10px] font-medium rounded border', historySortField === 'date' ? 'bg-slate-800 text-white border-slate-800' : 'border-slate-200 text-slate-500')}
              >
                Date {historySortField === 'date' && (historySortDir === 'desc' ? <ChevronDown className="w-2.5 h-2.5 inline" /> : <ChevronUp className="w-2.5 h-2.5 inline" />)}
              </button>
              <button
                onClick={() => { if (historySortField === 'variance') setHistorySortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setHistorySortField('variance'); setHistorySortDir('desc'); } }}
                className={cn('px-2 py-1 text-[10px] font-medium rounded border', historySortField === 'variance' ? 'bg-slate-800 text-white border-slate-800' : 'border-slate-200 text-slate-500')}
              >
                Variance {historySortField === 'variance' && (historySortDir === 'desc' ? <ChevronDown className="w-2.5 h-2.5 inline" /> : <ChevronUp className="w-2.5 h-2.5 inline" />)}
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-[10px] border border-slate-200 overflow-hidden">
            {filteredHistory.length === 0 ? (
              <div className="py-16 text-center">
                <ClipboardCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No count history yet</p>
                <p className="text-xs text-slate-400 mt-1">Start counting to see records here</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-green-50 border-b border-green-100">
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('date')}</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('name')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('opening')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('received')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-rose-500">{t('sold')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('returns')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('nearExpiry')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('damaged')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('finalTotal')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('counted')}</th>
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('variance')}</th>
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('remark')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map(entry => {
                      const product = getProduct(entry.product_id)
                      const isHighVariance = Math.abs(entry.variance) > Math.abs(entry.final_total) * VARIANCE_THRESHOLD
                      return (
                        <tr key={entry.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                          <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">{entry.count_date}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                                {product?.image_url ? <img src={product.image_url} alt="" className="w-full h-full object-cover" /> : <Package className="w-3 h-3 text-slate-300" />}
                              </div>
                              <div>
                                <p className="text-xs font-medium text-slate-800">{product?.name || 'Unknown'}</p>
                                <p className="text-[10px] text-slate-400">{product?.code}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">{entry.opening_balance}</td>
                          <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">{entry.usable_received}</td>
                          <td className="px-4 py-3 text-right text-xs text-rose-500 tabular-nums">{entry.sold}</td>
                          <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">{entry.returns}</td>
                          <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">{entry.near_expiry}</td>
                          <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">{entry.spoilage_quantity}</td>
                          <td className="px-4 py-3 text-right text-xs text-slate-800 font-medium tabular-nums">{entry.final_total}</td>
                          <td className="px-4 py-3 text-right text-xs text-slate-800 font-medium tabular-nums">{entry.counted_quantity}</td>
                          <td className="px-4 py-3 text-right">
                            <span className={cn('text-xs font-bold tabular-nums', isHighVariance ? 'text-red-600' : 'text-emerald-600')}>
                              {isHighVariance && <AlertTriangle className="w-3 h-3 inline mr-0.5" />}
                              {entry.variance.toFixed(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500 max-w-[150px] truncate">{entry.remark || '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <p className="text-[11px] text-slate-400 text-right">{filteredHistory.length} entries</p>
        </div>
      )}

      {/* ─── Summary View ─────────────────────────────── */}
      {view === 'summary' && (
        <div className="space-y-4">
          {/* Date range */}
          <div className="bg-white rounded-[10px] border border-slate-200 p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Calendar className="w-4 h-4 text-slate-400" />
              <label className="text-xs font-semibold text-slate-600">Date Range:</label>
              <div className="flex items-center gap-2">
                <input type="date" value={summaryDateFrom} onChange={(e) => setSummaryDateFrom(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" placeholder="From" />
                <span className="text-xs text-slate-400">to</span>
                <input type="date" value={summaryDateTo} onChange={(e) => setSummaryDateTo(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" placeholder="To" />
              </div>
              {(summaryDateFrom || summaryDateTo) && (
                <button onClick={() => { setSummaryDateFrom(''); setSummaryDateTo('') }} className="px-3 py-2 text-xs font-medium text-red-600 border border-green-100 rounded-xl hover:bg-red-50">Clear</button>
              )}
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-[10px] border border-slate-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-red-500" />
                </div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Total Spoilage</span>
              </div>
              <p className="text-xl font-bold text-slate-800 tabular-nums">{summaryData.totalSpoilageQty.toLocaleString()}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">units wasted</p>
            </div>
            <div className="bg-white rounded-[10px] border border-slate-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Spoilage Cost</span>
              </div>
              <p className="text-xl font-bold text-slate-800 tabular-nums">${summaryData.totalSpoilageCost.toFixed(2)}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">estimated loss</p>
            </div>
            <div className="bg-white rounded-[10px] border border-slate-200 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-purple-500" />
                </div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Total Variance</span>
              </div>
              <p className="text-xl font-bold text-slate-800 tabular-nums">{summaryData.totalVariance.toFixed(1)}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">unexplained gap</p>
            </div>
          </div>

          {/* Top spoilage products */}
          <div className="bg-white rounded-[10px] border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200">
              <h4 className="text-sm font-semibold text-slate-700">Top Products by Spoilage</h4>
            </div>
            {summaryData.topSpoilage.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-400">No spoilage recorded in this period</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {summaryData.topSpoilage.map((item, idx) => (
                  <div key={item.product?.id || idx} className="px-4 py-3 flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 w-5">#{idx + 1}</span>
                    <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                      {item.product?.image_url ? <img src={item.product.image_url} alt="" className="w-full h-full object-cover" /> : <Package className="w-3.5 h-3.5 text-slate-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800">{item.product?.name}</p>
                      <p className="text-[10px] text-slate-400">{item.product?.code}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-red-600 tabular-nums">{item.qty} units</p>
                      <p className="text-[10px] text-slate-400">${item.cost.toFixed(2)} cost</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
