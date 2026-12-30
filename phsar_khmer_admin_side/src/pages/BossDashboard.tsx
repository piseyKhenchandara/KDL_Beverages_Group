import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  DollarSign, ShoppingCart, CreditCard, Warehouse,
  AlertTriangle, ChevronRight, RefreshCw, Upload,
  CheckCircle2, ArrowUpRight, ArrowDownRight, Crown,
  TrendingUp, Package, BarChart3,
  CircleDollarSign,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
} from 'recharts'
import { useAppContext } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'
import {
  buildPeriods, computeKpis, computeAlerts, computeProcurement, buildActivity,
  computeHealthScore, revenueSeries, revenueByProduct, revenueByCustomer,
  orderStatusCounts, analyticsSeries, ordersByDistrict,
  type PeriodPreset,
} from '../lib/kpi'

// ─── Color System ────────────────────────────────────────
// Neutral base + ONE accent (teal) + 3 semantic (green/amber/red)
// Accent = teal (#16A34A) — primary CTA, positive trends, active tab, revenue line
// Success = green (#16A34A) — delivered/healthy
// Warning = amber (#D97706) — ready/low stock/watch
// Danger  = red (#DC2626) — stockouts/overdue/new/critical

const ACCENT = '#16A34A'
const ACCENT_SOFT = '#F0FDF4'
const SUCCESS = '#16A34A'
const SUCCESS_SOFT = '#F0FDF4'
const WARNING = '#D97706'
const WARNING_SOFT = '#FFFBEB'
const DANGER = '#DC2626'
const DANGER_SOFT = '#FEF2F2'

// ─── Helpers ─────────────────────────────────────────────

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
}

function formatCurrencyExact(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n)
}

function formatPercent(n: number): string {
  return `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`
}

function formatRelative(date: string): string {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.1 },
  },
}

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
}

// ─── Live Clock ──────────────────────────────────────────

function LiveClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="flex items-center gap-2 text-xs text-gray-500">
      <span className="relative flex h-1.5 w-1.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
      </span>
      <span className="text-[11px] font-medium text-gray-600 tabular-nums">{now.toLocaleTimeString()}</span>
    </div>
  )
}

// ─── KPI Card (neutral icon chips, accent for positive delta) ──

function KpiCard({ label, value, subValue, icon, delta, vsPrevLabel, delay = 0 }: {
  label: string
  value: string
  subValue?: string
  icon: React.ReactNode
  delta?: number | null
  vsPrevLabel?: string
  delay?: number
}) {
  const isPositive = delta !== null && delta !== undefined && delta >= 0
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group bg-white rounded-xl border border-transparent p-4 shadow-sm hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider leading-none">{label}</p>
          <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1.5 tabular-nums tracking-tight">{value}</p>
          {subValue && <p className="text-[11px] text-gray-400 mt-0.5 font-medium">{subValue}</p>}
        </div>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0">
          <div className="text-green-500">{icon}</div>
        </div>
      </div>
      {delta !== null && delta !== undefined && (
        <div className="mt-2.5 flex items-center gap-1.5">
          <span className={cn(
            'inline-flex items-center gap-0.5 text-[11px] font-semibold px-1.5 py-0.5 rounded-xl',
            isPositive ? 'bg-green-50 text-green-700' : 'bg-rose-50 text-rose-700'
          )}>
            {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {formatPercent(delta)}
          </span>
          <span className="text-[10px] text-gray-400">{vsPrevLabel ?? 'vs prev'}</span>
        </div>
      )}
    </motion.div>
  )
}

// ─── Section Card ────────────────────────────────────────

