import { useState, useMemo } from 'react'
import {
  Search,
  DollarSign,
  Plus,
  X,
} from 'lucide-react'
import { useAppContext, Payment } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

const STATUS_STYLES: Record<string, string> = {
  unpaid: 'bg-red-50 text-red-700 border-red-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

const STATUS_LABELS: Record<string, string> = {
  unpaid: 'Unpaid',
  paid: 'Paid',
}

const METHOD_LABELS: Record<string, string> = {
  cash: 'Cash',
  bank_transfer: 'Bank Transfer',
  other: 'Other',
}

export default function SupplierPaymentsPage() {
  const { t } = useLanguage()
  const { payments, setPayments, purchaseOrders } = useAppContext()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'unpaid' | 'paid'>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showRecordForm, setShowRecordForm] = useState<string | null>(null)
  const [recordAmount, setRecordAmount] = useState('')
  const [recordDate, setRecordDate] = useState(todayStr())
  const [recordMethod, setRecordMethod] = useState<'cash' | 'bank_transfer' | 'other'>('cash')
  const [recordNote, setRecordNote] = useState('')

  const autoPopulatedPayments = useMemo(() => {
    const existing = new Set(payments.map(p => p.related_order_id).filter(Boolean))
    return purchaseOrders
      .filter(o => (o.status === 'received' || o.status === 'partially_received') && !existing.has(o.id))
      .map(o => ({
        id: `auto-${o.id}`,
        payment_id: '',
        direction: 'outgoing' as const,
        party_name: o.supplier,
        related_order_id: o.id,
        related_order_code: o.order_id,
        amount: o.total_cost,
        amount_paid: o.total_cost,
        payment_date: null,
        due_date: null,
        method: null,
        status: 'unpaid' as const,
        notes: '',
        created_at: o.created_at,
      }))
  }, [payments, purchaseOrders])

  // Only outgoing payments (to suppliers)
  const outgoingPayments = useMemo(() => {
    return [...payments.filter(p => p.direction === 'outgoing'), ...autoPopulatedPayments]
  }, [payments, autoPopulatedPayments])

  const summary = useMemo(() => {
    const total = outgoingPayments.reduce((sum, p) => sum + p.amount, 0)
    const totalPaid = outgoingPayments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
    return { total, totalPaid }
  }, [outgoingPayments])

  const filteredPayments = useMemo(() => {
    return outgoingPayments.filter(p => {
      if (search) {
        const q = search.toLowerCase()
        if (!p.party_name.toLowerCase().includes(q) && !p.related_order_code?.toLowerCase().includes(q)) return false
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (dateFrom && p.created_at.slice(0, 10) < dateFrom) return false
      if (dateTo && p.created_at.slice(0, 10) > dateTo) return false
      return true
    })
  }, [outgoingPayments, search, statusFilter, dateFrom, dateTo])

  const handleRecordPayment = (paymentId: string) => {
    const amount = parseFloat(recordAmount)
    if (isNaN(amount) || amount <= 0) return
    setPayments(prev => prev.map(p => {
      if (p.id !== paymentId) return p
      return { ...p, amount_paid: p.amount, payment_date: recordDate, method: recordMethod, status: 'paid', notes: recordNote || p.notes }
    }))
    setShowRecordForm(null)
    setRecordAmount('')
    setRecordDate(todayStr())
    setRecordMethod('cash')
    setRecordNote('')
  }

  const handleCreatePaymentFromAuto = (autoPayment: Payment) => {
    const newPayment: Payment = { ...autoPayment, id: generateId(), payment_id: `PAY-${String(payments.length + 1).padStart(3, '0')}`, direction: 'outgoing' }
    setPayments(prev => [...prev, newPayment])
  }

  const handleMarkPaid = (paymentId: string) => {
    setPayments(prev => prev.map(p => {
      if (p.id !== paymentId) return p
      return { ...p, status: 'paid', amount_paid: p.amount, payment_date: todayStr() }
    }))
  }

  return (
    <div className="space-y-4 overflow-x-hidden">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{t('payments')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('moneyToSuppliers')}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-[11px] text-slate-500 uppercase tracking-wide">{t('totalPayable')}</p>
          <p className="text-xl font-bold text-red-600 tabular-nums">${summary.total.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-[11px] text-slate-500 uppercase tracking-wide">{t('paid')}</p>
          <p className="text-xl font-bold text-emerald-600 tabular-nums">${summary.totalPaid.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Filters */}
        <div className="p-4 space-y-3 border-b border-slate-100">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder={t('searchBySupplierOrPO')} value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            </div>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            <span className="text-xs text-slate-400">to</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
          <div className="flex items-center gap-2">
            {(['all', 'unpaid', 'paid'] as const).map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} className={cn('px-3 py-1 rounded-full text-xs font-medium border transition-colors', statusFilter === s ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50')}>
                {s === 'all' ? t('all') : STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filteredPayments.length === 0 ? (
          <div className="py-12 text-center">
            <DollarSign className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No supplier payments found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-green-50 border-b border-green-100">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('supplier')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('po')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('amount')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('status')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('date')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap"></th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map(payment => {
                  const isAuto = payment.id.startsWith('auto')
                  return (
                    <tr key={payment.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3 text-xs text-slate-700 pl-3">{payment.party_name}</td>
                      <td className="px-4 py-3 text-xs text-slate-500 font-mono">{payment.related_order_code || '—'}</td>
                      <td className="px-4 py-3 text-xs text-slate-800 text-right tabular-nums">${payment.amount.toFixed(2)}</td>
                      <td className="px-4 py-3"><span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border', STATUS_STYLES[payment.status])}>{STATUS_LABELS[payment.status]}</span></td>
                      <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">{payment.created_at.slice(0, 10)}</td>
                      <td className="px-4 py-3 text-right">
                        {isAuto ? (
                          <button onClick={() => handleCreatePaymentFromAuto(payment)} className="px-2 py-1 text-[10px] font-medium rounded border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"><Plus className="w-3 h-3 inline mr-0.5" />{t('track')}</button>
                        ) : payment.status === 'unpaid' ? (
                          <button onClick={() => handleMarkPaid(payment.id)} className="px-2 py-1 text-[10px] font-medium rounded bg-slate-800 text-white hover:bg-slate-700 transition-colors">Mark Paid</button>
                        ) : (
                          <span className="text-[10px] text-slate-400">{payment.method ? METHOD_LABELS[payment.method] : 'Paid'}</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showRecordForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">Record Payment</h3>
            <button onClick={() => setShowRecordForm(null)} className="p-1 rounded hover:bg-slate-100"><X className="w-4 h-4 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Amount *</label>
              <input type="number" step="0.01" min="0" value={recordAmount} onChange={(e) => setRecordAmount(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Date *</label>
              <input type="date" value={recordDate} onChange={(e) => setRecordDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Method</label>
              <select value={recordMethod} onChange={(e) => setRecordMethod(e.target.value as 'cash' | 'bank_transfer' | 'other')} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white">
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Note</label>
              <input type="text" value={recordNote} onChange={(e) => setRecordNote(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" placeholder="Optional..." />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 mt-4">
            <button onClick={() => setShowRecordForm(null)} className="px-4 py-2 text-sm font-medium text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">Cancel</button>
            <button onClick={() => handleRecordPayment(showRecordForm)} className="px-4 py-2 text-sm font-semibold text-white bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">Save Payment</button>
          </div>
        </div>
      )}
    </div>
  )
}
