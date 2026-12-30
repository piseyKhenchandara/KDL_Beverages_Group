import { useState, useMemo } from 'react'
import { DATE_PRESETS as KPI_DATE_PRESETS, presetToRange, type PeriodPreset } from '../lib/kpi'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Package, ShoppingCart, Truck, ClipboardCheck, DollarSign,
  Upload, PackageOpen, Archive,
} from 'lucide-react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area,
} from 'recharts'
import XLSXStyle from 'xlsx-js-style'
import { useAppContext } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

// ─── Palette: neutral by default, color only carries meaning ───
const GREEN   = '#16a34a'  // good / received
const YELLOW  = '#eab308'  // warning / partial
const ORANGE  = '#f97316'  // caution / pending
const RED     = '#ef4444'  // bad / damaged / unpaid
const SLATE   = '#64748B'

const money = (n: number) => `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`

export default function StockDashboard() {
  const { t } = useLanguage()
  const { products, catalog, purchaseOrders, stockIn, payments, stockCounts } = useAppContext()

  // ─── Date Range Filter ───
  const allDates = useMemo(() => {
    const ds: string[] = [
      ...purchaseOrders.map(o => o.order_date),
      ...stockIn.map(s => s.date_received),
      ...payments.filter(p => p.payment_date).map(p => p.payment_date as string),
      ...stockCounts.map(s => s.count_date),
    ].filter(Boolean)
    return ds.sort()
  }, [purchaseOrders, stockIn, payments, stockCounts])

  const minDate = allDates[0]?.slice(0, 10) ?? ''
  const maxDate = allDates[allDates.length - 1]?.slice(0, 10) ?? ''

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [activePreset, setActivePreset] = useState<PeriodPreset | 'all'>('all')

  const inRange = (dateStr?: string | null) => {
    if (!dateStr) return true
    const d = dateStr.slice(0, 10)
    if (startDate && d < startDate) return false
    if (endDate && d > endDate) return false
    return true
  }

  const applyPreset = (key: PeriodPreset | 'all') => { setActivePreset(key); const r = presetToRange(key); setStartDate(r.from); setEndDate(r.to) }

  // ─── Filtered datasets ───
  const filteredOrders = useMemo(() => purchaseOrders.filter(o => inRange(o.order_date)), [purchaseOrders, startDate, endDate])
  const filteredStockIn = useMemo(() => stockIn.filter(s => inRange(s.date_received)), [stockIn, startDate, endDate])
  const filteredPayments = useMemo(() => payments.filter(p => inRange(p.payment_date)), [payments, startDate, endDate])
  const filteredCounts = useMemo(() => stockCounts.filter(s => inRange(s.count_date)), [stockCounts, startDate, endDate])

  // ─── KPI Computations ───
  const kpis = useMemo(() => {
    const totalProducts = products.length
    const activeProducts = products.filter(p => p.is_active).length
    const totalCatalog = catalog.length
    const activeCatalog = catalog.filter(c => c.is_active).length

    const pendingOrders = filteredOrders.filter(o => o.status === 'awaiting_delivery').length
    const partialOrders = filteredOrders.filter(o => o.status === 'partially_received').length
    const receivedOrders = filteredOrders.filter(o => o.status === 'received').length

    const totalReceived = filteredStockIn.filter(s => s.status === 'complete').length
    const totalDamaged = filteredStockIn.reduce((s, e) => s + (e.damaged_quantity || 0), 0)

    const outgoingPayments = filteredPayments.filter(p => p.direction === 'outgoing')
    const totalPaid = outgoingPayments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount_paid, 0)
    const totalPending = outgoingPayments.filter(p => p.status !== 'paid').reduce((s, p) => s + (p.amount - p.amount_paid), 0)

    const totalCounts = filteredCounts.length
    const variances = filteredCounts.filter(s => s.variance !== 0).length

    return {
      totalProducts, activeProducts, totalCatalog, activeCatalog,
      pendingOrders, partialOrders, receivedOrders,
      totalReceived, totalDamaged, totalPaid, totalPending,
      totalCounts, variances,
    }
  }, [products, catalog, filteredOrders, filteredStockIn, filteredPayments, filteredCounts])

  // ─── Chart Data ───
  const orderStatusData = useMemo(() => [
    { name: t('awaiting'), value: kpis.pendingOrders, color: ORANGE },
    { name: t('partial'), value: kpis.partialOrders, color: YELLOW },
    { name: t('received'), value: kpis.receivedOrders, color: GREEN },
  ].filter(d => d.value > 0), [kpis, t])

  const totalOrdersForPct = orderStatusData.reduce((s, d) => s + d.value, 0)

  const paymentStatusData = useMemo(() => {
    const out = filteredPayments.filter(p => p.direction === 'outgoing')
    const paid = out.filter(p => p.status === 'paid').length
    const unpaid = out.filter(p => p.status !== 'paid').length
    return [
      { name: t('paid') ?? 'Paid', value: paid, color: GREEN },
      { name: t('pending') ?? 'Pending', value: unpaid, color: RED }, // unpaid = real alert
    ].filter(d => d.value > 0)
  }, [filteredPayments, t])

  const stockByCategory = useMemo(() => {
    // qty received per category by joining stockIn → products
    const productCategory = new Map(products.map(p => [p.id, p.category]))
    const map = new Map<string, number>()
    filteredStockIn.forEach(s => {
      const cat = productCategory.get(s.product_id) ?? 'Other'
      map.set(cat, (map.get(cat) || 0) + (s.quantity || 0))
    })
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [products, filteredStockIn])

  const supplierSpend = useMemo(() => {
    const map = new Map<string, number>()
    filteredOrders.forEach(o => map.set(o.supplier, (map.get(o.supplier) || 0) + o.total_cost))
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value)
  }, [filteredOrders])

  const stockTrend = useMemo(() => {
    const map = new Map<string, { date: string; received: number; damaged: number }>()
    filteredStockIn.forEach(s => {
      const day = s.date_received.slice(0, 10)
      const cur = map.get(day) || { date: day, received: 0, damaged: 0 }
      cur.received += s.quantity || 0
      cur.damaged += s.damaged_quantity || 0
      map.set(day, cur)
    })
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))
  }, [filteredStockIn])

  // ─────────────────────────────────────────────────────────────
  // Excel Export — styled to match PO_and_Stock_Daily pattern:
  // title band, colored bold header row, frozen header, currency
  // formatting, borders, sensible column widths.
  // ─────────────────────────────────────────────────────────────
  const HEADER_FILL = { fgColor: { rgb: '166534' } }   // emerald-800
  const TITLE_FILL = { fgColor: { rgb: '052E1A' } }    // near-black green
  const THIN = { style: 'thin', color: { rgb: 'D1D5DB' } }
  const BORDER_ALL = { top: THIN, bottom: THIN, left: THIN, right: THIN }

  const headerStyle = {
    font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
    fill: HEADER_FILL,
    alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    border: BORDER_ALL,
  }
  const titleStyle = {
    font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 13 },
    fill: TITLE_FILL,
    alignment: { horizontal: 'left', vertical: 'center' },
  }
  const cellStyle = { border: BORDER_ALL, alignment: { vertical: 'center' } }
  const moneyCellStyle = { ...cellStyle, numFmt: '$#,##0.00', alignment: { horizontal: 'right', vertical: 'center' } }
  const dateCellStyle = { ...cellStyle, numFmt: 'yyyy-mm-dd' }

  function buildSheet(title: string, headers: string[], rows: (string | number | Date | null)[][], moneyCols: number[] = [], dateCols: number[] = []) {
    const totalCols = headers.length
    const aoa = [[title], headers, ...rows]
    const ws = XLSXStyle.utils.aoa_to_sheet(aoa)

    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } }]
    ws['!freeze'] = { xSplit: 0, ySplit: 2 }
    ws['!rows'] = [{ hpx: 26 }, { hpx: 22 }]
    ws['!cols'] = headers.map(h => ({ wch: Math.max(h.length + 4, 14) }))

    for (let c = 0; c < totalCols; c++) {
      const ref = XLSXStyle.utils.encode_cell({ r: 0, c })
      if (!ws[ref]) ws[ref] = { t: 's', v: '' }
      ws[ref].s = titleStyle
    }
    for (let c = 0; c < totalCols; c++) {
      const ref = XLSXStyle.utils.encode_cell({ r: 1, c })
      if (ws[ref]) ws[ref].s = headerStyle
    }
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < totalCols; c++) {
        const ref = XLSXStyle.utils.encode_cell({ r: r + 2, c })
        if (!ws[ref]) continue
        if (moneyCols.includes(c)) ws[ref].s = moneyCellStyle
        else if (dateCols.includes(c)) ws[ref].s = dateCellStyle
        else ws[ref].s = cellStyle
      }
    }
    return ws
  }

  const handleExport = () => {
    const wb = XLSXStyle.utils.book_new()

    // lookup so Stock Count rows show a real product name, not just the code
    const productByKey = new Map(products.map(p => [p.code, p.name]))
    const productName = (id: string) => productByKey.get(id) ?? id

    XLSXStyle.utils.book_append_sheet(wb, buildSheet(
      'PRODUCT MASTER LIST',
      ['Code', 'Name', 'Category', 'Unit', 'Supplier', 'Cost', 'Sell', 'Reorder Min', 'Active'],
      products.map(p => [p.code, p.name, p.category, p.unit, p.supplier, p.cost_price, p.sell_price, p.reorder_minimum, p.is_active ? 'Yes' : 'No']),
      [5, 6],
    ), 'Inventory_Data')

    XLSXStyle.utils.book_append_sheet(wb, buildSheet(
      'PO MASTER LIST',
      ['LN', 'PO #', 'PO Date', 'Supplier', 'Status', 'Product', 'Unit', 'Qty', 'Unit Price', 'Line Total'],
      [...filteredOrders].sort((a, b) => a.order_date.localeCompare(b.order_date)).flatMap(o => {
        const lines = (o.lines ?? []) as any[]
        if (lines.length === 0) {
          return [[1, o.order_id, o.order_date, o.supplier, o.status, '—', '', '', '', o.total_cost]]
        }
        return lines.map((line, i) => {
          const productLabel =
            line.product_name ?? line.name ?? line.description ??
            productName(line.product_id ?? line.productId ?? line.sku ?? line.code ?? '')
          const unit = line.unit ?? line.unitName ?? ''
          const qty = line.quantity ?? line.qty ?? ''
          const unitPrice = line.unit_price ?? line.unitPrice ?? line.price ?? ''
          const lineTotal = line.total ?? line.line_total ??
            (typeof qty === 'number' && typeof unitPrice === 'number' ? qty * unitPrice : '')
          return [i + 1, o.order_id, o.order_date, o.supplier, o.status, productLabel, unit, qty, unitPrice, lineTotal]
        })
      }),
      [8, 9],
      [2],
    ), 'Master PO')

    XLSXStyle.utils.book_append_sheet(wb, buildSheet(
      'DAILY STOCK CALCULATION FORM',
      ['Date', 'Supplier', 'Qty', 'Expected', 'Damaged', 'Cost/Unit', 'Status'],
      filteredStockIn.map(s => [s.date_received, s.supplier, s.quantity, s.expected_qty, s.damaged_quantity, s.cost_per_unit, s.status]),
      [5],
      [0],
    ), '1.Daily Stock Calculation Form')

    XLSXStyle.utils.book_append_sheet(wb, buildSheet(
      'PAYMENT TRACKER',
      ['ID', 'Party', 'Amount', 'Paid', 'Status', 'Date'],
      filteredPayments.filter(p => p.direction === 'outgoing').map(p => [p.payment_id, p.party_name, p.amount, p.amount_paid, p.status, p.payment_date || '']),
      [2, 3],
      [5],
    ), 'Payment')

    XLSXStyle.utils.book_append_sheet(wb, buildSheet(
      'STOCKS COUNT REPORT',
      ['Date', 'Product ID', 'Product Name', 'Expected', 'Counted', 'Variance', 'Remark'],
      filteredCounts.map(s => [s.count_date, s.product_id, productName(s.product_id), s.expected_quantity, s.counted_quantity, s.variance, s.remark]),
      [],
      [0],
    ), '2.Stocks Count')

    XLSXStyle.writeFile(wb, `Stock_Admin_Export_${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  // ─── Stat Card Config ───
  const statCards = [
    { label: t('totalProducts'), value: kpis.totalProducts, sub: `${kpis.activeProducts} active`, icon: Package, color: GREEN, bg: '#f0fdf4' },
    { label: t('purchaseOrders'), value: filteredOrders.length, sub: `${kpis.pendingOrders} pending`, icon: ShoppingCart, color: ORANGE, bg: '#fff7ed' },
    { label: t('stockReceived'), value: kpis.totalReceived, sub: `${kpis.totalDamaged} damaged`, icon: Truck, color: GREEN, bg: '#f0fdf4' },
    { label: t('stockCounts'), value: kpis.totalCounts, sub: `${kpis.variances} variances`, icon: ClipboardCheck, color: kpis.variances > 0 ? RED : SLATE, bg: kpis.variances > 0 ? '#FEF2F2' : '#F8FAFC' },
    { label: t('totalPaid'), value: money(kpis.totalPaid), sub: `${money(kpis.totalPending)} pending`, icon: DollarSign, color: GREEN, bg: '#f0fdf4' },
    { label: t('catalogItems'), value: kpis.totalCatalog, sub: `${kpis.activeCatalog} active`, icon: Archive, color: SLATE, bg: '#F8FAFC' },
  ]

  const CATEGORY_LABELS: Record<string, string> = {
    Fruit: t('fruit'), Vegetable: t('vegetable'), Milk: t('milk'),
    Dairy: t('dairy'), Beverage: t('beverage'), Snack: t('snack'),
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('stockManager')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('inventoryOverview')}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {KPI_DATE_PRESETS.map(p => (
              <button key={p.key} onClick={() => applyPreset(p.key)}
                className={cn('px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap', activePreset === p.key ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700')}>
                {t(p.key as Parameters<typeof t>[0])}
              </button>
            ))}
          </div>
          <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm bg-green-600 text-white hover:bg-green-700 whitespace-nowrap">
            <Upload className="w-4 h-4" /> {t('exportExcel')}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{card.label}</span>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: card.bg }}>
                <card.icon className="w-3.5 h-3.5" style={{ color: card.color }} />
              </div>
            </div>
            <p className="text-lg font-bold text-slate-800">{card.value}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t('ordersByStatus')}</h3>
          <p className="text-[10px] text-slate-400 mb-2">Purchase orders by status</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={orderStatusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value"
                >
                  {orderStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v: number, n: string) => [`${v} orders (${totalOrdersForPct ? Math.round((v / totalOrdersForPct) * 100) : 0}%)`, n]} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} iconSize={10} iconType="circle" formatter={(value) => <span style={{ marginLeft: 4, marginRight: 12 }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t('stockByCategory')}</h3>
          <p className="text-[10px] text-slate-400 mb-2">Units received per category</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockByCategory.map(d => ({ ...d, name: CATEGORY_LABELS[d.name] || d.name }))} margin={{ left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v: number) => [`${v} units received`, 'Qty']} />
                <Bar dataKey="value" fill={GREEN} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t('spendBySupplier')}</h3>
          <p className="text-[10px] text-slate-400 mb-2">Purchase order spend (USD)</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={supplierSpend} layout="vertical" margin={{ left: 4, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}`}
                />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={70} />
                <Tooltip formatter={(v: number) => [money(v), 'Spend']} />
                <Bar dataKey="value" fill={ORANGE} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t('stockReceivedOverTime')}</h3>
          <p className="text-[10px] text-slate-400 mb-2">{t('unitsReceivedVsDamaged')}</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stockTrend} margin={{ left: 4 }}>
                <defs>
                  <linearGradient id="receivedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GREEN} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={GREEN} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v: number, n: string) => [`${v} units`, n]} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="received" name={t('received')} stroke={GREEN} fill="url(#receivedFill)" strokeWidth={2} />
                <Area type="monotone" dataKey="damaged" name={t('damaged')} stroke={RED} fill="none" strokeWidth={2} strokeDasharray="4 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t('paymentStatus')}</h3>
          <p className="text-[10px] text-slate-400 mb-2">{t('outgoingPaymentsCount')}</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentStatusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                  {paymentStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v: number, n: string) => [`${v} payments`, n]} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} iconSize={10} iconType="circle" formatter={(value) => <span style={{ marginLeft: 4, marginRight: 12 }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Purchase Orders */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">{t('recentPurchaseOrders')}</h3>
          <Link to="/procurement/orders" className="text-xs text-[#16a34a] font-medium hover:underline">{t('viewAll')}</Link>
        </div>
        <div className="divide-y divide-slate-100">
          {filteredOrders.slice(0, 5).map(order => {
            // find first product image from the order lines
            const firstLine = order.lines[0]
            const firstProduct = firstLine
              ? products.find(p =>
                  p.code === firstLine.code ||
                  p.id === firstLine.catalog_item_id ||
                  p.name === firstLine.product_name
                )
              : null
            return (
            <div key={order.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <PackageOpen className="w-4 h-4 text-green-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{order.order_id}</p>
                  <p className="text-xs text-gray-400">{order.supplier} · {order.lines.length} {t('items')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={cn('text-[10px] font-semibold px-2 py-1 rounded-full',
                  order.status === 'received' ? 'bg-emerald-100 text-emerald-700' :
                  order.status === 'partially_received' ? 'bg-amber-100 text-amber-700' :
                  'bg-blue-100 text-blue-700'
                )}>
                  {order.status === 'awaiting_delivery' ? t('awaiting') : order.status === 'partially_received' ? t('partial') : t('received')}
                </span>
                <span className="text-xs font-semibold text-gray-600">{money(order.total_cost)}</span>
              </div>
            </div>
            )
          })}
          {filteredOrders.length === 0 && (
            <div className="px-5 py-8 text-center text-xs text-slate-400">
              {t('noOrdersInRange') ?? 'No purchase orders in this date range'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}