function Card({ title, subtitle, children, className = '', headerRight }: {
  title: string
  subtitle?: string
  children: React.ReactNode
  className?: string
  headerRight?: React.ReactNode
}) {
  return (
    <div className={cn('bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden', className)}>
      <div className="px-5 py-3.5 border-b border-gray-50 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
          {subtitle && <p className="text-[11px] text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {headerRight}
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

// ─── Alert Row (semantic colors only) ────────────────────

function AlertRow({ severity, title, detail, link, count }: {
  severity: 'critical' | 'warning' | 'info'
  title: string
  detail: string
  link: string
  count: number
}) {
  const styles = {
    critical: { bg: DANGER_SOFT, border: 'border-rose-100 hover:border-rose-200 hover:bg-rose-50', badge: 'bg-rose-100 text-rose-700' },
    warning: { bg: WARNING_SOFT, border: 'border-amber-100 hover:border-amber-200 hover:bg-amber-50', badge: 'bg-amber-100 text-amber-700' },
    info: { bg: ACCENT_SOFT, border: 'border-green-100 hover:border-green-200 hover:bg-green-50', badge: 'bg-green-100 text-green-700' },
  }
  const s = styles[severity]

  return (
    <Link to={link} className={cn('flex items-center gap-3 px-3.5 py-2.5 rounded-lg border transition-all duration-150 cursor-pointer group', s.bg, s.border)}>
      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', s.badge)}>
        <AlertTriangle className="w-3.5 h-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-gray-800 leading-none">{title}</p>
        <p className="text-[11px] text-gray-500 mt-0.5 truncate">{detail}</p>
      </div>
      <span className={cn('text-sm font-bold px-2 py-0.5 rounded-xl', s.badge)}>{count}</span>
      <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
    </Link>
  )
}


// ─── Main Page ───────────────────────────────────────────

export default function BossDashboard() {
  const inputs = useAppContext()
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>('thisMonth')
  const [lastRefreshed, setLastRefreshed] = useState(new Date())

  const periodPair = useMemo(() => buildPeriods(periodPreset), [periodPreset])
  const kpis = useMemo(() => computeKpis(inputs, periodPair.current, periodPair.previous), [inputs, periodPair])
  const alerts = useMemo(() => computeAlerts(inputs), [inputs])
  const procurement = useMemo(() => computeProcurement(inputs, periodPair.current), [inputs, periodPair])
  const activity = useMemo(() => buildActivity(inputs), [inputs])
  const revSeries = useMemo(() => revenueSeries(inputs.salesOrders, inputs.products, periodPair.current), [inputs, periodPair])
  const productRevenue = useMemo(() => revenueByProduct(inputs.salesOrders, inputs.products, periodPair.current).slice(0, 15), [inputs, periodPair])
  const customerRevenue = useMemo(() => revenueByCustomer(inputs.salesOrders, inputs.products, periodPair.current).slice(0, 5), [inputs, periodPair])
  const statusCounts = useMemo(() => orderStatusCounts(inputs.salesOrders), [inputs.salesOrders])
  const analyticsData = useMemo(() => analyticsSeries(inputs.salesOrders, periodPair.current), [inputs.salesOrders, periodPair])
  const topProducts = productRevenue.slice(0, 8)
  const fmtYAxis = (v: number) => '$' + (v >= 1000 ? (v / 1000).toFixed(0) + 'k' : String(v))
  const districtData = useMemo(() => ordersByDistrict(inputs.salesOrders), [inputs.salesOrders])

  // Order Fulfillment data derived from actual orders
  const fulfillmentCounts = useMemo(() => {
    let onTime = 0, delayed = 0, pending = 0
    for (const o of inputs.salesOrders) {
      if (o.status === 'delivered') onTime++
      else if (o.status === 'out_for_delivery') delayed++
      else pending++ // pending, ready, etc.
    }
    return { onTime, delayed, pending }
  }, [inputs.salesOrders])

  const totalFulfillment = fulfillmentCounts.onTime + fulfillmentCounts.delayed + fulfillmentCounts.pending
  const { t, language } = useLanguage()

  const vsPrevLabel: string = {
    today: t('vsYesterday'),
    yesterday: t('vsDayBefore'),
    thisWeek: t('vsLastWeek'),
    lastWeek: t('vsWeekBefore'),
    thisMonth: t('vsLastMonth'),
    lastMonth: t('vsMonthBefore'),
    thisYear: t('vsLastYear'),
  }[periodPreset] ?? t('vsLastMonth')

  const onTimePct = totalFulfillment > 0 ? ((fulfillmentCounts.onTime / totalFulfillment) * 100).toFixed(1) : '0.0'

  const fulfillmentData = useMemo(() => [
    { label: 'On-Time', value: fulfillmentCounts.onTime, color: '#16A34A' },
    { label: 'Delayed', value: fulfillmentCounts.delayed, color: '#EA580C' },
    { label: 'Pending', value: fulfillmentCounts.pending, color: '#DC2626' },
  ].filter(d => d.value > 0), [fulfillmentCounts])

  const handleRefresh = () => setLastRefreshed(new Date())

  const [exporting, setExporting] = useState(false)

  // ── Render a Chart.js chart on an offscreen canvas → base64 PNG ──
  const renderChart = async (config: any): Promise<string> => {
    const { Chart, registerables } = await import('chart.js')
    Chart.register(...registerables)

    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 400
    // Attach to DOM so Chart.js can measure fonts (detached works too, but safe)
    canvas.style.position = 'fixed'
    canvas.style.left = '-9999px'
    canvas.style.top = '0'
    document.body.appendChild(canvas)

    const ctx = canvas.getContext('2d')!
    const chart = new Chart(ctx, {
      ...config,
      options: {
        ...config.options,
        animation: false,
        responsive: false,
        maintainAspectRatio: false,
      },
    })

    // Wait one frame for layout
    await new Promise(r => requestAnimationFrame(r))
    const base64 = canvas.toDataURL('image/png')
    chart.destroy()
    document.body.removeChild(canvas)
    return base64
  }

  const handleExport = async () => {
    if (exporting) return
    setExporting(true)

    try {
      const ExcelJS = (await import('exceljs')).default

      // ═══════════════════════════════════════════════════════════
      // Chart 1: Summary — bar chart (Current vs Previous per KPI)
      // ═══════════════════════════════════════════════════════════
      const summaryLabels = ['Revenue', 'Gross Profit', 'Gross Margin %', 'Orders', 'Avg Order Value']
      const summaryCurrent = [
        kpis.revenue.current,
        kpis.grossProfit.current,
        kpis.grossMarginPct.current,
        kpis.ordersCount.current,
        kpis.averageOrderValue.current,
      ]
      const summaryPrevious = [
        kpis.revenue.previous,
        kpis.grossProfit.previous,
        kpis.grossMarginPct.previous,
        kpis.ordersCount.previous,
        kpis.averageOrderValue.previous,
      ]
      const summaryImg = await renderChart({
        type: 'bar',
        data: {
          labels: summaryLabels,
          datasets: [
            { label: 'Current', data: summaryCurrent, backgroundColor: '#16A34A', borderRadius: 4 },
            { label: 'Previous', data: summaryPrevious, backgroundColor: '#9CA3AF', borderRadius: 4 },
          ],
        },
        options: {
          plugins: {
            title: { display: true, text: 'KPI: Current vs Previous', font: { size: 16, weight: 'bold' }, color: '#1F2937' },
            legend: { position: 'right', labels: { font: { size: 12 } } },
          },
          scales: {
            x: { ticks: { font: { size: 11 } }, grid: { display: false } },
            y: { ticks: { font: { size: 11 } }, grid: { color: '#F3F4F6' } },
          },
        },
      })

      // ═══════════════════════════════════════════════════════════
      // Chart 2: Revenue Trend — area/line chart from revSeries
      // ═══════════════════════════════════════════════════════════
      const revenueImg = await renderChart({
        type: 'line',
        data: {
          labels: revSeries.map(r => r.label),
          datasets: [
            { label: 'Revenue', data: revSeries.map(r => r.revenue), borderColor: '#DC2626', backgroundColor: 'rgba(220,38,38,0.1)', fill: true, tension: 0.3, pointRadius: 3 },
          ],
        },
        options: {
          plugins: {
            title: { display: true, text: 'Revenue Over Time', font: { size: 16, weight: 'bold' }, color: '#1F2937' },
            legend: { position: 'right', labels: { font: { size: 12 } } },
          },
          scales: {
            x: { ticks: { font: { size: 11 } }, grid: { display: false } },
            y: { ticks: { font: { size: 11 }, callback: (v: any) => '$' + v }, grid: { color: '#F3F4F6' } },
          },
        },
      })

      // ═══════════════════════════════════════════════════════════
      // Chart 3: Order Status — pie chart from statusCounts
      // ═══════════════════════════════════════════════════════════
      const statusColors = ['#16A34A', '#EA580C', '#D97706', '#DC2626', '#16A34A', '#EA580C']
      const statusImg = await renderChart({
        type: 'pie',
        data: {
          labels: statusCounts.map(s => s.label),
          datasets: [{ data: statusCounts.map(s => s.count), backgroundColor: statusColors.slice(0, statusCounts.length), borderWidth: 2, borderColor: '#fff' }],
        },
        options: {
          plugins: {
            title: { display: true, text: 'Orders by Status', font: { size: 16, weight: 'bold' }, color: '#1F2937' },
            legend: { position: 'right', labels: { font: { size: 12 } } },
          },
        },
      })

      // ═══════════════════════════════════════════════════════════
      // Chart 4: Top Products — bar chart from productRevenue
      // ═══════════════════════════════════════════════════════════
      const productsImg = await renderChart({
        type: 'bar',
        data: {
          labels: productRevenue.slice(0, 10).map(p => p.name),
          datasets: [{ label: 'Revenue', data: productRevenue.slice(0, 10).map(p => p.revenue), backgroundColor: '#16A34A', borderRadius: 4 }],
        },
        options: {
          indexAxis: 'y' as const,
          plugins: {
            title: { display: true, text: 'Top Products by Revenue', font: { size: 16, weight: 'bold' }, color: '#1F2937' },
            legend: { display: false },
          },
          scales: {
            x: { ticks: { font: { size: 11 }, callback: (v: any) => '$' + v }, grid: { color: '#F3F4F6' } },
            y: { ticks: { font: { size: 11 } }, grid: { display: false } },
          },
        },
      })

      // ═══════════════════════════════════════════════════════════
      // Chart 5: Analytics — line chart from analyticsData
      // ═══════════════════════════════════════════════════════════
      const analyticsImg = await renderChart({
        type: 'line',
        data: {
          labels: analyticsData.map(a => a.label),
          datasets: [
            { label: 'App Visits', data: analyticsData.map(a => a.visits), borderColor: '#EA580C', backgroundColor: 'rgba(234,88,12,0.1)', fill: false, tension: 0.3, pointRadius: 3 },
            { label: 'New Users', data: analyticsData.map(a => a.newUsers), borderColor: '#16A34A', backgroundColor: 'rgba(22,163,74,0.1)', fill: false, tension: 0.3, pointRadius: 3 },
          ],
        },
        options: {
          plugins: {
            title: { display: true, text: 'App Visits vs New Users', font: { size: 16, weight: 'bold' }, color: '#1F2937' },
            legend: { position: 'right', labels: { font: { size: 12 } } },
          },
          scales: {
            x: { ticks: { font: { size: 11 } }, grid: { display: false } },
            y: { ticks: { font: { size: 11 } }, grid: { color: '#F3F4F6' } },
          },
        },
      })

      // ═══════════════════════════════════════════════════════════
      // Chart 6: Districts — bar chart from districtData
      // ═══════════════════════════════════════════════════════════
      const districtsImg = await renderChart({
        type: 'bar',
        data: {
          labels: districtData.map(d => d.district),
          datasets: [{ label: 'Orders', data: districtData.map(d => d.count), backgroundColor: '#16A34A', borderRadius: 4 }],
        },
        options: {
          plugins: {
            title: { display: true, text: 'Orders by District', font: { size: 16, weight: 'bold' }, color: '#1F2937' },
            legend: { display: false },
          },
          scales: {
            x: { ticks: { font: { size: 11 } }, grid: { display: false } },
            y: { ticks: { font: { size: 11 } }, grid: { color: '#F3F4F6' } },
          },
        },
      })

      // ═══════════════════════════════════════════════════════════
      // Build workbook
      // ═══════════════════════════════════════════════════════════
      const wb = new ExcelJS.Workbook()
      wb.creator = 'Boss Dashboard'
      wb.created = new Date()

      const headerFont = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
      const headerFill = { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FF16A34A' } }
      const headerAlignment = { horizontal: 'center' as const, vertical: 'center' as const }

      // ── Helper: write a styled data table ──
      const writeTable = (
        ws: any,
        data: (string | number)[][],
        colWidths: number[],
        startRow = 1,
      ): number => {
        data.forEach((row: (string | number)[], ri: number) => {
          const excelRow = ws.getRow(startRow + ri)
          row.forEach((val: string | number, ci: number) => {
            const cell = excelRow.getCell(ci + 1)
            cell.value = val
            if (ri === 0) {
              cell.font = headerFont
              cell.fill = headerFill
              cell.alignment = headerAlignment
              cell.border = { bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } } }
            } else if (typeof val === 'number') {
              cell.numFmt = '#,##0'
            }
          })
          excelRow.commit()
        })
        colWidths.forEach((w: number, i: number) => {
          ws.getColumn(i + 1).width = w
        })
        return startRow + data.length
      }

      // ── Helper: embed a chart image ──
      const embedImage = (wb: any, ws: any, base64: string, startRow: number, w: number, h: number) => {
        const b64 = base64.replace(/^data:image\/png;base64,/, '')
        const imgId = wb.addImage({ base64: b64, extension: 'png' })
        ws.addImage(imgId, { tl: { col: 0, row: startRow }, ext: { width: w, height: h } })
      }

      // ═══════════════════════════════════════════════════════════
      // Sheet 1: Summary
      // ═══════════════════════════════════════════════════════════
      const ws1 = wb.addWorksheet('Summary')
      const summaryData = [
        ['Metric', 'Current', 'Previous', 'Change %'],
        ['Revenue', kpis.revenue.current, kpis.revenue.previous, kpis.revenue.deltaPct ?? 'N/A'],
        ['Gross Profit', kpis.grossProfit.current, kpis.grossProfit.previous, kpis.grossProfit.deltaPct ?? 'N/A'],
        ['Gross Margin %', kpis.grossMarginPct.current, kpis.grossMarginPct.previous, kpis.grossMarginPct.deltaPct ?? 'N/A'],
        ['Orders', kpis.ordersCount.current, kpis.ordersCount.previous, kpis.ordersCount.deltaPct ?? 'N/A'],
        ['Avg Order Value', kpis.averageOrderValue.current, kpis.averageOrderValue.previous, kpis.averageOrderValue.deltaPct ?? 'N/A'],
      ]
      const summaryEndRow = writeTable(ws1, summaryData, [20, 16, 16, 12])
      embedImage(wb, ws1, summaryImg, summaryEndRow + 1, 580, 320)

      // ═══════════════════════════════════════════════════════════
      // Sheet 2: Revenue Trend
      // ═══════════════════════════════════════════════════════════
      const ws2 = wb.addWorksheet('Revenue Trend')
      const revTable = [['Period', 'Revenue'], ...revSeries.map(r => [r.label, r.revenue])]
      const revEndRow = writeTable(ws2, revTable, [14, 16])
      embedImage(wb, ws2, revenueImg, revEndRow + 1, 580, 300)

      // ═══════════════════════════════════════════════════════════
      // Sheet 3: Order Status
      // ═══════════════════════════════════════════════════════════
      const ws3 = wb.addWorksheet('Order Status')
      const statusTable = [['Status', 'Count'], ...statusCounts.map(s => [s.label, s.count])]
      const statusEndRow = writeTable(ws3, statusTable, [20, 10])
      embedImage(wb, ws3, statusImg, statusEndRow + 1, 500, 380)

      // ═══════════════════════════════════════════════════════════
      // Sheet 4: Top Products
      // ═══════════════════════════════════════════════════════════
      const ws4 = wb.addWorksheet('Top Products')
      const prodTable = [['Product', 'Revenue'], ...productRevenue.slice(0, 10).map(p => [p.name, p.revenue])]
      const prodEndRow = writeTable(ws4, prodTable, [30, 16])
      embedImage(wb, ws4, productsImg, prodEndRow + 1, 580, 350)

      // ═══════════════════════════════════════════════════════════
      // Sheet 5: Sales Orders — full detail with real totals
      // ═══════════════════════════════════════════════════════════
      const ws5 = wb.addWorksheet('Sales Orders')
      const ordersTable = [
        ['Order Code', 'Customer', 'Type', 'Status', 'Items', 'Subtotal', 'Delivery Fee', 'Total', 'Payment', 'Bank', 'Date'],
        ...inputs.salesOrders.map(o => {
          const sub = o.items.reduce((s, it) => s + (it.unit_price ?? 0) * it.quantity, 0)
          return [o.code, o.receiverName, o.order_type, o.status, o.itemCount, sub, o.delivery_fee ?? 0, sub + (o.delivery_fee ?? 0), o.payment_status, o.bank ?? '', o.createdAt.slice(0, 10)]
        }),
      ]
      writeTable(ws5, ordersTable, [20, 22, 10, 16, 6, 10, 12, 10, 10, 10, 12])

      // ═══════════════════════════════════════════════════════════
      // Sheet 5b: Order Line Items
      // ═══════════════════════════════════════════════════════════
      const ws5b = wb.addWorksheet('Order Line Items')
      const lineTable = [
        ['Order Code', 'Customer', 'Product', 'Qty', 'Unit', 'Unit Price', 'Line Total', 'Date'],
        ...inputs.salesOrders.flatMap(o => o.items.map(i => [
          o.code, o.receiverName, i.productName, i.quantity, i.unitName,
          i.unit_price ?? 0, (i.unit_price ?? 0) * i.quantity, o.createdAt.slice(0, 10),
        ])),
      ]
      writeTable(ws5b, lineTable, [20, 22, 20, 8, 8, 12, 12, 12])

      // ═══════════════════════════════════════════════════════════
      // Sheet 5c: Payments
      // ═══════════════════════════════════════════════════════════
      const ws5c = wb.addWorksheet('Payments')
      const paymentsTable = [
        ['Payment ID', 'Customer', 'Order', 'Amount', 'Paid', 'Method', 'Bank', 'Status', 'Date'],
        ...inputs.payments.filter(p => p.direction === 'incoming').map(p => [
          p.payment_id, p.party_name, p.related_order_code ?? '', p.amount, p.amount_paid,
          p.method ?? '', '', p.status, p.payment_date ?? '',
        ]),
      ]
      writeTable(ws5c, paymentsTable, [14, 22, 16, 12, 12, 14, 10, 10, 14])

      // ═══════════════════════════════════════════════════════════
      // Sheet 6: Districts — with real names
      // ═══════════════════════════════════════════════════════════
      const DISTRICT_NAMES_MAP: Record<string, string> = {
        'khm.8.1_2': 'Angk Snuol', 'khm.8.2_2': 'Kandal Stueng', 'khm.8.3_2': 'Kaoh Thum',
        'khm.8.4_2': 'Khsach Kandal', 'khm.8.5_2': 'Kien Svay', 'khm.8.6_2': 'Leuk Daek',
        'khm.8.7_2': 'Lvea Aem', 'khm.8.8_2': 'Mukh Kampul', 'khm.8.9_2': 'Ponhea Lueu',
        'khm.8.10_2': "S'ang", 'khm.8.11_2': 'Ta Khmao',
      }
      const ws6 = wb.addWorksheet('Districts')
      const distTable = [
        ['District', 'Orders', '% Share'],
        ...districtData.map(d => [
          DISTRICT_NAMES_MAP[d.district] ?? d.district,
          d.count,
          districtData.reduce((s, x) => s + x.count, 0) > 0
            ? `${Math.round((d.count / districtData.reduce((s, x) => s + x.count, 0)) * 100)}%`
            : '0%',
        ]),
      ]
      const distEndRow = writeTable(ws6, distTable, [22, 10, 10])
      embedImage(wb, ws6, districtsImg, distEndRow + 1, 580, 320)

      // ═══════════════════════════════════════════════════════════
      // Sheet 7: Analytics
      // ═══════════════════════════════════════════════════════════
      const ws7 = wb.addWorksheet('Analytics')
      const analyticsTable = [
        ['Period', 'App Visits', 'New Users'],
        ...analyticsData.map(a => [a.label, a.visits, a.newUsers]),
      ]
      const analyticsEndRow = writeTable(ws7, analyticsTable, [14, 14, 14])
      embedImage(wb, ws7, analyticsImg, analyticsEndRow + 1, 580, 300)

      // ═══════════════════════════════════════════════════════════
      // Sheet 7b: Products Master
      // ═══════════════════════════════════════════════════════════
      const ws7b = wb.addWorksheet('Products')
      const productsTable = [
        ['Code', 'Name', 'Category', 'Unit', 'Supplier', 'Cost Price', 'Sell Price', 'Shelf Life (days)', 'Reorder Min', 'Status'],
        ...inputs.products.map(p => [
          p.code, p.name, p.category, p.unit, p.supplier,
          p.cost_price ?? '', p.sell_price ?? '', p.shelf_life_days ?? '', p.reorder_minimum ?? '',
          p.is_active ? 'Active' : 'Inactive',
        ]),
      ]
      writeTable(ws7b, productsTable, [10, 22, 12, 8, 14, 12, 12, 16, 12, 10])

      // ═══════════════════════════════════════════════════════════
      // Sheet 8: Alerts (data only, no chart)
      // ═══════════════════════════════════════════════════════════
      const ws8 = wb.addWorksheet('Alerts')
      const alertsTable: (string | number)[][] = [['Severity', 'Title', 'Detail']]
      if (alerts.stockouts.length > 0) alertsTable.push(['Critical', 'Stockouts', `${alerts.stockouts.length} SKUs out of stock`])
      if (alerts.stuckOrders.length > 0) alertsTable.push(['Critical', 'Stuck Orders', `${alerts.stuckOrders.length} orders in transit >24h`])
      if (alerts.lowStock.length > 0) alertsTable.push(['Warning', 'Low Stock', `${alerts.lowStock.length} SKUs below reorder`])
      if (alerts.nearExpiry.length > 0) alertsTable.push(['Warning', 'Near Expiry', `${alerts.nearExpiry.reduce((s, e) => s + e.qty, 0)} units expiring soon`])
      if (alerts.overduePayables.length > 0) alertsTable.push(['Warning', 'Overdue Payables', `${alerts.overduePayables.length} payments overdue`])
      writeTable(ws8, alertsTable, [12, 20, 40])

      // ── Write buffer & download ──
      const buffer = await wb.xlsx.writeBuffer()
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Boss_Dashboard_${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Export error:', err)
      alert('Export failed — see console for details')
    } finally {
      setExporting(false)
    }
  }

  const alertItems = [
    ...(alerts.stockouts.length > 0 ? [{ severity: 'critical' as const, title: 'Stockouts', detail: `${alerts.stockouts.length} SKU${alerts.stockouts.length > 1 ? 's' : ''} completely out of stock`, link: '/products', count: alerts.stockouts.length }] : []),
    ...(alerts.stuckOrders.length > 0 ? [{ severity: 'critical' as const, title: 'Stuck Orders', detail: `${alerts.stuckOrders.length} order${alerts.stuckOrders.length > 1 ? 's' : ''} in transit >24h`, link: '/orders', count: alerts.stuckOrders.length }] : []),
    ...(alerts.lowStock.length > 0 ? [{ severity: 'warning' as const, title: 'Low Stock', detail: `${alerts.lowStock.length} SKU${alerts.lowStock.length > 1 ? 's' : ''} below reorder point`, link: '/products', count: alerts.lowStock.length }] : []),
    ...(alerts.nearExpiry.length > 0 ? [{ severity: 'warning' as const, title: 'Near Expiry', detail: `${alerts.nearExpiry.reduce((s, e) => s + e.qty, 0)} units expiring within 2 days`, link: '/stock-count', count: alerts.nearExpiry.reduce((s, e) => s + e.qty, 0) }] : []),
    ...(alerts.highVariance.length > 0 ? [{ severity: 'warning' as const, title: 'High Variance', detail: `${alerts.highVariance.length} count${alerts.highVariance.length > 1 ? 's' : ''} with >10% variance`, link: '/stock-count', count: alerts.highVariance.length }] : []),
    ...(alerts.overduePayables.length > 0 ? [{ severity: 'warning' as const, title: 'Overdue Payables', detail: `${alerts.overduePayables.length} supplier payment${alerts.overduePayables.length > 1 ? 's' : ''} overdue`, link: '/payments', count: alerts.overduePayables.length }] : []),
  ]

  const presets: { key: PeriodPreset; label: string }[] = [
    { key: 'today', label: t('today') },
    { key: 'yesterday', label: t('yesterday') },
    { key: 'thisWeek', label: t('thisWeek') },
    { key: 'lastWeek', label: t('lastWeek') },
    { key: 'thisMonth', label: t('thisMonth') },
    { key: 'lastMonth', label: t('lastMonth') },
    { key: 'thisYear', label: t('thisYear') },
  ]

  // Muted status colors for the donut (not saturated)
  const statusMutedColors: Record<string, string> = {
    pending: DANGER,
    ready: WARNING,
    out_for_delivery: ACCENT,
    awaiting_payment: ACCENT,
    delivered: SUCCESS,
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-5 overflow-x-hidden">

      {/* ── Header ── */}
      <motion.div variants={item} className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm" style={{ backgroundColor: '#F59E0B' }}>
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">{t('executiveOverview')}</h1>
              <p className="text-[12px] text-gray-400 mt-0.5">{t('businessHealth')} — {periodPair.label}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <LiveClock />
            <div className="w-px h-4 bg-gray-200 mx-1 hidden sm:block" />
            <button onClick={handleRefresh} className="p-2 rounded-lg hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors" title={t('refresh')}>
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-[12px] font-medium transition-colors shadow-sm bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exporting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Generating…
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" /> Export Excel
                </>
              )}
            </button>
          </div>
        </div>
        {/* Period Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mt-3 pt-3 border-t border-gray-50">
          {presets.map(p => (
            <button key={p.key} onClick={() => setPeriodPreset(p.key)}
              className={cn('flex-shrink-0 px-3.5 py-2 rounded-lg text-[12px] font-medium transition-all duration-150',
                periodPreset === p.key
                  ? 'text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700')}
              style={periodPreset === p.key ? { backgroundColor: '#F59E0B' } : undefined}>
              {t(p.key as Parameters<typeof t>[0])}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-[10px] text-gray-400 tabular-nums">
            {t('updated')} {formatRelative(lastRefreshed.toISOString())}
          </span>
        </div>
      </motion.div>

      {/* ── KPI Grid (neutral icon chips) ── */}
      <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <KpiCard label={t('totalRevenue')} value={formatCurrency(kpis.revenue.current)}
          icon={<DollarSign className="w-4 h-4 text-gray-600" />}
          delta={kpis.revenue.deltaPct} vsPrevLabel={vsPrevLabel} delay={0} />
        <KpiCard label={t('grossProfit')} value={formatCurrency(kpis.grossProfit.current)}
          subValue={`${kpis.grossMarginPct.current.toFixed(1)}% ${t('margin')}`}
          icon={<TrendingUp className="w-4 h-4 text-gray-600" />}
          delta={kpis.grossProfit.deltaPct} vsPrevLabel={vsPrevLabel} delay={0.05} />
        <KpiCard label={t('totalOrders')} value={formatNumber(kpis.ordersCount.current)}
          icon={<ShoppingCart className="w-4 h-4 text-gray-600" />}
          delta={kpis.ordersCount.deltaPct} vsPrevLabel={vsPrevLabel} delay={0.1} />
        <KpiCard label={t('avgOrderValue')} value={formatCurrency(kpis.averageOrderValue.current)}
          icon={<BarChart3 className="w-4 h-4 text-gray-600" />}
          delta={kpis.averageOrderValue.deltaPct} vsPrevLabel={vsPrevLabel} delay={0.15} />
        <KpiCard label={t('payables')} value={formatCurrency(kpis.payables)}
          icon={<CircleDollarSign className="w-4 h-4 text-gray-600" />}
          delay={0.25} />
        <KpiCard label={t('inventoryValue')} value={formatCurrency(kpis.inventoryValue)}
          icon={<Warehouse className="w-4 h-4 text-gray-600" />}
          delay={0.3} />
        <KpiCard label={t('spoilageCost')} value={formatCurrency(kpis.spoilageCost)}
          icon={<AlertTriangle className="w-4 h-4 text-gray-600" />}
          delay={0.35} />
      </motion.div>

      <motion.div variants={item} className="flex flex-col lg:flex-row gap-4">
        <Card title={t('revenueTrend')} subtitle={t('revenueOverTime')} className="flex-1 min-w-0">
        <div className="h-56" data-chart="revenue">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revSeries}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#DC2626" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#DC2626" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F2F4" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`} width={45} />
              <Tooltip formatter={(v: number) => formatCurrencyExact(v)} labelStyle={{ fontSize: 11, fontWeight: 600 }} contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 11 }} />
              <Area type="monotone" dataKey="revenue" stroke="#DC2626" fill="url(#revGrad)" strokeWidth={2.5} name="Revenue" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>


        {/* Orders by District */}
        <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-800">{t('ordersByDistrict')}</h3>
            <span className="text-[10px] text-gray-400">{t('salesDensity')}</span>
          </div>
          <div className="p-3 space-y-2">
            {districtData.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">No data</p>
            ) : (() => {
              const NAMES_EN: Record<string, string> = {
                'khm.8.1_2': 'Angk Snuol', 'khm.8.2_2': 'Kandal Stueng', 'khm.8.3_2': 'Kaoh Thum',
                'khm.8.4_2': 'Khsach Kandal', 'khm.8.5_2': 'Kien Svay', 'khm.8.6_2': 'Leuk Daek',
                'khm.8.7_2': 'Lvea Aem', 'khm.8.8_2': 'Mukh Kampul', 'khm.8.9_2': 'Ponhea Lueu',
                'khm.8.10_2': "S'ang", 'khm.8.11_2': 'Ta Khmao',
              }
              const NAMES_KM: Record<string, string> = {
                'khm.8.1_2': 'អង្គស្នួល', 'khm.8.2_2': 'កណ្តាលស្ទឹង', 'khm.8.3_2': 'កោះធំ',
                'khm.8.4_2': 'ខ្សាច់កណ្តាល', 'khm.8.5_2': 'កៀនស្វាយ', 'khm.8.6_2': 'លើកដែក',
                'khm.8.7_2': 'ល្វាអែម', 'khm.8.8_2': 'មុខកំពូល', 'khm.8.9_2': 'ព្ញាលើ',
                'khm.8.10_2': 'ស្អាង', 'khm.8.11_2': 'តាខ្មៅ',
              }
              const names = language === 'km' ? NAMES_KM : NAMES_EN
              const BAR_COLORS = ['#16A34A','#EA580C','#D97706','#DC2626']
              const sorted = [...districtData].sort((a, b) => b.count - a.count)
              const maxCount = sorted[0]?.count || 1
              return sorted.map((d, i) => {
                const pct = (d.count / maxCount) * 100
                const color = BAR_COLORS[Math.min(i, BAR_COLORS.length - 1)]
                return (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex-1 h-7">
                      <div className="h-full transition-all duration-500 flex items-center" style={{ width: `${pct}%`, backgroundColor: color, minWidth: 'fit-content' }}>
                        <span className="text-[10px] font-semibold text-white px-2 whitespace-nowrap">{names[d.district] ?? d.district}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-gray-800 tabular-nums w-5 text-right flex-shrink-0">{d.count}</span>
                  </div>
                )
              })
            })()}
          </div>
        </div>

      </motion.div>

      <div className="w-full flex flex-col lg:flex-row gap-4">
        {/* Order Fulfillment */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden min-w-[220px]">
          <div className="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-800">{t('orderFulfillment')}</h3>
            <span className="text-[10px] text-gray-400">{t('onTimeDelivery')}</span>
          </div>
          <div className="p-3 flex flex-col items-center gap-3" data-chart="fulfillment">
            {/* Donut */}
            <div className="relative w-full max-w-[180px]">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={fulfillmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="label"
                    strokeWidth={0}
                  >
                    {fulfillmentData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold text-gray-900 tabular-nums">{onTimePct}%</span>
                <span className="text-[9px] text-gray-400 uppercase tracking-wider font-medium">{t('onTime')}</span>
              </div>
            </div>
            {/* Legend */}
            <div className="w-full space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#16A34A' }} />
                <span className="text-[10px] text-gray-600 flex-1">{t('onTime')}</span>
                <span className="text-[10px] font-bold text-gray-800 tabular-nums">{fulfillmentCounts.onTime}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#EA580C' }} />
                <span className="text-[10px] text-gray-600 flex-1">{t('delayed')}</span>
                <span className="text-[10px] font-bold text-gray-800 tabular-nums">{fulfillmentCounts.delayed}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#DC2626' }} />
                <span className="text-[10px] text-gray-600 flex-1">{t('pending')}</span>
                <span className="text-[10px] font-bold text-gray-800 tabular-nums">{fulfillmentCounts.pending}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Top Products (3 cols) */}
        <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden" data-chart="products">
          <div className="px-4 py-2.5 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-800">{t('topProducts')}</h3>
            <span className="text-[10px] text-gray-400">{t('byRevenue')}</span>
          </div>
          <div className="p-3 space-y-2">
            {topProducts.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">No product data</p>
            ) : (
              topProducts.map((p, i) => {
                const BAR_COLORS = ['#16A34A','#EA580C','#D97706','#DC2626']
                const maxRev = topProducts[0]?.revenue || 1
                const pct = (p.revenue / maxRev) * 100
                return (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex-1 h-7 overflow-hidden">
                      <div
                        className="h-full transition-all duration-500 flex items-center justify-center"
                        style={{ width: `${pct}%`, backgroundColor: BAR_COLORS[Math.min(i, BAR_COLORS.length - 1)] }}
                      >
                        <span className="text-[10px] font-semibold text-white truncate px-2">{p.name}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-gray-800 tabular-nums w-14 text-right flex-shrink-0">{formatCurrencyExact(p.revenue)}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
          {/* ── Revenue Trend (full width) ── */}
      


      {/* ── Analytics: App Visits vs New Users ── */}
      <motion.div variants={item} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex-1 min-w-0">
        <div className="px-5 py-3 border-b border-gray-50">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">{t('analytics')}</h3>
          </div>
        </div>
        <div className="p-4">
          {/* Summary Numbers */}
          <div className="flex items-center gap-6 mb-3 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#EA580C' }} />
              <div>
                <p className="text-lg font-bold text-gray-900 tabular-nums">
                  {analyticsData.reduce((s, d) => s + d.visits, 0).toLocaleString()}
                </p>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t('appVisits')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ACCENT }} />
              <div>
                <p className="text-lg font-bold text-gray-900 tabular-nums">
                  {analyticsData.reduce((s, d) => s + d.newUsers, 0).toLocaleString()}
                </p>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t('newUsers')}</p>
              </div>
            </div>
          </div>
          {/* Line Chart */}
          <div style={{ height: '140px' }} data-chart="analytics">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F2F4" horizontal={true} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 11 }} />
                <Line type="monotone" dataKey="visits" stroke="#EA580C" strokeWidth={2} dot={false} name={t('appVisits')} />
                <Line type="monotone" dataKey="newUsers" stroke={ACCENT} strokeWidth={2} dot={false} name={t('newUsers')} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
      </div>


    </motion.div>
  )
}
