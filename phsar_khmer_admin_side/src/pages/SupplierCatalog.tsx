import { useState, useMemo, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Search,
  Upload,
  Download,
  X,
  Check,
  AlertTriangle,
  Package,
  FileSpreadsheet,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import { useAppContext, CatalogItem, Product } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'
import { exportSheet, downloadWorkbook, XLSXStyle } from '../lib/exportExcel'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

const CATEGORIES: Product['category'][] = ['Fruit', 'Vegetable', 'Milk', 'Dairy', 'Beverage', 'Snack']
const UNITS: Product['unit'][] = ['kg', 'piece', 'box', 'crate', 'carton', 'liter']

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

// ─── Types ──────────────────────────────────────────────

interface CatalogImportRow {
  rowNum: number
  raw: Record<string, unknown>
  code: string
  name: string
  category: Product['category']
  unit: Product['unit']
  cost: number | null
  minOrder: number | null
  safetyStock: number | null
  note: string
  selected: boolean
  matchType: 'new' | 'update'
  existingId?: string
}

// ─── Helpers ────────────────────────────────────────────

function fuzzyMatchHeader(header: string): string | null {
  const h = String(header).toLowerCase().trim()
  if (/^(item\s*)?(code|sku|product\s*code|material\s*code)$/.test(h)) return 'code'
  if (/^(item\s*name|product\s*name|name|description|item)$/.test(h)) return 'name'
  if (/^(cat|category|type|group)$/.test(h)) return 'category'
  if (/^(unit|uom|unit\s*of\s*measure)$/.test(h)) return 'unit'
  if (/^(cost|price|unit\s*cost|cost\s*per\s*unit|unit\s*price|rate|buy\s*price|purchase\s*price)$/.test(h)) return 'cost'
  if (/^(min\s*order|min\s*qty|minimum\s*order|moq|reorder\s*min|reorder\s*qty)$/.test(h)) return 'minOrder'
  if (/^(safety\s*stock|stock\s*min|minimum\s*stock|buffer\s*stock|reorder\s*point)$/.test(h)) return 'safetyStock'
  if (/^(note|notes|remark|comment|memo)$/.test(h)) return 'note'
  return null
}

function parseCategory(val: string): Product['category'] {
  const v = String(val).toLowerCase().trim()
  if (/fruit/.test(v)) return 'Fruit'
  if (/vegetable/.test(v)) return 'Vegetable'
  if (/milk/.test(v)) return 'Milk'
  if (/dairy/.test(v)) return 'Dairy'
  if (/beverage|drink/.test(v)) return 'Beverage'
  return 'Vegetable'
}

function parseUnit(val: string): Product['unit'] {
  const v = String(val).toLowerCase().trim()
  if (/kg|kilo/.test(v)) return 'kg'
  if (/piece|pc|each/.test(v)) return 'piece'
  if (/box/.test(v)) return 'box'
  if (/crate/.test(v)) return 'crate'
  if (/carton/.test(v)) return 'carton'
  if (/liter|ltr|l/.test(v)) return 'liter'
  return 'kg'
}

// ─── Drop Zone ─────────────────────────────────────────

function DropZone({ onFileSelect }: { onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    const dt = new DataTransfer()
    dt.items.add(file)
    if (inputRef.current) {
      inputRef.current.files = dt.files
      onFileSelect({ target: { files: dt.files } } as unknown as React.ChangeEvent<HTMLInputElement>)
    }
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        'w-36 h-36 rounded-full border-2 border-dashed mx-auto flex flex-col items-center justify-center cursor-pointer transition-all',
        dragOver ? 'border-blue-400 bg-blue-50 scale-110' : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50'
      )}
    >
      <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" onChange={onFileSelect} className="hidden" />
      <Upload className={cn('w-6 h-6 transition-colors', dragOver ? 'text-blue-500' : 'text-slate-400')} />
      <p className="text-[10px] text-slate-500 mt-1 font-medium">Upload file</p>
    </div>
  )
}

// ─── Import Preview ─────────────────────────────────────

