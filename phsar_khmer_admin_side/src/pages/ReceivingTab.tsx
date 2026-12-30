import { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Upload,
  Download,
  Check,
  AlertCircle,
  Package,
  PackagePlus,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Save,
  X,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import { useAppContext, Product, PurchaseOrder, CatalogItem } from '../context/ProductsContext'
import { useProcurement } from '../context/ProcurementContext'
import { useLanguage } from '../language/LanguageContext'

// ─── Types ───────────────────────────────────────────────

interface StockInEntry {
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

interface NewProductData {
  code: string
  name: string
  category: Product['category']
  unit: Product['unit']
  supplier: string
  cost_price: number | null
  sell_price: number | null
  reorder_minimum: number | null
  image_url?: string
}

interface ImportRow {
  rowNum: number
  raw: Record<string, unknown>
  matchedProduct: Product | null
  quantity: number | null
  damaged_quantity: number
  date: string
  supplier: string
  cost: number | null
  note: string
  delivery_id: string
  status: StockInEntry['status']
  selected: boolean
  newProductData: NewProductData
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function nowIso() {
  return new Date().toISOString()
}

const CATEGORIES: Product['category'][] = ['Fruit', 'Vegetable', 'Milk', 'Dairy', 'Beverage', 'Snack']
const UNITS: Product['unit'][] = ['kg', 'piece', 'box', 'crate', 'carton', 'liter']

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

const COUNTABLE_UNITS: Product['unit'][] = ['piece', 'box', 'crate', 'carton']
function getStepForUnit(unit: Product['unit']): string {
  return COUNTABLE_UNITS.includes(unit) ? '1' : '0.1'
}

// ─── Seed data ──────────────────────────────────────────

const SEED_STOCK_IN: StockInEntry[] = [
  { id: 'si001', product_id: 'p001', quantity: 100, expected_qty: 100, damaged_quantity: 0, date_received: '2026-08-05', supplier: 'Local Farm', cost_per_unit: 1.40, batch_note: 'Morning delivery', delivery_id: 'LF-001', status: 'complete', created_at: '2026-08-05T08:00:00Z' },
  { id: 'si002', product_id: 'p002', quantity: 50, expected_qty: 50, damaged_quantity: 2, date_received: '2026-08-05', supplier: 'Local Farm', cost_per_unit: 1.90, batch_note: '', delivery_id: 'LF-001', status: 'complete', created_at: '2026-08-05T08:00:00Z' },
  { id: 'si003', product_id: 'p010', quantity: 80, expected_qty: 80, damaged_quantity: 0, date_received: '2026-08-06', supplier: 'Local Farm', cost_per_unit: 1.45, batch_note: 'Fresh batch', delivery_id: 'LF-002', status: 'complete', created_at: '2026-08-06T07:30:00Z' },
  { id: 'si004', product_id: 'p020', quantity: 60, expected_qty: 100, damaged_quantity: 5, date_received: '2026-08-06', supplier: 'Chip Mong', cost_per_unit: 2.40, batch_note: '', delivery_id: 'CM-001', status: 'partial', created_at: '2026-08-06T09:00:00Z' },
  { id: 'si005', product_id: 'p003', quantity: 40, expected_qty: 40, damaged_quantity: 0, date_received: '2026-08-07', supplier: 'Chip Mong', cost_per_unit: 2.50, batch_note: 'Slightly bruised batch', delivery_id: 'CM-002', status: 'complete', created_at: '2026-08-07T08:00:00Z' },
]

// ─── Product Search Dropdown ────────────────────────────

function ProductDropdown({
  products,
  value,
  onChange,
  placeholder = 'Search product...',
}: {
  products: Product[]
  value: string
  onChange: (productId: string) => void
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  const selected = products.find(p => p.id === value)

  const filtered = products.filter(p => {
    if (!query) return true
    const q = query.toLowerCase()
    return p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)
  })

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-400 transition-all bg-white text-left flex items-center justify-between',
          open && 'ring-2 ring-slate-200 border-slate-400'
        )}
      >
        {selected ? (
          <span className="text-slate-800"><span className="font-medium">{selected.code}</span> — {selected.name}</span>
        ) : (
          <span className="text-slate-400">{placeholder}</span>
        )}
        <ChevronDown className={cn('w-4 h-4 text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
            <div className="p-2 border-b border-slate-100">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by code or name..."
                  className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-200"
                  autoFocus
                />
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-3 py-4 text-xs text-slate-400 text-center">No products found</div>
              ) : (
                filtered.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => { onChange(p.id); setOpen(false); setQuery('') }}
                    className={cn(
                      'w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-3 transition-colors',
                      value === p.id && 'bg-slate-50'
                    )}
                  >
                    <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-3.5 h-3.5 text-slate-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-400">{p.code} · {p.unit}</p>
                    </div>
                    {value === p.id && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ─── PO Status helpers (local mirrors of OrdersTab helpers) ──

function poStatusColor(status: PurchaseOrder['status']): string {
  switch (status) {
    case 'awaiting_delivery': return 'bg-blue-100 text-blue-700'
    case 'partially_received': return 'bg-amber-100 text-amber-700'
    case 'received': return 'bg-emerald-100 text-emerald-700'
    case 'cancelled': return 'bg-slate-200 text-slate-600'
  }
}

function poStatusLabel(status: PurchaseOrder['status'], t: (key: string) => string): string {
  switch (status) {
    case 'awaiting_delivery': return t('awaiting')
    case 'partially_received': return t('partial')
    case 'received': return t('received')
    case 'cancelled': return t('cancelled')
  }
}

// ─── New Stock Entry — Progressive Disclosure ───────────

interface POSaveData {
  po: PurchaseOrder
  dateReceived: string
  note: string
  lines: { lineIndex: number; receivedQty: number; damagedQty: number }[]
}

// Step machine: 'supplier' → 'source' (choose PO or walk-in) → form content
type FlowStep = 'supplier' | 'source' | 'po-checklist' | 'walk-in'

function StockInForm({
  products,
  catalog,
  purchaseOrders,
  onSave,
  onSavePO,
  fileInputRef,
  onFileSelect,
  t,
}: {
  products: Product[]
  catalog: CatalogItem[]
  purchaseOrders: PurchaseOrder[]
  onSave: (data: Omit<StockInEntry, 'id' | 'created_at'>) => void
  onSavePO: (data: POSaveData) => void
  fileInputRef: React.RefObject<HTMLInputElement | null>
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void
  t: (key: string) => string
}) {
  const activeProducts = products.filter(p => p.is_active)

  // ── Derived: suppliers from catalog (same source as Orders tab) ──
  const suppliers = useMemo(() => {
    const set = new Set(catalog.filter(c => c.is_active).map(c => c.supplier))
    return Array.from(set).sort()
  }, [catalog])

  // ── Flow state ──
  const { selectedSupplier, setSelectedSupplier } = useProcurement()
  const [step, setStep] = useState<FlowStep>('supplier')
  const [didAutoNav, setDidAutoNav] = useState(false)

  // Auto-navigate to new PO's supplier after first render
  useEffect(() => {
    if (didAutoNav) return
    const poId = localStorage.getItem('new-po-id')
    if (!poId) return
    const po = purchaseOrders.find(o => o.id === poId)
    if (!po) return
    setDidAutoNav(true)
    setSelectedSupplier(po.supplier)
    setStep('source')
  }, [purchaseOrders, didAutoNav])
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null)

  // PO checklist edits
  const [poLineEdits, setPoLineEdits] = useState<Record<number, { received: number; damaged: number }>>({})
  const [poDateReceived, setPODateReceived] = useState(todayStr())
  const [poNote, setPONote] = useState('')
  const [poErrors, setPOErrors] = useState<Record<string, string>>({})

  // Walk-in (manual) form state
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [expectedQty, setExpectedQty] = useState('')
  const [damagedQty, setDamagedQty] = useState('')
  const [dateReceived, setDateReceived] = useState(todayStr())
  const [costPerUnit, setCostPerUnit] = useState('')
  const [batchNote, setBatchNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [saved, setSaved] = useState(false)

  const [highlightPoId, setHighlightPoId] = useState<string | null>(() => localStorage.getItem('new-po-id'))

  const selectedProduct = products.find(p => p.id === productId)

  // Open POs for the selected supplier (defensive trim on both sides)
  const openPOs = useMemo(() => {
    if (!selectedSupplier) return []
    const sel = selectedSupplier.trim()
    return purchaseOrders.filter(
      o => o.supplier.trim() === sel &&
        (o.status === 'awaiting_delivery' || o.status === 'partially_received')
    )
  }, [selectedSupplier, purchaseOrders])

  const catalogItemCount = useMemo(() => {
    if (!selectedSupplier) return 0
    return catalog.filter(c => c.supplier === selectedSupplier && c.is_active).length
  }, [catalog, selectedSupplier])

  // Helper: find product id by code
  const productIdByCode = useCallback((code: string): string | undefined => {
    return activeProducts.find(p => p.code === code)?.id
  }, [activeProducts])

  // ── Flow transitions ──

  const handleSelectSupplier = (s: string) => {
    setSelectedSupplier(s)
    setSelectedPO(null)
    setPoLineEdits({})
    setStep('source')
  }

  const handleChangeSupplier = () => {
    setSelectedSupplier('')
    setSelectedPO(null)
    setPoLineEdits({})
    setStep('supplier')
  }


  const handleSelectPO = (po: PurchaseOrder) => {
    setSelectedPO(po)
    const edits: Record<number, { received: number; damaged: number }> = {}
    po.lines.forEach((line, idx) => {
      edits[idx] = { received: line.quantity, damaged: 0 }
    })
    setPoLineEdits(edits)
    setPODateReceived(todayStr())
    setPONote('')
    setPOErrors({})
    setStep('po-checklist')
  }

  const handleChooseWalkIn = () => {
    setSelectedPO(null)
    setProductId('')
    setQuantity('')
    setExpectedQty('')
    setDamagedQty('')
    setCostPerUnit('')
    setBatchNote('')
    setDateReceived(todayStr())
    setErrors({})
    setStep('walk-in')
  }

  const handleBackToSource = () => {
    setSelectedPO(null)
    setPoLineEdits({})
    setProductId('')
    setQuantity('')
    setExpectedQty('')
    setDamagedQty('')
    setCostPerUnit('')
    setBatchNote('')
    setErrors({})
    setStep('source')
  }

  const handleProductChange = (id: string) => {
    setProductId(id)
    const product = products.find(p => p.id === id)
    if (product?.cost_price) setCostPerUnit(product.cost_price.toString())
  }

  // ── Submit handlers ──

  const flashSaved = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const handleSubmitWalkIn = () => {
    const e: Record<string, string> = {}
    if (!productId) e.product = 'Select a product'
    if (!quantity || parseFloat(quantity) <= 0) e.quantity = 'Enter a valid quantity'
    if (!expectedQty || parseFloat(expectedQty) <= 0) e.expectedQty = 'Enter expected quantity'
    if (!dateReceived) e.date = 'Select a date'
    setErrors(e)
    if (Object.keys(e).length > 0) return

    const qty = parseFloat(quantity)
    const expQty = parseFloat(expectedQty)
    const dmgQty = damagedQty ? parseFloat(damagedQty) : 0
    const status: StockInEntry['status'] = qty < expQty ? 'partial' : 'complete'
    onSave({
      product_id: productId,
      quantity: qty,
      expected_qty: expQty,
      damaged_quantity: dmgQty,
      date_received: dateReceived,
      supplier: selectedSupplier,
      cost_per_unit: costPerUnit ? parseFloat(costPerUnit) : null,
      batch_note: batchNote.trim(),
      delivery_id: `DEL-${Date.now()}`,
      status,
    })
    // Reset for next entry (keep supplier)
    setProductId('')
    setQuantity('')
    setExpectedQty('')
    setDamagedQty('')
    setCostPerUnit('')
    setBatchNote('')
    setErrors({})
    flashSaved()
  }

  const handleSubmitPO = () => {
    if (!selectedPO) return
    const e: Record<string, string> = {}
    if (!poDateReceived) e.poDate = 'Select a date'
    const hasAnyReceived = Object.values(poLineEdits).some(v => v && v.received > 0)
    if (!hasAnyReceived) e.poLines = 'Enter a received quantity for at least one item'
    setPOErrors(e)
    if (Object.keys(e).length > 0) return

    const lines = selectedPO.lines.map((line, idx) => {
      const edit = poLineEdits[idx] || { received: line.quantity, damaged: 0 }
      return { lineIndex: idx, receivedQty: edit.received, damagedQty: edit.damaged }
    })
    onSavePO({
      po: selectedPO,
      dateReceived: poDateReceived,
      note: poNote.trim(),
      lines,
    })
    // Reset back to supplier step
    setSelectedPO(null)
    setPoLineEdits({})
    setPONote('')
    setPOErrors({})
    setSelectedSupplier('')
    setStep('supplier')
    flashSaved()
  }

  // ── Render helpers ──

  const fieldClass = 'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-400 transition-all bg-white'
  const labelClass = 'block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5'

  const poHasReceived = Object.values(poLineEdits).some(v => v && v.received > 0)
  const poReceivedCount = Object.values(poLineEdits).filter(v => v && v.received > 0).length

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      {/* Card header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <PackagePlus className="w-4 h-4 text-slate-500" />
          {t('newStockEntry')}
        </h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm bg-green-600 text-white hover:bg-green-700"
          >
            <Download className="w-4 h-4" /> Import Excel
          </button>
          <AnimatePresence>
            {saved && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-1.5 text-emerald-600"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs font-medium">{t('saveChanges')}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── STEP 1 — Supplier (always visible) ─────────────── */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className={labelClass + ' mb-0'}>{t('supplier')}</label>
          {step !== 'supplier' && (
            <button
              type="button"
              onClick={handleChangeSupplier}
              className="text-[10px] text-slate-400 hover:text-slate-600 transition-colors"
            >
              {t('changeSupplierAction')}
            </button>
          )}
        </div>

        {step === 'supplier' ? (
          suppliers.length === 0 ? (
            <p className="text-sm text-slate-400 p-3 rounded-lg bg-slate-50">
              {t('noSuppliersInCatalog')}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {suppliers.map(s => {
                const orderCount = purchaseOrders.filter(o => o.supplier === s && (o.status === 'awaiting_delivery' || o.status === 'partially_received')).length
                const isSelected = selectedSupplier === s
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSelectSupplier(s)}
                    className={cn(
                      'p-3 rounded-lg border-2 text-left transition-all',
                      isSelected
                        ? 'border-slate-800 bg-slate-50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      <Package className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-sm font-semibold text-slate-800 truncate">{s}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{orderCount} {t('orders')}</span>
                  </button>
                )
              })}
            </div>
          )
        ) : (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 text-white">
            <Package className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-sm font-semibold">{selectedSupplier}</span>
          </div>
        )}
      </div>

      {/* ── STEP 2 — Source selection (after supplier) ─────── */}
      {step === 'source' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {openPOs.length > 0 ? (
            <div className="space-y-2">
              <label className={labelClass + ' mb-0'}>{t('openOrders')}</label>
              {openPOs.map(po => {
                const isNew = highlightPoId === po.id
                return (
                <button
                  key={po.id}
                  type="button"
                  onClick={() => { setHighlightPoId(null); localStorage.removeItem('new-po-id'); handleSelectPO(po) }}
                  className={cn('w-full p-3 rounded-lg border text-left transition-all', isNew ? 'border-green-400 bg-green-50 ring-2 ring-green-300' : 'border-slate-200 hover:border-slate-400 hover:bg-slate-50/50')}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold text-slate-800">{po.order_id}</span>
                      {isNew && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-green-500 text-white">New</span>}
                    </div>
                    <span className={cn('inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-semibold', poStatusColor(po.status))}>
                      {poStatusLabel(po.status, t)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-500">
                    <span>{po.lines.length} {t('items')}</span>
                    <span className="text-slate-300">·</span>
                    <span className="font-medium text-slate-600">${po.total_cost.toFixed(2)}</span>
                    <span className="text-slate-300">·</span>
                    <span className="tabular-nums">{t('placed')} {po.order_date}</span>
                  </div>
                </button>
                )
              })}
            </div>
          ) : (
            /* No orders — inline text + link */
            <div className="py-2">
              <p className="text-[11px] text-slate-500">
                No open orders for <span className="font-medium text-slate-600">{selectedSupplier}</span>.{' '}
                <button type="button" onClick={handleChooseWalkIn} className="text-slate-600 font-medium underline underline-offset-2 hover:text-slate-800 transition-colors">
                  Log a walk-in delivery
                </button>
              </p>
            </div>
          )}
        </motion.div>
      )}

      {/* ── STEP 2a — PO Checklist (directly below) ────────── */}
      {step === 'po-checklist' && selectedPO && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-3">
          {/* Line items checklist */}
          <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
            <table className="w-full" style={{ minWidth: 'max-content' }}>
              <thead>
                <tr className="bg-green-50 border-b border-green-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('code')}</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('name')}</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('unit')}</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('quantity')}</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-emerald-600 bg-emerald-50/50 rounded-t whitespace-nowrap">{t('received')} *</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-red-400 whitespace-nowrap">Damaged</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">Usable</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">Var</th>
                </tr>
              </thead>
              <tbody>
                {selectedPO.lines.map((line, idx) => {
                  const edit = poLineEdits[idx] || { received: line.quantity, damaged: 0 }
                  const variance = edit.received - line.quantity
                  const usable = Math.max(0, edit.received - edit.damaged)
                  const damagedExceedsReceived = edit.damaged > edit.received
                  const matchedProduct = productIdByCode(line.code)
                  return (
                    <tr key={idx} className="border-b border-slate-100/80 hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 text-xs font-mono text-slate-500 whitespace-nowrap">{line.code}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-700 whitespace-nowrap">
                        <span>{line.product_name}</span>
                        {!matchedProduct && <span className="ml-1 text-[10px] text-amber-500">(no product)</span>}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-400 text-center whitespace-nowrap">{line.unit}s</td>
                      <td className="px-4 py-2.5 text-xs text-slate-400 text-right tabular-nums whitespace-nowrap">{line.quantity}</td>
                      <td className="px-2 py-2 bg-emerald-50/40">
                        <input
                          type="number"
                          min="0"
                          step={getStepForUnit(line.unit)}
                          value={edit.received || ''}
                          onChange={(e) => {
                            const raw = e.target.value
                            let v = COUNTABLE_UNITS.includes(line.unit) ? Math.round(parseFloat(raw) || 0) : parseFloat(raw) || 0
                            v = Math.max(0, v)
                            setPoLineEdits(prev => {
                              const next = { ...prev, [idx]: { ...prev[idx], received: v } }
                              // Clamp damaged to new received if it exceeds it
                              if (next[idx].damaged > v) next[idx].damaged = v
                              return next
                            })
                          }}
                          onBlur={(e) => {
                            if (COUNTABLE_UNITS.includes(line.unit)) {
                              const v = Math.round(parseFloat(e.target.value) || 0)
                              setPoLineEdits(prev => {
                                const next = { ...prev, [idx]: { ...prev[idx], received: Math.max(0, v) } }
                                if (next[idx].damaged > next[idx].received) next[idx].damaged = next[idx].received
                                return next
                              })
                            }
                          }}
                          className="w-full px-2 py-2 text-sm font-semibold text-right tabular-nums border-2 border-emerald-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 bg-white"
                          placeholder="0"
                        />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <input
                          type="number"
                          min="0"
                          max={edit.received || 0}
                          step={getStepForUnit(line.unit)}
                          value={edit.damaged || ''}
                          onChange={(e) => {
                            const raw = e.target.value
                            let v = COUNTABLE_UNITS.includes(line.unit) ? Math.round(parseFloat(raw) || 0) : parseFloat(raw) || 0
                            v = Math.max(0, v)
                            // Guardrail: damaged cannot exceed received
                            if (v > edit.received) v = edit.received
                            setPoLineEdits(prev => ({ ...prev, [idx]: { ...prev[idx], damaged: v } }))
                          }}
                          onBlur={(e) => {
                            if (COUNTABLE_UNITS.includes(line.unit)) {
                              let v = Math.round(parseFloat(e.target.value) || 0)
                              v = Math.max(0, v)
                              if (v > edit.received) v = edit.received
                              setPoLineEdits(prev => ({ ...prev, [idx]: { ...prev[idx], damaged: v } }))
                            }
                          }}
                          className={cn(
                            'w-16 px-1.5 py-1 text-xs text-right tabular-nums border rounded-xl focus:outline-none focus:ring-1 bg-white',
                            damagedExceedsReceived ? 'border-red-300 focus:ring-red-200 focus:border-red-200' : 'border-slate-200 focus:ring-slate-200'
                          )}
                          placeholder="0"
                        />
                        {damagedExceedsReceived && (
                          <p className="text-[9px] text-red-500 mt-0.5">Can't exceed received</p>
                        )}
                      </td>
                      <td className="px-2 py-2 text-[11px] text-slate-400 text-right tabular-nums">{usable}</td>
                      <td className="px-2 py-2 text-right">
                        {variance < 0 ? (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium tabular-nums bg-red-50 text-red-600">{variance}</span>
                        ) : variance === 0 ? (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium tabular-nums bg-emerald-50 text-emerald-600">OK</span>
                        ) : (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium tabular-nums bg-emerald-50 text-emerald-600">+{variance}</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {poErrors.poLines && <p className="text-[11px] text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{poErrors.poLines}</p>}

          {/* PO-mode common fields — compact row */}
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className={labelClass}>Date Received *</label>
              <input
                type="date"
                value={poDateReceived}
                onChange={(e) => { setPODateReceived(e.target.value); setPOErrors(prev => ({ ...prev, poDate: '' })) }}
                className={cn(fieldClass, poErrors.poDate && 'border-red-300')}
              />
              {poErrors.poDate && <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{poErrors.poDate}</p>}
            </div>
            <div className="flex-[2]">
              <label className={labelClass}>Batch Note <span className="text-slate-400 font-normal normal-case">(optional)</span></label>
              <input
                type="text"
                value={poNote}
                onChange={(e) => setPONote(e.target.value)}
                placeholder="e.g. Morning delivery"
                className={fieldClass}
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* ── STEP 2b — Walk-in (manual) form ────────────────── */}
      {step === 'walk-in' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelClass}>{t('name')} *</label>
              <ProductDropdown
                products={activeProducts}
                value={productId}
                onChange={handleProductChange}
              />
              {errors.product && <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.product}</p>}
            </div>

            <div>
              <label className={labelClass}>{t('quantity')} *</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={quantity}
                  onChange={(e) => { setQuantity(e.target.value); setErrors(prev => ({ ...prev, quantity: '' })) }}
                  placeholder="0"
                  className={cn(fieldClass, 'pr-16', errors.quantity && 'border-red-300')}
                />
                {selectedProduct && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">{selectedProduct.unit}s</span>
                )}
              </div>
              {errors.quantity && <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.quantity}</p>}
            </div>

            <div>
              <label className={labelClass}>Expected Quantity *</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={expectedQty}
                  onChange={(e) => { setExpectedQty(e.target.value); setErrors(prev => ({ ...prev, expectedQty: '' })) }}
                  placeholder="0"
                  className={cn(fieldClass, 'pr-16', errors.expectedQty && 'border-red-300')}
                />
                {selectedProduct && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">{selectedProduct.unit}s</span>
                )}
              </div>
              {errors.expectedQty && <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.expectedQty}</p>}
            </div>

            <div>
              <label className={labelClass}>Damaged Quantity <span className="text-slate-400 font-normal normal-case">(optional)</span></label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={damagedQty}
                  onChange={(e) => setDamagedQty(e.target.value)}
                  placeholder="0"
                  className={fieldClass}
                />
                {selectedProduct && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">{selectedProduct.unit}s</span>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>Date Received *</label>
              <input
                type="date"
                value={dateReceived}
                onChange={(e) => { setDateReceived(e.target.value); setErrors(prev => ({ ...prev, date: '' })) }}
                className={cn(fieldClass, errors.date && 'border-red-300')}
              />
              {errors.date && <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.date}</p>}
            </div>

            <div>
              <label className={labelClass}>Cost per Unit <span className="text-slate-400 font-normal normal-case">(optional)</span></label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(e.target.value)}
                placeholder="0.00"
                className={fieldClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Batch Note <span className="text-slate-400 font-normal normal-case">(optional)</span></label>
              <input
                type="text"
                value={batchNote}
                onChange={(e) => setBatchNote(e.target.value)}
                placeholder="e.g. Morning delivery, slightly bruised batch"
                className={fieldClass}
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* ── SAVE BUTTON ────────────────────────────────────── */}
      {step === 'po-checklist' && (
        <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-100">
          <button
            onClick={handleSubmitPO}
            disabled={!poHasReceived}
            className={cn(
              'px-5 py-2 rounded-lg text-sm font-semibold transition-colors',
              poHasReceived
                ? 'bg-slate-800 text-white hover:bg-slate-700'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            )}
          >
            Confirm Delivery ({poReceivedCount} item{poReceivedCount !== 1 ? 's' : ''})
          </button>
          <p className="text-[10px] text-slate-400 hidden sm:block">
            Updates {selectedPO!.order_id} status
          </p>
        </div>
      )}

      {step === 'walk-in' && (
        <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-100">
          <button
            onClick={handleSubmitWalkIn}
            className="px-5 py-2 rounded-lg bg-slate-800 text-sm font-semibold text-black hover:bg-slate-700 transition-colors"
          >
            Save Entry
          </button>
          <p className="text-[10px] text-slate-400 hidden sm:block">Product clears after save for fast entry</p>
        </div>
      )}
    </div>
  )
}

// ─── Import Preview (Smart: creates new products) ───────

function ImportPreview({
  rows,
  onConfirm,
  onCancel,
  onUpdateRow,
  onUpdateDamaged,
  onToggleSelect,
  onSelectAll,
}: {
  rows: ImportRow[]
  onConfirm: (rows: ImportRow[]) => void
  onCancel: () => void
  onUpdateRow: (index: number, data: Partial<NewProductData>) => void
  onUpdateDamaged: (index: number, value: number) => void
  onToggleSelect: (index: number) => void
  onSelectAll: (selected: boolean) => void
}) {
  const matched = rows.filter(r => r.matchedProduct)
  const unmatched = rows.filter(r => !r.matchedProduct)
  const selectedCount = unmatched.filter(r => r.selected).length
  const allSelected = unmatched.length > 0 && selectedCount === unmatched.length
  const [expandedNew, setExpandedNew] = useState<Set<number>>(new Set())

  const toggleExpandNew = (globalIndex: number) => {
    setExpandedNew(prev => {
      const next = new Set(prev)
      if (next.has(globalIndex)) next.delete(globalIndex)
      else next.add(globalIndex)
      return next
    })
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Sticky header — title + close, chips + confirm */}
      <div className="sticky top-0 z-10 bg-white px-5 py-3 border-b border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-slate-500" />
            <h3 className="text-sm font-semibold text-slate-800">Import Preview</h3>
            <span className="text-[10px] text-slate-400">{rows.length} rows</span>
          </div>
          <button
            onClick={onCancel}
            className="p-1 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Cancel import"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary chips + confirm button */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {matched.length > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span className="text-[11px] font-medium text-emerald-700">{matched.length} ready to import</span>
              </div>
            )}
            {unmatched.length > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200">
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                <span className="text-[11px] font-medium text-amber-700">{unmatched.length} new products</span>
              </div>
            )}
          </div>
          <button
            onClick={() => onConfirm(rows)}
            disabled={matched.length === 0 && selectedCount === 0}
            className={cn(
              'px-4 py-1.5 rounded-xl text-xs font-semibold text-white transition-colors',
              (matched.length === 0 && selectedCount === 0) ? 'bg-slate-300 cursor-not-allowed' : 'bg-slate-800 hover:bg-slate-700'
            )}
          >
            Confirm ({matched.length + selectedCount} items)
          </button>
        </div>
      </div>

      {/* ─── SCROLLABLE CONTENT ─────────────────────────────── */}
      <div className="px-5 py-4 space-y-5 max-h-[60vh] overflow-y-auto">

        {/* ─── MATCHED / READY TO IMPORT ─────────────────────── */}
        {matched.length > 0 && (
          <div>
            {/* Section header bar */}
            <div className="bg-slate-50 border border-slate-200 rounded-t-lg px-3 py-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Ready to Import</span>
              <span className="text-[10px] text-slate-400">{matched.length} items</span>
            </div>
            <div className="overflow-x-auto border border-t-0 border-slate-200 rounded-b-lg" style={{ WebkitOverflowScrolling: 'touch' }}>
              <table className="w-full" style={{ minWidth: 'max-content' }}>
                <thead>
                  <tr className="bg-green-50 border-b border-green-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">Code</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">Product</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">Unit</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-emerald-600 whitespace-nowrap">Qty</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-red-400 whitespace-nowrap">Damaged</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {matched.map((row, i) => {
                    const globalIndex = rows.indexOf(row)
                    return (
                      <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="px-3 py-1.5 text-[11px] font-mono text-slate-600">{row.matchedProduct?.code}</td>
                        <td className="px-3 py-1.5 text-[11px] text-slate-700">{row.matchedProduct?.name}</td>
                        <td className="px-3 py-1.5 text-[11px] text-slate-500 text-right">{row.matchedProduct?.unit}s</td>
                        <td className="px-3 py-1.5 text-[11px] text-slate-800 text-right tabular-nums font-medium">{row.quantity}</td>
                        <td className="px-3 py-1.5 text-right">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={row.damaged_quantity || ''}
                            onChange={(e) => onUpdateDamaged(globalIndex, parseFloat(e.target.value) || 0)}
                            className="w-16 px-1.5 py-1 text-[11px] text-right tabular-nums border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-300 bg-white ml-auto"
                            placeholder="0"
                          />
                        </td>
                        <td className="px-3 py-1.5 text-[11px] text-slate-500 text-right tabular-nums">{row.cost != null ? `$${row.cost.toFixed(2)}` : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {/* PO matching note */}
            <p className="text-[10px] text-slate-400 mt-1.5 pl-1">
              PO variance tracking not yet wired to Excel import — entries log as standalone deliveries.
            </p>
          </div>
        )}

        {/* ─── NEW / UNMATCHED PRODUCTS ──────────────────────── */}
        {unmatched.length > 0 && (
          <div>
            {/* Section header bar — same weight as Ready to Import */}
            <div className="bg-slate-50 border border-slate-200 rounded-t-lg px-3 py-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">New Products</span>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-slate-400">{unmatched.length} item{unmatched.length !== 1 ? 's' : ''}</span>
                <button
                  onClick={() => onSelectAll(!allSelected)}
                  className="text-[10px] font-medium text-slate-500 hover:text-slate-700 underline"
                >
                  {allSelected ? 'Deselect all' : 'Select all'}
                </button>
              </div>
            </div>
            <div className="border border-t-0 border-slate-200 rounded-b-lg overflow-hidden">
              {unmatched.map((row, i) => {
                const globalIndex = rows.indexOf(row)
                const isExpanded = expandedNew.has(globalIndex)
                return (
                  <div key={i} className={cn('border-b border-slate-100 last:border-b-0 transition-colors', row.selected ? 'bg-white' : 'bg-slate-50/40')}>
                    {/* Row header — always visible */}
                    <div className="flex items-center gap-3 px-3 py-2">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        onChange={() => onToggleSelect(globalIndex)}
                        className="w-3.5 h-3.5 rounded border-slate-300 text-slate-800 focus:ring-slate-500 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0 flex items-center gap-2">
                        <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded', row.selected ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500')}>
                          NEW
                        </span>
                        <span className="text-[11px] font-medium text-slate-700 truncate">
                          {row.newProductData.name || row.newProductData.code || '(unnamed)'}
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">Qty: {row.quantity}</span>
                        {row.cost != null && <span className="text-[10px] text-slate-400">${row.cost.toFixed(2)}</span>}
                      </div>
                      {row.selected && (
                        <button
                          type="button"
                          onClick={() => toggleExpandNew(globalIndex)}
                          className="text-[10px] text-slate-500 hover:text-slate-700 font-medium flex items-center gap-1"
                        >
                          {isExpanded ? 'Collapse' : 'Edit'}
                          <ChevronDown className={cn('w-3 h-3 transition-transform', isExpanded && 'rotate-180')} />
                        </button>
                      )}
                    </div>

                    {/* Expandable edit form */}
                    <AnimatePresence>
                      {row.selected && isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-3 pb-3 pt-1 border-t border-slate-100 bg-slate-50/30">
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                <div>
                                  <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-0.5">Code *</label>
                                  <input
                                    type="text"
                                    value={row.newProductData.code}
                                    onChange={(e) => onUpdateRow(globalIndex, { code: e.target.value })}
                                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-slate-200"
                                    placeholder="VEG001"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-0.5">Name *</label>
                                  <input
                                    type="text"
                                    value={row.newProductData.name}
                                    onChange={(e) => onUpdateRow(globalIndex, { name: e.target.value })}
                                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-slate-200"
                                    placeholder="Cabbage"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-0.5">Category</label>
                                  <select
                                    value={row.newProductData.category}
                                    onChange={(e) => onUpdateRow(globalIndex, { category: e.target.value as Product['category'] })}
                                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-slate-200 bg-white"
                                  >
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-0.5">Unit</label>
                                  <select
                                    value={row.newProductData.unit}
                                    onChange={(e) => onUpdateRow(globalIndex, { unit: e.target.value as Product['unit'] })}
                                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-slate-200 bg-white"
                                  >
                                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-0.5">Cost</label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={row.newProductData.cost_price ?? ''}
                                    onChange={(e) => onUpdateRow(globalIndex, { cost_price: e.target.value ? parseFloat(e.target.value) : null })}
                                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-slate-200"
                                    placeholder="0.00"
                                  />
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Receiving Tab ──────────────────────────────────────
export default function ReceivingTab() {
  const { t } = useLanguage()
  const { products, setProducts, stockIn, setStockIn, catalog, setCatalog, purchaseOrders, setPurchaseOrders } = useAppContext()
  const [importRows, setImportRows] = useState<ImportRow[] | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)


  // ─── Derived data ─────────────────────────────────────

  // ─── Actions ──────────────────────────────────────────

  const handleSaveEntry = (data: Omit<StockInEntry, 'id' | 'created_at'>) => {
    setStockIn(prev => [...prev, { ...data, id: generateId(), created_at: nowIso() }])

  }

  // ─── PO status recompute ──────────────────────────────
  // Given a PO and the full stockIn list, sum received qty per PO line
  // (matching by product code) and decide the new status.
  const recomputePOStatus = useCallback((po: PurchaseOrder, allEntries: StockInEntry[]): PurchaseOrder['status'] => {
    if (po.status === 'cancelled') return po.status
    // Total received per product code across all entries threaded to this PO.
    // delivery_id is set to the PO's order_id for the base entry, with -A/-B suffixes for follow-ups.
    const receivedByCode: Record<string, number> = {}
    allEntries.forEach(e => {
      const baseId = e.delivery_id.replace(/-[A-Z]$/, '')
      if (baseId !== po.order_id) return
      const product = products.find(p => p.id === e.product_id)
      if (!product) return
      receivedByCode[product.code] = (receivedByCode[product.code] || 0) + e.quantity
    })

    let anyReceived = false
    let allComplete = true
    for (const line of po.lines) {
      const received = receivedByCode[line.code] || 0
      if (received > 0) anyReceived = true
      if (received < line.quantity) allComplete = false
    }

    // Edge case: nothing at all received on this pass → leave unchanged.
    if (!anyReceived) return po.status
    return allComplete ? 'received' : 'partially_received'
  }, [products])

  // ─── Save PO-based receiving (one entry per line) ────
  const handleSavePOReceiving = useCallback((data: POSaveData) => {
    const { po, dateReceived, note, lines } = data
    const newEntries: StockInEntry[] = lines.map((line, idx) => {
      const poLine = po.lines[line.lineIndex]
      const productId = products.find(p => p.code === poLine.code)?.id || ''
      const expQty = poLine.quantity
      const status: StockInEntry['status'] = line.receivedQty >= expQty ? 'complete' : 'partial'
      return {
        id: generateId() + idx,
        product_id: productId,
        quantity: line.receivedQty,
        expected_qty: expQty,
        damaged_quantity: line.damagedQty,
        date_received: dateReceived,
        supplier: po.supplier,
        cost_per_unit: poLine.unit_cost,
        batch_note: note,
        delivery_id: po.order_id, // threads into existing delivery-grouping logic
        status,
        created_at: nowIso(),
      }
    }).filter(e => e.quantity > 0) // skip lines where nothing was received this pass

    setStockIn(prev => {
      const next = [...prev, ...newEntries]
      // Recompute PO status from the fully-updated entry list.
      // (Read of purchaseOrders happens outside the reducer to avoid nested updates.)
      const livePO = purchaseOrders.find(o => o.id === po.id)
      if (livePO && livePO.status !== 'cancelled') {
        const nextStatus = recomputePOStatus(livePO, next)
        if (nextStatus !== livePO.status) {
          setPurchaseOrders(prevOrders => prevOrders.map(o => o.id === po.id ? { ...o, status: nextStatus } : o))
        }
      }
      return next
    })

  }, [products, purchaseOrders, recomputePOStatus])

  const handleDeleteEntry = (id: string) => {
    setStockIn(prev => prev.filter(e => e.id !== id))
  }

  // ─── Import logic ─────────────────────────────────────

  const fuzzyMatchHeader = (header: string): string | null => {
    const h = String(header).toLowerCase().trim()
    if (/^(item\s*)?(code|sku|product\s*code|material\s*code)$/.test(h)) return 'code'
    if (/^(item\s*name|product\s*name|name|description|item)$/.test(h)) return 'name'
    if (/^(qty|quantity|qty\.|count|amount)$/.test(h)) return 'quantity'
    if (/^(date|received\s*date|date\s*received|delivery\s*date)$/.test(h)) return 'date'
    if (/^(supplier|vendor|from|source)$/.test(h)) return 'supplier'
    if (/^(cost|price|unit\s*cost|cost\s*per\s*unit|unit\s*price|cost\/unit|price\/unit|unit\/cost|rate)$/.test(h)) return 'cost'
    if (/^(note|notes|batch|batch\s*note|remark|comment)$/.test(h)) return 'note'
    if (/^(image|image_url|photo|picture|img)$/.test(h)) return 'image'
    if (/^(delivery|delivery_id|delivery\s*note|dn|ref|reference)$/.test(h)) return 'delivery_id'
    if (/^(status|delivery\s*status)$/.test(h)) return 'status'
    if (/^(damaged|damage|damaged\s*qty|damaged\s*quantity|rejected|broken|spoiled)$/.test(h)) return 'damaged'
    return null
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (evt) => {
      const data = evt.target?.result
      const wb = XLSX.read(data, { type: 'binary' })
      const ws = wb.Sheets[wb.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' })

      const rows: ImportRow[] = json.map((raw, idx) => {
        const normalized: Record<string, unknown> = {}
        Object.entries(raw).forEach(([key, val]) => {
          const matched = fuzzyMatchHeader(key)
          if (matched) normalized[matched] = val
        })

        let matchedProduct: Product | null = null
        const codeVal = String(normalized.code || '').trim().toUpperCase()
        const nameVal = String(normalized.name || '').trim().toLowerCase()

        if (codeVal) matchedProduct = products.find(p => p.code === codeVal) || null
        if (!matchedProduct && nameVal) matchedProduct = products.find(p => p.name.toLowerCase() === nameVal) || null

        const qtyRaw = normalized.quantity
        const qty = qtyRaw != null && qtyRaw !== '' ? parseFloat(String(qtyRaw)) : null

        let dateStr = todayStr()
        if (normalized.date) {
          const d = new Date(String(normalized.date))
          if (!isNaN(d.getTime())) dateStr = d.toISOString().slice(0, 10)
        }

        const costRaw = normalized.cost
        const cost = costRaw != null && costRaw !== '' ? parseFloat(String(costRaw)) : null

        const dmgRaw = normalized.damaged
        const dmg = dmgRaw != null && dmgRaw !== '' ? parseFloat(String(dmgRaw)) : 0

        const isNewProduct = !matchedProduct && !!qty && qty > 0

        const deliveryId = String(normalized.delivery_id || '').trim()
        const status = String(normalized.status || '').trim().toLowerCase()

        return {
          rowNum: idx + 2,
          raw,
          matchedProduct,
          quantity: qty && qty > 0 ? qty : null,
          damaged_quantity: dmg,
          date: dateStr,
          supplier: String(normalized.supplier || '').trim(),
          cost,
          note: String(normalized.note || '').trim(),
          delivery_id: deliveryId,
          status: (['complete', 'partial', 'pending'].includes(status) ? status : 'complete') as StockInEntry['status'],
          selected: isNewProduct, // auto-select new products
          newProductData: {
            code: codeVal || '',
            name: String(normalized.name || '').trim(),
            category: 'Vegetable' as Product['category'],
            unit: 'kg' as Product['unit'],
            supplier: String(normalized.supplier || '').trim(),
            cost_price: cost,
            sell_price: null,
            reorder_minimum: null,
            image_url: String(normalized.image || '').trim() || undefined,
          },
        }
      }).filter(r => r.quantity !== null) // Keep all rows with valid quantity

      setImportRows(rows)
    }
    reader.readAsBinaryString(file)
    e.target.value = ''
  }

  const handleConfirmImport = (allRows: ImportRow[]) => {
    const matched = allRows.filter(r => r.matchedProduct && r.quantity)
    const unmatched = allRows.filter(r => !r.matchedProduct && r.selected && r.quantity)

    // Step 1: Create new products
    const newProductIds: Record<number, string> = {} // rowNum -> new product id
    const newProducts: Product[] = unmatched.map(row => {
      const id = generateId()
      newProductIds[row.rowNum] = id
      return {
        id,
        code: row.newProductData.code || `NEW-${row.rowNum}`,
        name: row.newProductData.name || `Product ${row.rowNum}`,
        category: row.newProductData.category,
        unit: row.newProductData.unit,
        supplier: row.newProductData.supplier,
        cost_price: row.newProductData.cost_price ?? row.cost,
        sell_price: row.newProductData.sell_price,
        shelf_life_days: null,
        reorder_minimum: row.newProductData.reorder_minimum,
        image_url: row.newProductData.image_url,
        is_active: true,
        created_at: nowIso(),
        updated_at: nowIso(),
      }
    })

    if (newProducts.length > 0) {
      setProducts(prev => [...prev, ...newProducts])
    }

    // Step 1b: Create matching CatalogItems for new products
    if (newProducts.length > 0) {
      setCatalog(prev => {
        const next = [...prev]
        newProducts.forEach((product, idx) => {
          const row = unmatched[idx]
          const deliverySupplier = row.supplier || row.newProductData.supplier
          // Guard: skip if a catalog entry for this supplier + code already exists
          const existingIdx = next.findIndex(c => c.supplier === deliverySupplier && c.code === product.code)
          if (existingIdx >= 0) {
            next[existingIdx] = { ...next[existingIdx], name: product.name, category: product.category, unit: product.unit, cost_price: product.cost_price, linked_product_id: product.id, updated_at: nowIso() }
          } else {
            next.push({ id: generateId(), code: product.code, name: product.name, category: product.category, unit: product.unit, supplier: deliverySupplier, cost_price: product.cost_price, min_order_qty: null, safety_stock: null, notes: '', is_active: true, linked_product_id: product.id, created_at: nowIso(), updated_at: nowIso() })
          }
        })
        return next
      })
    }

    // Step 2: Create stock in entries for ALL items
    const newEntries: StockInEntry[] = [
      ...matched.map(row => ({
        id: generateId(),
        product_id: row.matchedProduct!.id,
        quantity: row.quantity!,
        expected_qty: row.quantity!,
        damaged_quantity: row.damaged_quantity,
        date_received: row.date,
        supplier: row.supplier || row.matchedProduct!.supplier,
        cost_per_unit: row.cost,
        batch_note: row.note,
        delivery_id: row.delivery_id || `DEL-${Date.now()}`,
        status: row.status,
        created_at: nowIso(),
      })),
      ...unmatched.map(row => ({
        id: generateId(),
        product_id: newProductIds[row.rowNum],
        quantity: row.quantity!,
        expected_qty: row.quantity!,
        damaged_quantity: row.damaged_quantity,
        date_received: row.date,
        supplier: row.supplier || row.newProductData.supplier,
        cost_per_unit: row.cost ?? row.newProductData.cost_price,
        batch_note: row.note,
        delivery_id: row.delivery_id || `DEL-${Date.now()}`,
        status: row.status,
        created_at: nowIso(),
      })),
    ]

    setStockIn(prev => [...prev, ...newEntries])
    setImportRows(null)

  }

  const handleUpdateImportRow = (index: number, data: Partial<NewProductData>) => {
    setImportRows(prev => {
      if (!prev) return prev
      const next = [...prev]
      next[index] = { ...next[index], newProductData: { ...next[index].newProductData, ...data } }
      return next
    })
  }

  const handleUpdateDamaged = (index: number, value: number) => {
    setImportRows(prev => {
      if (!prev) return prev
      const next = [...prev]
      next[index] = { ...next[index], damaged_quantity: Math.max(0, value) }
      return next
    })
  }

  const handleToggleSelect = (index: number) => {
    setImportRows(prev => {
      if (!prev) return prev
      const next = [...prev]
      next[index] = { ...next[index], selected: !next[index].selected }
      return next
    })
  }

  const handleSelectAll = (selected: boolean) => {
    setImportRows(prev => {
      if (!prev) return prev
      return prev.map(row => row.matchedProduct ? row : { ...row, selected })
    })
  }

  const getProduct = (id: string) => products.find(p => p.id === id)




  return (
    <div className="space-y-4">
      {/* ─── Log Delivery ─────────────────────────────────── */}
      {!importRows && (
        <StockInForm
          products={products}
          catalog={catalog}
          purchaseOrders={purchaseOrders}
          onSave={handleSaveEntry}
          onSavePO={handleSavePOReceiving}
          fileInputRef={fileInputRef}
          onFileSelect={handleFileUpload}
          t={t}
        />
      )}

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Import Preview — full focus mode */}
      <AnimatePresence>
        {importRows && (
          <ImportPreview
            rows={importRows}
            onConfirm={handleConfirmImport}
            onCancel={() => setImportRows(null)}
            onUpdateRow={handleUpdateImportRow}
            onUpdateDamaged={handleUpdateDamaged}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
