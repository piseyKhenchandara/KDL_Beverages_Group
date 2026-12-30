import { useState, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  X,
  Download,
  Upload,
  Edit3,
  Check,
  Camera,
  AlertCircle,
  ChevronUp,
  ChevronDown,
  Package,
  ToggleLeft,
  ToggleRight,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import * as XLSX from 'xlsx'
import { useProducts, Product } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'

type Category = Product['category']
type Unit = Product['unit']

const CATEGORIES: Category[] = ['Fruit', 'Vegetable', 'Milk', 'Dairy', 'Beverage', 'Snack']
const UNITS: Unit[] = ['kg', 'piece', 'box', 'crate', 'carton', 'liter']

type SortField = keyof Product
type SortDir = 'asc' | 'desc'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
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

// ─── Product Form (Add / Edit) ──────────────────────────

function ProductForm({
  product,
  existingCodes,
  onSave,
  onCancel,
}: {
  product: Product | null
  existingCodes: string[]
  onSave: (data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => void
  onCancel: () => void
}) {
  const isEdit = product !== null

  const [code, setCode] = useState(product?.code ?? '')
  const [name, setName] = useState(product?.name ?? '')
  const [category, setCategory] = useState<Category>(product?.category ?? 'Vegetable')
  const [unit, setUnit] = useState<Unit>(product?.unit ?? 'kg')
  const [supplier, setSupplier] = useState(product?.supplier ?? '')
  const [costPrice, setCostPrice] = useState(product?.cost_price?.toString() ?? '')
  const [sellPrice, setSellPrice] = useState(product?.sell_price?.toString() ?? '')
  const [shelfLife, setShelfLife] = useState(product?.shelf_life_days?.toString() ?? '')
  const [reorderMin, setReorderMin] = useState(product?.reorder_minimum?.toString() ?? '')
  const [isActive, setIsActive] = useState(product?.is_active ?? true)
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? '')

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert('Image must be under 2MB')
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      setImageUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const validate = (): boolean => {
    const e: Record<string, string> = {}
    const trimmedCode = code.trim().toUpperCase()
    if (!trimmedCode) e.code = 'Code is required'
    else if (!isEdit && existingCodes.includes(trimmedCode)) e.code = 'Code already exists'
    else if (isEdit && trimmedCode !== product?.code && existingCodes.includes(trimmedCode)) e.code = 'Code already exists'
    if (!name.trim()) e.name = 'Name is required'
    if (!category) e.category = 'Category is required'
    if (!unit) e.unit = 'Unit is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    onSave({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      category,
      unit,
      supplier: supplier.trim(),
      cost_price: costPrice ? parseFloat(costPrice) : null,
      sell_price: sellPrice ? parseFloat(sellPrice) : null,
      shelf_life_days: shelfLife ? parseInt(shelfLife) : null,
      reorder_minimum: reorderMin ? parseFloat(reorderMin) : null,
      image_url: imageUrl || undefined,
      is_active: isActive,
    })
    setSaved(true)
  }

  const fieldClass = 'w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-400 transition-all bg-white'
  const labelClass = 'block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
    >
      {/* Success banner */}
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
              <Check className="w-4 h-4" />
              <span className="text-sm font-medium">
                {isEdit ? 'Product updated successfully' : 'Product added successfully'}
              </span>
              <button
                onClick={onCancel}
                className="ml-auto text-xs font-semibold text-emerald-600 hover:text-emerald-800 underline"
              >
                Back to list
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-[10px] border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold text-slate-800">
            {isEdit ? 'Edit product' : 'Add new product'}
          </h3>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Product Image */}
          <div className="sm:col-span-2">
            <label className={labelClass}>Product Image</label>
            <div className="flex items-center gap-4">
              <div className={cn(
                'w-20 h-20 rounded-xl border-2 border-dashed flex items-center justify-center overflow-hidden flex-shrink-0',
                imageUrl ? 'border-slate-300' : 'border-slate-200 bg-slate-50'
              )}>
                {imageUrl ? (
                  <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Camera className="w-5 h-5 text-slate-400 mx-auto" />
                    <span className="text-[9px] text-slate-400 mt-0.5 block">Add photo</span>
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors">
                    <Camera className="w-3.5 h-3.5" />
                    {imageUrl ? 'Change photo' : 'Upload photo'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  {imageUrl && (
                    <button
                      onClick={() => setImageUrl('')}
                      className="px-3 py-2 rounded-xl border border-red-200 text-[11px] font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={imageUrl.startsWith('data:') ? '' : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste image URL..."
                  className={cn(fieldClass, 'text-xs')}
                />
              </div>
            </div>
          </div>

          {/* Code */}
          <div>
            <label className={labelClass}>Code *</label>
            <input
              type="text"
              value={code}
              onChange={(e) => { setCode(e.target.value); setErrors(prev => ({ ...prev, code: '' })) }}
              placeholder="e.g. VEG001"
              className={cn(fieldClass, errors.code && 'border-red-300 focus:ring-red-100 focus:border-red-200')}
            />
            {errors.code && (
              <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />{errors.code}
              </p>
            )}
          </div>

          {/* Name */}
          <div>
            <label className={labelClass}>Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setErrors(prev => ({ ...prev, name: '' })) }}
              placeholder="e.g. Cabbage"
              className={cn(fieldClass, errors.name && 'border-red-300 focus:ring-red-100 focus:border-red-200')}
            />
            {errors.name && (
              <p className="mt-1 text-[11px] text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />{errors.name}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className={labelClass}>Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className={fieldClass}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Unit */}
          <div>
            <label className={labelClass}>Unit *</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as Unit)}
              className={fieldClass}
            >
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>

          {/* Supplier */}
          <div>
            <label className={labelClass}>Supplier</label>
            <input
              type="text"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              placeholder="e.g. Chip Mong"
              className={fieldClass}
            />
          </div>

          {/* Cost Price */}
          <div>
            <label className={labelClass}>Cost Price</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              placeholder="0.00"
              className={fieldClass}
            />
          </div>

          {/* Sell Price */}
          <div>
            <label className={labelClass}>Sell Price</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              placeholder="0.00"
              className={fieldClass}
            />
          </div>

          {/* Shelf Life */}
          <div>
            <label className={labelClass}>Shelf Life (days)</label>
            <input
              type="number"
              min="0"
              value={shelfLife}
              onChange={(e) => setShelfLife(e.target.value)}
              placeholder="e.g. 7"
              className={fieldClass}
            />
          </div>

          {/* Reorder Minimum */}
          <div>
            <label className={labelClass}>Reorder Minimum</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={reorderMin}
              onChange={(e) => setReorderMin(e.target.value)}
              placeholder="e.g. 50"
              className={fieldClass}
            />
          </div>

          {/* Active toggle (edit mode) */}
          {isEdit && (
            <div className="sm:col-span-2">
              <label className={labelClass}>Status</label>
              <button
                onClick={() => setIsActive(!isActive)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                )}
              >
                {isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                {isActive ? 'Active' : 'Inactive'}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 mt-6 pt-5 border-t border-slate-100">
          <button
            onClick={onCancel}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
          >
            {isEdit ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Products Page ───────────────────────────────────────

export default function ProductsPage() {
  const { t } = useLanguage()
  const { products, setProducts, stockIn, stockCounts } = useProducts()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all')
  const [sortField, setSortField] = useState<SortField>('code')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [view, setView] = useState<'list' | 'add' | 'edit'>('list')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  // Read-only mode for Sales role (view stock only, no editing)
  const readOnly = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('role') === 'sales'

  // ─── Derived data ─────────────────────────────────────

  const filtered = useMemo(() => {
    let list = products
    if (categoryFilter !== 'all') list = list.filter(p => p.category === categoryFilter)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(p => p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))
    }
    list = [...list].sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      if (aVal == null && bVal == null) return 0
      if (aVal == null) return 1
      if (bVal == null) return -1
      if (typeof aVal === 'number' && typeof bVal === 'number') return sortDir === 'asc' ? aVal - bVal : bVal - aVal
      return sortDir === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal))
    })
    return list
  }, [products, search, categoryFilter, sortField, sortDir])

  // ─── Current Stock Calculation ─────────────────────────
  // Stock = total received (stockIn) - total sold/damaged (stockCount final_total deduction)
  const stockMap = useMemo(() => {
    const map: Record<string, number> = {}
    // Sum all stockIn quantities per product
    for (const entry of stockIn) {
      map[entry.product_id] = (map[entry.product_id] || 0) + entry.quantity
    }
    // Subtract stockCount deductions (sold + damaged + spoilage)
    for (const count of stockCounts) {
      const deducted = count.sold + count.damaged + count.spoilage_quantity + count.near_expiry
      map[count.product_id] = (map[count.product_id] || 0) - deducted
    }
    // Ensure no negative
    for (const key in map) {
      if (map[key] < 0) map[key] = 0
    }
    return map
  }, [stockIn, stockCounts])

  const existingCodes = products.map(p => p.code)

  // ─── Actions ──────────────────────────────────────────

  const handleSave = (data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => {
    if (editingProduct) {
      setProducts(prev => prev.map(p =>
        p.id === editingProduct.id ? { ...p, ...data, updated_at: nowIso() } : p
      ))
    } else {
      setProducts(prev => [...prev, {
        ...data,
        id: generateId(),
        created_at: nowIso(),
        updated_at: nowIso(),
      }])
    }
    setEditingProduct(null)
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setView('edit')
  }

  const handleCancel = () => {
    setView('list')
    setEditingProduct(null)
  }

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronUp className="w-3 h-3 text-slate-300" />
    return sortDir === 'asc'
      ? <ChevronUp className="w-3 h-3 text-slate-600" />
      : <ChevronDown className="w-3 h-3 text-slate-600" />
  }

  // ─── Export to Excel ──────────────────────────────────

  const handleExport = () => {
    const rows = [
      ['Code', 'Name', 'Category', 'Unit', 'Supplier', 'Cost Price', 'Sell Price', 'Shelf Life (days)', 'Reorder Minimum', 'Active', 'Created', 'Updated'],
      ...products.map(p => [
        p.code, p.name, p.category, p.unit, p.supplier || '',
        p.cost_price ?? '', p.sell_price ?? '', p.shelf_life_days ?? '',
        p.reorder_minimum ?? '', p.is_active ? 'Yes' : 'No',
        p.created_at.slice(0, 10), p.updated_at.slice(0, 10),
      ]),
    ]
    const ws = XLSX.utils.aoa_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Products')
    XLSX.writeFile(wb, `Products_Export_${todayStr()}.xlsx`)
  }

  // ─── Category colors ──────────────────────────────────

  const catColor = (cat: Category) => {
    const map: Record<string, string> = {
      Fruit: '#F59E0B', Vegetable: '#16A34A', Milk: '#0EA5E9', Dairy: '#8B5CF6', Beverage: '#E11D48', Snack: '#D97706',
    }
    return map[cat] ?? '#64748B'
  }

  // ─── Import Excel ──────────────────────────────────────

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importPreview, setImportPreview] = useState<{
    newProducts: Array<Partial<Product> & { code: string; name: string }>
    duplicates: Array<{ code: string; name: string }>
    invalid: Array<{ row: number; reason: string }>
  } | null>(null)

  const fuzzyMatchHeader = (header: string): string | null => {
    const h = String(header).toLowerCase().trim()
    if (/^(item\s*)?(code|sku|product\s*code|material\s*code)$/.test(h)) return 'code'
    if (/^(item\s*name|product\s*name|name|description|item)$/.test(h)) return 'name'
    if (/^(category|type)$/.test(h)) return 'category'
    if (/^(unit|uom|measure)$/.test(h)) return 'unit'
    if (/^(supplier|vendor|from|source|manufacturer)$/.test(h)) return 'supplier'
    if (/^(cost|price|cost_price|cost\s*price|unit\s*cost|buy\s*price|purchase\s*price)$/.test(h)) return 'cost_price'
    if (/^(sell|sell_price|sale\s*price|retail\s*price|selling\s*price)$/.test(h)) return 'sell_price'
    if (/^(shelf|expir|durab|shelf\s*life|expiry|days)$/.test(h)) return 'shelf_life_days'
    if (/^(reorder|min|minimum|reorder_min|reorder\s*minimum)$/.test(h)) return 'reorder_minimum'
    if (/^(image|image_url|photo|picture|img)$/.test(h)) return 'image_url'
    return null
  }

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (evt) => {
      const data = evt.target?.result
      const wb = XLSX.read(data, { type: 'binary' })
      const ws = wb.Sheets[wb.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' })

      const newProducts: Array<Partial<Product> & { code: string; name: string }> = []
      const duplicates: Array<{ code: string; name: string }> = []
      const invalid: Array<{ row: number; reason: string }> = []

      json.forEach((raw, idx) => {
        const normalized: Record<string, unknown> = {}
        Object.entries(raw).forEach(([key, val]) => {
          const matched = fuzzyMatchHeader(key)
          if (matched) normalized[matched] = val
        })

        const code = String(normalized.code || '').trim().toUpperCase()
        const name = String(normalized.name || '').trim()

        if (!code && !name) {
          invalid.push({ row: idx + 2, reason: 'Missing code and name' })
          return
        }

        const existing = products.find(p =>
          (code && p.code === code) || (name && p.name.toLowerCase() === name.toLowerCase())
        )

        if (existing) {
          duplicates.push({ code: code || existing.code, name: name || existing.name })
          return
        }

        const category = (CATEGORIES.includes(normalized.category as Category) ? normalized.category : 'Vegetable') as Category
        const unit = (UNITS.includes(normalized.unit as Unit) ? normalized.unit : 'kg') as Unit
        const costPrice = normalized.cost_price ? parseFloat(String(normalized.cost_price)) : null
        const sellPrice = normalized.sell_price ? parseFloat(String(normalized.sell_price)) : null
        const shelfLife = normalized.shelf_life_days ? parseInt(String(normalized.shelf_life_days)) : null
        const reorderMin = normalized.reorder_minimum ? parseFloat(String(normalized.reorder_minimum)) : null

        newProducts.push({
          code: code || `PRD-${newProducts.length + 1}`.padStart(6, '0'),
          name: name || code || `Product ${idx + 2}`,
          category,
          unit,
          supplier: String(normalized.supplier || '').trim(),
          cost_price: costPrice && !isNaN(costPrice) ? costPrice : null,
          sell_price: sellPrice && !isNaN(sellPrice) ? sellPrice : null,
          shelf_life_days: shelfLife && !isNaN(shelfLife) ? shelfLife : null,
          reorder_minimum: reorderMin && !isNaN(reorderMin) ? reorderMin : null,
          image_url: String(normalized.image_url || '').trim() || undefined,
          is_active: true,
        })
      })

      setImportPreview({ newProducts, duplicates, invalid })
    }
    reader.readAsBinaryString(file)
    e.target.value = ''
  }

  const handleConfirmImport = () => {
    if (!importPreview) return
    const newProds: Product[] = importPreview.newProducts.map((p, i) => ({
      ...p,
      id: generateId() + i,
      created_at: nowIso(),
      updated_at: nowIso(),
    })) as Product[]
    setProducts(prev => [...prev, ...newProds])
    setImportPreview(null)
  }

  // ─── Render ───────────────────────────────────────────

  return (
    <div className="space-y-4 overflow-x-hidden">
      {/* Import Preview Modal */}
      {importPreview && (
        <div className="bg-white rounded-[10px] border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-slate-500" />
              <h3 className="text-base font-semibold text-slate-800">Import Preview</h3>
            </div>
            <button onClick={() => setImportPreview(null)} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {importPreview.newProducts.length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-xs font-medium text-emerald-700">{importPreview.newProducts.length} new products</span>
              </div>
            )}
            {importPreview.duplicates.length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200">
                <XCircle className="w-3.5 h-3.5 text-amber-600" />
                <span className="text-xs font-medium text-amber-700">{importPreview.duplicates.length} duplicates (will skip)</span>
              </div>
            )}
            {importPreview.invalid.length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200">
                <XCircle className="w-3.5 h-3.5 text-red-600" />
                <span className="text-xs font-medium text-red-700">{importPreview.invalid.length} invalid rows</span>
              </div>
            )}
          </div>

          {/* New products table */}
          {importPreview.newProducts.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-2">New products to add</p>
              <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-60 overflow-y-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-green-50 border-b border-green-100 sticky top-0">
                      <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">{t('code')}</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">{t('name')}</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">{t('category')}</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">{t('unit')}</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">{t('supplier')}</th>
                      <th className="text-right px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">{t('cost')}</th>
                      <th className="text-right px-3 py-2 text-xs font-semibold text-black whitespace-nowrap">{t('sellPrice')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {importPreview.newProducts.slice(0, 50).map((p, i) => (
                      <tr key={i} className="border-b border-slate-100">
                        <td className="px-3 py-2 text-xs font-medium text-slate-700">{p.code}</td>
                        <td className="px-3 py-2 text-xs text-slate-700">{p.name}</td>
                        <td className="px-3 py-2 text-xs text-slate-600">{p.category}</td>
                        <td className="px-3 py-2 text-xs text-slate-600">{p.unit}</td>
                        <td className="px-3 py-2 text-xs text-slate-600">{p.supplier || '—'}</td>
                        <td className="px-3 py-2 text-xs text-slate-600 text-right">{p.cost_price != null ? `$${p.cost_price.toFixed(2)}` : '—'}</td>
                        <td className="px-3 py-2 text-xs text-slate-600 text-right">{p.sell_price != null ? `$${p.sell_price.toFixed(2)}` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {importPreview.newProducts.length > 50 && (
                  <p className="text-[10px] text-slate-400 text-center py-2">Showing 50 of {importPreview.newProducts.length} products</p>
                )}
              </div>
            </div>
          )}

          {/* Duplicates */}
          {importPreview.duplicates.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-amber-600 uppercase tracking-wide mb-2">Duplicates (will skip)</p>
              <div className="flex flex-wrap gap-2">
                {importPreview.duplicates.slice(0, 20).map((d, i) => (
                  <span key={i} className="px-2 py-1 text-[10px] bg-amber-50 border border-amber-200 rounded text-amber-700">{d.code} — {d.name}</span>
                ))}
                {importPreview.duplicates.length > 20 && (
                  <span className="px-2 py-1 text-[10px] text-slate-400">+{importPreview.duplicates.length - 20} more</span>
                )}
              </div>
            </div>
          )}

          {/* Invalid */}
          {importPreview.invalid.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-red-600 uppercase tracking-wide mb-2">Invalid rows</p>
              <div className="flex flex-wrap gap-2">
                {importPreview.invalid.map((inv, i) => (
                  <span key={i} className="px-2 py-1 text-[10px] bg-red-50 border border-red-200 rounded text-red-700">Row {inv.row}: {inv.reason}</span>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => setImportPreview(null)}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmImport}
              disabled={importPreview.newProducts.length === 0}
              className={cn(
                'flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors',
                importPreview.newProducts.length === 0 ? 'bg-slate-300 cursor-not-allowed' : 'bg-slate-800 hover:bg-slate-700'
              )}
            >
              Import {importPreview.newProducts.length} Products
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{readOnly ? t('stock') : t('products')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{readOnly ? t('viewStockLevels') : t('masterProductList')}</p>
        </div>
        {!readOnly && (
          <div className="flex items-center gap-2 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium transition-colors shadow-sm bg-green-600 text-white hover:bg-green-700"
            >
              <Download className="w-3.5 h-3.5" />
              Import Excel
            </button>
            <button
              onClick={handleExport}
              disabled={products.length === 0}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium transition-colors shadow-sm',
                products.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              )}
            >
              <Upload className="w-3.5 h-3.5" />
              Export Excel
            </button>
            <button
              onClick={() => setView('add')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 text-[11px] font-semibold text-white hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {t('addProduct')}
            </button>
          </div>
        )}
      </div>

      {/* Form view */}
      <AnimatePresence mode="wait">
        {(view === 'add' || view === 'edit') && (
          <ProductForm
            key={editingProduct?.id ?? 'new'}
            product={editingProduct}
            existingCodes={existingCodes}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}
      </AnimatePresence>

      {/* List view */}
      {view === 'list' && (
        <>
          {/* Filters */}
          <div className="bg-white rounded-[10px] border border-slate-200 p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={t('searchByCodeOrName')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-400 transition-all"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setCategoryFilter('all')}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-colors',
                  categoryFilter === 'all' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                )}
              >
                {t('all')} ({products.length})
              </button>
              {CATEGORIES.map(cat => {
                const count = products.filter(p => p.category === cat).length
                const key = cat.toLowerCase()
                return (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-colors',
                      categoryFilter === cat ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    )}
                  >
                    {t(key)} ({count})
                  </button>
                )
              })}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-[10px] border border-slate-200 overflow-hidden">
            {filtered.length === 0 ? (
              <div className="py-16 text-center">
                <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-500">
                  {products.length === 0 ? 'No products yet' : 'No products match your filters'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {products.length === 0 ? 'Add your first product to get started' : 'Try adjusting your search or filters'}
                </p>
                {products.length === 0 && (
                  <button
                    onClick={() => setView('add')}
                    className="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-white hover:bg-slate-700 transition-colors"
                  >
                    Add product
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-green-50 border-b border-green-100">
                      <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black w-12">{t('image')}</th>
                      {([
                        ['code', t('code')],
                        ['name', t('name')],
                        ['category', t('category')],
                        ['unit', t('unit')],
                        ['supplier', t('supplier')],
                        ['stock', t('stock')],
                        ['cost_price', t('cost')],
                        ['sell_price', t('sellPrice')],
                        ['reorder_minimum', t('reorderMinCol')],
                        ['is_active', t('status')],
                      ] as [SortField, string][]).map(([field, label]) => (
                        <th
                          key={field}
                          onClick={() => toggleSort(field)}
                          className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black cursor-pointer hover:text-gray-600 select-none"
                        >
                          <div className="flex items-center gap-1">
                            {label}
                            <SortIcon field={field} />
                          </div>
                        </th>
                      ))}
                      <th className="text-right px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-black"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((product) => (
                      <tr
                        key={product.id}
                        className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors cursor-pointer"
                        onClick={() => !readOnly && handleEdit(product)}
                      >
                        <td className="px-4 py-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                            {product.image_url ? (
                              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-4 h-4 text-slate-300" />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-slate-800 tabular-nums">{product.code}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{product.name}</td>
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: catColor(product.category) + '15', color: catColor(product.category) }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catColor(product.category) }} />
                            {product.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 tabular-nums">{product.unit === 'piece' ? t('piece') : product.unit === 'kg' ? t('kg') : product.unit}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{product.supplier || '—'}</td>
                        <td className="px-4 py-3 text-sm tabular-nums">
                          {(() => {
                            const stock = stockMap[product.id] ?? 0
                            const reorderMin = product.reorder_minimum ?? 0
                            const color = stock === 0 ? 'text-red-600 font-bold' : stock <= reorderMin ? 'text-amber-600 font-medium' : 'text-emerald-600 font-medium'
                            return <span className={color}>{stock} {product.unit}s</span>
                          })()}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700 tabular-nums">
                          {product.cost_price != null ? `$${product.cost_price.toFixed(2)}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700 tabular-nums">
                          {product.sell_price != null ? `$${product.sell_price.toFixed(2)}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 tabular-nums">
                          {product.reorder_minimum != null ? product.reorder_minimum : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {product.is_active ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                              Inactive
                            </span>
                          )}
                        </td>
                        {!readOnly && (
                          <td className="px-4 py-3 text-right">
                            <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer count */}
          {filtered.length > 0 && (
            <p className="text-[11px] text-slate-400 text-right tabular-nums">
              {filtered.length} of {products.length} products
            </p>
          )}
        </>
      )}
    </div>
  )
}