function ImportPreview({
  rows,
  supplier,
  existingSuppliers,
  onConfirm,
  onCancel,
  onToggleRow,
  onSelectAll,
}: {
  rows: CatalogImportRow[]
  supplier: string
  existingSuppliers: string[]
  onConfirm: (supplier: string, rows: CatalogImportRow[]) => void
  onCancel: () => void
  onToggleRow: (index: number) => void
  onSelectAll: (selected: boolean) => void
}) {
  const newCount = rows.filter(r => r.matchType === 'new' && r.selected).length
  const updateCount = rows.filter(r => r.matchType === 'update' && r.selected).length
  const allSelected = rows.length > 0 && rows.every(r => r.selected)

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <FileSpreadsheet className="w-4 h-4 text-slate-500" />
        <h3 className="text-sm font-semibold text-slate-800">Import Preview</h3>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
          <span className="text-xs font-medium text-blue-700">{newCount} new</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          <span className="text-xs font-medium text-amber-700">{updateCount} updating</span>
        </div>
      </div>

      {/* Supplier selector */}
      <div>
        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Import for Supplier *</label>
        <select
          value={supplier}
          onChange={(e) => onConfirm(e.target.value, rows)}
          className="w-full max-w-xs px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white"
        >
          <option value="">Select supplier...</option>
          {existingSuppliers.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
          <option value="__new__">+ New supplier...</option>
        </select>
      </div>

      {/* Preview table */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full">
          <thead>
            <tr className="bg-green-50 border-b border-green-100">
              <th className="text-left px-3 py-2">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onSelectAll(!allSelected)}
                  className="w-4 h-4 rounded border-red-300 text-red-800 focus:ring-red-500 cursor-pointer"
                />
              </th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">Status</th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">Code</th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">Name</th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">Category</th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">Unit</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">Cost</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">Min Order</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={cn('border-b border-slate-100', row.selected ? '' : 'opacity-50')}>
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={row.selected}
                    onChange={() => onToggleRow(i)}
                    className="w-4 h-4 rounded border-slate-300 text-slate-800 focus:ring-slate-500 cursor-pointer"
                  />
                </td>
                <td className="px-3 py-2">
                  {row.matchType === 'update' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-700">UPDATE</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-700">NEW</span>
                  )}
                </td>
                <td className="px-3 py-2 text-xs text-slate-700 font-mono">{row.code || '—'}</td>
                <td className="px-3 py-2 text-xs text-slate-700">{row.name || '—'}</td>
                <td className="px-3 py-2 text-xs text-slate-600">{row.category}</td>
                <td className="px-3 py-2 text-xs text-slate-600">{row.unit}</td>
                <td className="px-3 py-2 text-xs text-slate-600 text-right tabular-nums">{row.cost != null ? `$${row.cost.toFixed(2)}` : '—'}</td>
                <td className="px-3 py-2 text-xs text-slate-600 text-right tabular-nums">{row.minOrder ?? '—'}</td>
                <td className="px-3 py-2 text-xs text-slate-600 text-right tabular-nums">{row.safetyStock ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
        <button
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => onConfirm(supplier, rows)}
          disabled={!supplier || supplier === ''}
          className={cn(
            'px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors',
            supplier ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-300 cursor-not-allowed'
          )}
        >
          Confirm Import ({newCount + updateCount} items)
        </button>
      </div>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────

export default function SupplierCatalog() {
  const { t } = useLanguage()
  const { catalog, setCatalog } = useAppContext()
  const [search, setSearch] = useState('')
  const [supplierFilter, setSupplierFilter] = useState('')
  const [showImport, setShowImport] = useState(false)
  const [importRows, setImportRows] = useState<CatalogImportRow[] | null>(null)
  const [importSupplier, setImportSupplier] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // New item form state
  const [newCode, setNewCode] = useState('')
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState<Product['category']>('Vegetable')
  const [newUnit, setNewUnit] = useState<Product['unit']>('kg')
  const [newSupplier, setNewSupplier] = useState('')
  const [newCost, setNewCost] = useState('')
  const [newMinOrder, setNewMinOrder] = useState('')
  const [newSafetyStock, setNewSafetyStock] = useState('')
  const [newNotes, setNewNotes] = useState('')

  // Derived
  const suppliers = useMemo(() => {
    const set = new Set(catalog.map(c => c.supplier))
    return Array.from(set).sort()
  }, [catalog])

  const filtered = useMemo(() => {
    let list = [...catalog]
    if (supplierFilter) list = list.filter(c => c.supplier === supplierFilter)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.supplier.toLowerCase().includes(q)
      )
    }
    return list.sort((a, b) => a.name.localeCompare(b.name))
  }, [catalog, search, supplierFilter])

  // Actions
  const handleAddItem = () => {
    if (!newCode.trim() || !newName.trim() || !newSupplier.trim()) return
    const now = new Date().toISOString()
    const item: CatalogItem = {
      id: generateId(),
      code: newCode.trim().toUpperCase(),
      name: newName.trim(),
      category: newCategory,
      unit: newUnit,
      supplier: newSupplier.trim(),
      cost_price: newCost ? parseFloat(newCost) : null,
      min_order_qty: newMinOrder ? parseFloat(newMinOrder) : null,
      safety_stock: newSafetyStock ? parseFloat(newSafetyStock) : null,
      notes: newNotes.trim(),
      is_active: true,
      created_at: now,
      updated_at: now,
    }
    setCatalog(prev => [...prev, item])
    setNewCode(''); setNewName(''); setNewSupplier(''); setNewCost(''); setNewMinOrder(''); setNewSafetyStock(''); setNewNotes('')
    setShowNewForm(false)
  }

  const handleToggleActive = (id: string) => {
    setCatalog(prev => prev.map(c => c.id === id ? { ...c, is_active: !c.is_active, updated_at: new Date().toISOString() } : c))
  }

  const handleDelete = (id: string) => {
    setCatalog(prev => prev.filter(c => c.id !== id))
  }

  // Import logic
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (evt) => {
      const data = evt.target?.result
      const wb = XLSX.read(data, { type: 'binary' })
      const ws = wb.Sheets[wb.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' })

      const rows: CatalogImportRow[] = json.map((raw, idx) => {
        const normalized: Record<string, unknown> = {}
        Object.entries(raw).forEach(([key, val]) => {
          const matched = fuzzyMatchHeader(key)
          if (matched) normalized[matched] = val
        })

        const code = String(normalized.code || '').trim().toUpperCase()
        const name = String(normalized.name || '').trim()
        const category = parseCategory(String(normalized.category || 'Vegetable'))
        const unit = parseUnit(String(normalized.unit || 'kg'))
        const costRaw = normalized.cost
        const cost = costRaw != null && costRaw !== '' ? parseFloat(String(costRaw)) : null
        const minRaw = normalized.minOrder
        const minOrder = minRaw != null && minRaw !== '' ? parseFloat(String(minRaw)) : null
        const safetyRaw = normalized.safetyStock
        const safetyStock = safetyRaw != null && safetyRaw !== '' ? parseFloat(String(safetyRaw)) : null
        const note = String(normalized.note || '').trim()

        // Check for existing match
        const existing = catalog.find(c =>
          c.code === code || c.name.toLowerCase() === name.toLowerCase()
        )
        const matchType: 'new' | 'update' = existing ? 'update' : 'new'

        return {
          rowNum: idx + 2,
          raw,
          code,
          name,
          category,
          unit,
          cost,
          minOrder,
          safetyStock,
          note,
          selected: true,
          matchType,
          existingId: existing?.id,
        }
      }).filter(r => r.code || r.name)

      setImportRows(rows)
      setShowImport(true)
    }
    reader.readAsBinaryString(file)
    e.target.value = ''
  }

  const handleConfirmImport = (supplier: string, rows: CatalogImportRow[]) => {
    if (!supplier) return
    const selectedRows = rows.filter(r => r.selected)
    const now = new Date().toISOString()

    setCatalog(prev => {
      const next = [...prev]
      selectedRows.forEach(row => {
        if (row.matchType === 'update' && row.existingId) {
          const idx = next.findIndex(c => c.id === row.existingId)
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              code: row.code,
              name: row.name,
              category: row.category,
              unit: row.unit,
              cost_price: row.cost,
              min_order_qty: row.minOrder,
              safety_stock: row.safetyStock,
              notes: row.note,
              supplier,
              is_active: true,
              updated_at: now,
            }
          }
        } else {
          next.push({
            id: generateId(),
            code: row.code,
            name: row.name,
            category: row.category,
            unit: row.unit,
            supplier,
            cost_price: row.cost,
            min_order_qty: row.minOrder,
            safety_stock: row.safetyStock,
            notes: row.note,
            is_active: true,
            created_at: now,
            updated_at: now,
          })
        }
      })
      return next
    })

    setImportRows(null)
    setShowImport(false)
    setImportSupplier('')
  }

  const handleToggleImportRow = (index: number) => {
    setImportRows(prev => {
      if (!prev) return prev
      const next = [...prev]
      next[index] = { ...next[index], selected: !next[index].selected }
      return next
    })
  }

  const handleSelectAllImport = (selected: boolean) => {
    setImportRows(prev => {
      if (!prev) return prev
      return prev.map(r => ({ ...r, selected }))
    })
  }

  const fieldClass = 'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-400 transition-all bg-white'
  const labelClass = 'block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5'

  return (
    <div className="space-y-4 overflow-x-hidden">
      {/* Import Preview Modal */}
      <AnimatePresence>
        {showImport && importRows && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <ImportPreview
              rows={importRows}
              supplier={importSupplier}
              existingSuppliers={suppliers}
              onConfirm={handleConfirmImport}
              onCancel={() => { setImportRows(null); setShowImport(false); setImportSupplier('') }}
              onToggleRow={handleToggleImportRow}
              onSelectAll={handleSelectAllImport}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t('searchByCodeOrName')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-400 transition-all"
            />
          </div>
          <select
            value={supplierFilter}
            onChange={(e) => setSupplierFilter(e.target.value)}
            className="px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white"
          >
            <option value="">{t('allSuppliers')}</option>
            {suppliers.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium transition-colors shadow-sm bg-green-600 text-white hover:bg-green-700"
          >
            <Download className="w-3.5 h-3.5" />
            Import Catalog
          </button>
          <button
            onClick={() => {
              const wb = XLSXStyle.utils.book_new()
              const ws = exportSheet('SUPPLIER CATALOG', ['Code', 'Name', 'Category', 'Unit', 'Supplier', 'Cost Price', 'Min Order', 'Safety Stock', 'Notes', 'Status'],
                filtered.map(c => [c.code, c.name, c.category, c.unit, c.supplier, c.cost_price ?? '', c.min_order_qty ?? '', c.safety_stock ?? '', c.notes, c.is_active ? 'Active' : 'Inactive']),
                { moneyCols: [5], subTitle: `${filtered.length} items`, colWidths: [10, 22, 12, 8, 14, 10, 10, 12, 20, 8] }
              )
              XLSXStyle.utils.book_append_sheet(wb, ws, 'Catalog')
              downloadWorkbook(wb, `Catalog_${new Date().toISOString().slice(0,10)}.xlsx`)
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium transition-colors shadow-sm bg-green-600 text-white hover:bg-green-700"
          >
            <Upload className="w-3.5 h-3.5" />
            Export Catalog
          </button>
          <button
            onClick={() => setShowNewForm(!showNewForm)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 text-[11px] font-semibold text-white hover:bg-slate-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            {t('newItem')}
          </button>
        </div>
      </div>

      {/* New Item Form */}
      <AnimatePresence>
        {showNewForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">{t('newCatalogItem')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>{t('code')} *</label>
                <input type="text" value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="e.g. VEG001" className={fieldClass} />
              </div>
              <div>
                <label className={labelClass}>{t('name')} *</label>
                <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Cabbage" className={fieldClass} />
              </div>
              <div>
                <label className={labelClass}>{t('supplier')} *</label>
                <input type="text" value={newSupplier} onChange={(e) => setNewSupplier(e.target.value)} placeholder="e.g. Local Farm" className={fieldClass} list="suppliers-list" />
                <datalist id="suppliers-list">
                  {suppliers.map(s => <option key={s} value={s} />)}
                </datalist>
              </div>
              <div>
                <label className={labelClass}>{t('category')}</label>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as Product['category'])} className={fieldClass}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('unit')}</label>
                <select value={newUnit} onChange={(e) => setNewUnit(e.target.value as Product['unit'])} className={fieldClass}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t('cost')}</label>
                <input type="number" step="0.01" min="0" value={newCost} onChange={(e) => setNewCost(e.target.value)} placeholder="0.00" className={fieldClass} />
              </div>
              <div>
                <label className={labelClass}>{t('minOrder')}</label>
                <input type="number" step="0.01" min="0" value={newMinOrder} onChange={(e) => setNewMinOrder(e.target.value)} placeholder="0" className={fieldClass} />
              </div>
              <div>
                <label className={labelClass}>{t('safety')}</label>
                <input type="number" step="0.01" min="0" value={newSafetyStock} onChange={(e) => setNewSafetyStock(e.target.value)} placeholder="0" className={fieldClass} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t('notes')}</label>
                <input type="text" value={newNotes} onChange={(e) => setNewNotes(e.target.value)} placeholder={t('optionalOrderNotes')} className={fieldClass} />
              </div>
            </div>
            <div className="flex items-center gap-3 mt-5 pt-4 border-t border-slate-100">
              <button onClick={handleAddItem} className="px-5 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold text-white hover:bg-slate-700 transition-colors">
                {t('addProduct')}
              </button>
              <button onClick={() => setShowNewForm(false)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                {t('cancel')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Catalog Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">{t('noProductsMatch')}</p>
            <p className="text-xs text-slate-400 mt-1">{t('addFirstProduct')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-green-50 border-b border-green-100">
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('code')}</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('name')}</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('category')}</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('unit')}</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('supplier')}</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('cost')}</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('minOrder')}</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('safety')}</th>
                  <th className="text-center px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black">{t('status')}</th>
                  <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className={cn('border-b border-slate-100 hover:bg-slate-50/50 transition-colors', !item.is_active && 'opacity-50')}>
                    <td className="px-4 py-3 text-xs text-slate-700 font-mono">{item.code}</td>
                    <td className="px-4 py-3 text-xs text-slate-800">{item.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{item.category}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{item.unit}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{item.supplier}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{item.cost_price != null ? `$${item.cost_price.toFixed(2)}` : '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{item.min_order_qty ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{item.safety_stock ?? '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleActive(item.id)}
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold',
                          item.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'
                        )}
                      >
                        {item.is_active ? '● Active' : '○ Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
