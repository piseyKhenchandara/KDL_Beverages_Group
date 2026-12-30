import { useState, useMemo, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  AlertTriangle,
  Package,
  CheckCircle,
} from 'lucide-react'
import { useAppContext, CatalogItem, PurchaseOrder } from '../context/ProductsContext'
import { useProcurement } from '../context/ProcurementContext'
import { useLanguage } from '../language/LanguageContext'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

// ─── Helpers ────────────────────────────────────────────

function getSupplierInitials(supplier: string): string {
  return supplier.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 3)
}

function generateOrderId(supplier: string, existingOrders: PurchaseOrder[]): string {
  const initials = getSupplierInitials(supplier)
  const existingForSupplier = existingOrders.filter(o => o.supplier === supplier)
  const seq = String(existingForSupplier.length + 1).padStart(3, '0')
  return `PO-${initials}-${seq}`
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

// ─── Orders Tab ─────────────────────────────────────────

export default function OrdersTab() {
  const { t } = useLanguage()
  const { catalog, purchaseOrders, setPurchaseOrders } = useAppContext()
  const { selectedSupplier, setSelectedSupplier } = useProcurement()
  const [expectedDate, setExpectedDate] = useState(todayStr())
  const [notes, setNotes] = useState('')

  // Line selection state: { [catalogItemId]: quantity }
  const [lineQuantities, setLineQuantities] = useState<Record<string, number>>({})
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [lastOrder, setLastOrder] = useState<{ id: string; supplier: string; total: number } | null>(null)

  // Derived
  const suppliers = useMemo(() => {
    const set = new Set(catalog.filter(c => c.is_active).map(c => c.supplier))
    return Array.from(set).sort()
  }, [catalog])

  // Auto-select Chip Mong supplier
  useEffect(() => {
    if (!selectedSupplier) {
      const chipMong = suppliers.find(s => s.toLowerCase().includes('chip mong'))
      if (chipMong) setSelectedSupplier(chipMong)
      else if (suppliers.length === 1) setSelectedSupplier(suppliers[0])
    }
  }, [selectedSupplier, suppliers, setSelectedSupplier])

  const activeItems = useMemo(() => {
    if (!selectedSupplier) return []
    return catalog.filter(c => c.supplier === selectedSupplier && c.is_active)
  }, [catalog, selectedSupplier])

  const selectedLines = useMemo(() => {
    return activeItems.filter(item => selectedItems.has(item.id) && (lineQuantities[item.id] || 0) > 0)
  }, [activeItems, selectedItems, lineQuantities])

  const totalCost = useMemo(() => {
    return selectedLines.reduce((sum, item) => {
      const qty = lineQuantities[item.id] || 0
      return sum + (item.cost_price || 0) * qty
    }, 0)
  }, [selectedLines, lineQuantities])

  // Handlers
  const handleToggleItem = useCallback((itemId: string) => {
    setSelectedItems(prev => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
        setLineQuantities(q => { const n = { ...q }; delete n[itemId]; return n })
      } else {
        next.add(itemId)
        const item = catalog.find(c => c.id === itemId)
        setLineQuantities(q => ({ ...q, [itemId]: item?.min_order_qty || 1 }))
      }
      return next
    })
  }, [catalog])

  const handleQuantityChange = useCallback((itemId: string, value: number) => {
    setLineQuantities(prev => ({ ...prev, [itemId]: Math.max(0, value) }))
  }, [])

  const handlePlaceOrder = () => {
    if (selectedLines.length === 0) return
    const now = new Date().toISOString()
    const order: PurchaseOrder = {
      id: generateId(),
      order_id: generateOrderId(selectedSupplier, purchaseOrders),
      supplier: selectedSupplier,
      lines: selectedLines.map(item => ({
        catalog_item_id: item.id,
        product_name: item.name,
        code: item.code,
        unit: item.unit,
        quantity: lineQuantities[item.id] || 0,
        unit_cost: item.cost_price,
        min_order_qty: item.min_order_qty,
      })),
      total_cost: totalCost,
      status: 'awaiting_delivery',
      order_date: todayStr(),
      expected_date: expectedDate || null,
      notes: notes.trim(),
      created_at: now,
    }
    setPurchaseOrders(prev => [...prev, order])
    localStorage.setItem('new-po-id', order.id)
    window.dispatchEvent(new Event('po-placed'))
    setLastOrder({ id: order.order_id, supplier: selectedSupplier, total: totalCost })
    setTimeout(() => setLastOrder(null), 5000)
    // Reset form
    setSelectedSupplier('')
    setSelectedItems(new Set())
    setLineQuantities({})
    setExpectedDate('')
    setNotes('')
  }

  const handleResetForm = () => {
    setSelectedSupplier('')
    setSelectedItems(new Set())
    setLineQuantities({})
    setExpectedDate('')
    setNotes('')
  }

  return (
    <div className="space-y-4">
      {/* ─── Success Toast ───────────────────────────────── */}
      <AnimatePresence>
        {lastOrder && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="flex items-center gap-3 bg-green-600 text-white px-5 py-3.5 rounded-xl shadow-lg">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold">{lastOrder.id} placed successfully</p>
              <p className="text-xs text-green-100">{lastOrder.supplier} · Est. ${lastOrder.total.toFixed(2)} · Go to <Link to="/procurement/receiving" className="underline font-semibold">Receiving</Link> to log delivery</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Place Order ─────────────────────────────────── */}
      <div className="space-y-4">
          {/* Supplier Picker */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-2">{t('selectSupplier')}</label>
            {suppliers.length === 0 ? (
              <p className="text-sm text-slate-400">{t('noSuppliersInCatalog')}</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {suppliers.map(s => {
                  const itemCount = catalog.filter(c => c.supplier === s && c.is_active).length
                  const isSelected = selectedSupplier === s
                  return (
                    <button
                      key={s}
                      onClick={() => { setSelectedSupplier(s); setSelectedItems(new Set()); setLineQuantities({}) }}
                      className={cn(
                        'p-4 rounded-xl border-2 text-left transition-all',
                        isSelected
                          ? 'border-slate-800 bg-slate-50 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Package className="w-4 h-4 text-slate-500" />
                        <span className="text-sm font-semibold text-slate-800">{s}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">{itemCount} {t('items')}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Catalog Items Table */}
          {selectedSupplier && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                <table className="w-full" style={{ minWidth: 'max-content' }}>
                  <thead>
                    <tr className="bg-green-50 border-b border-green-100">
                      <th className="text-left px-4 py-3 w-10" />
                      <th className="text-left px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('code')}</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('name')}</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('unit')}</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('costPerUnit')}</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('minOrder')}</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-black whitespace-nowrap">{t('quantity')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeItems.map(item => {
                      const isSelected = selectedItems.has(item.id)
                      const qty = lineQuantities[item.id] || 0
                      const belowMin = isSelected && item.min_order_qty != null && qty < item.min_order_qty
                      return (
                        <tr key={item.id} className={cn('border-b border-slate-100 hover:bg-slate-50/50 transition-colors', isSelected && 'bg-blue-50/30')}>
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleItem(item.id)}
                              className="w-4 h-4 rounded border-slate-300 text-slate-800 focus:ring-slate-500 cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700 font-mono">{item.code}</td>
                          <td className="px-4 py-3 text-xs text-slate-800">{item.name}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{item.unit}</td>
                          <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{item.cost_price != null ? `$${item.cost_price.toFixed(2)}` : '—'}</td>
                          <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{item.min_order_qty ?? '—'}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 justify-end">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={qty || ''}
                                onChange={(e) => handleQuantityChange(item.id, parseFloat(e.target.value) || 0)}
                                disabled={!isSelected}
                                className={cn(
                                  'w-20 px-2 py-1.5 text-xs text-right tabular-nums border rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-200 bg-white',
                                  !isSelected && 'opacity-40 cursor-not-allowed bg-slate-50'
                                )}
                                placeholder="0"
                              />
                              {belowMin && (
                                <div className="flex items-center gap-1 text-amber-600" title={`Below minimum of ${item.min_order_qty}`}>
                                  <AlertTriangle className="w-3 h-3" />
                                  <span className="text-[9px] font-medium whitespace-nowrap">{t('below')} {item.min_order_qty}</span>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Summary + Actions */}
          {selectedSupplier && selectedLines.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="bg-green-50 border border-green-100 rounded-xl p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">{t('expectedDeliveryDate')}</label>
                  <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 bg-white" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">{t('notes')}</label>
                  <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('optionalOrderNotes')} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 bg-white" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-green-200">
                <div>
                  <p className="text-xs text-slate-500">{selectedLines.length} {t('items')} {t('selected')}</p>
                  <p className="text-2xl font-bold text-green-700 tabular-nums">Est. ${totalCost.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleResetForm} className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-white transition-colors bg-white">
                    {t('reset')}
                  </button>
                  <button onClick={handlePlaceOrder} className="px-6 py-2.5 rounded-lg bg-green-600 text-sm font-bold text-white hover:bg-green-700 transition-colors shadow-sm">
                    {t('placeOrder')}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Empty state when supplier selected but no items */}
          {selectedSupplier && activeItems.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
              <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500">{t('noActiveCatalogItems')} {selectedSupplier}</p>
              <p className="text-xs text-slate-400 mt-1">{t('addItemsInCatalogFirst')}</p>
            </div>
          )}
        </div>
    </div>
  )
}
