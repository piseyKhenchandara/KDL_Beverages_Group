import { useState, useMemo, Fragment } from 'react'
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

export default function PaymentsPage() {
  const { t } = useLanguage()
  const { payments, setPayments, purchaseOrders } = useAppContext()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'unpaid' | 'paid'>('all')
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showRecordForm, setShowRecordForm] = useState<string | null>(null)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newSupplier, setNewSupplier] = useState('')
  const [newPo, setNewPo] = useState('')
  const [recordAmount, setRecordAmount] = useState('')
  const [recordDate, setRecordDate] = useState(todayStr())
  const [recordMethod, setRecordMethod] = useState<'cash' | 'bank_transfer' | 'other'>('cash')
  const [recordNote, setRecordNote] = useState('')

  const STATUS_LABELS: Record<string, string> = {
    unpaid: t('unpaid'),
    paid: t('paid'),
  }

  const METHOD_LABELS: Record<string, string> = {
    cash: t('cash'),
    bank_transfer: t('bankTransfer'),
    other: t('other'),
  }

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

  const allPayments = useMemo(() => {
    return [...payments, ...autoPopulatedPayments]
  }, [payments, autoPopulatedPayments])

  const summary = useMemo(() => {
    const incoming = allPayments.filter(p => p.direction === 'incoming')
    const outgoing = allPayments.filter(p => p.direction === 'outgoing')
    const totalIncoming = incoming.reduce((sum, p) => sum + p.amount, 0)
    const totalOutgoing = outgoing.reduce((sum, p) => sum + p.amount, 0)
    const totalIncomingPaid = incoming.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
    const totalOutgoingPaid = outgoing.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
    return { totalIncoming, totalOutgoing, totalIncomingPaid, totalOutgoingPaid }
  }, [allPayments])

  const filteredPayments = useMemo(() => {
    return allPayments.filter(p => {
      if (p.direction !== activeTab) return false
      if (search) {
        const q = search.toLowerCase()
        if (!p.party_name.toLowerCase().includes(q) && !p.related_order_code?.toLowerCase().includes(q)) return false
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (dateFrom && p.created_at.slice(0, 10) < dateFrom) return false
      if (dateTo && p.created_at.slice(0, 10) > dateTo) return false
      return true
    })
  }, [allPayments, activeTab, search, statusFilter, dateFrom, dateTo])

  const handleRecordPayment = (paymentId: string) => {
    const amount = parseFloat(recordAmount)
    if (isNaN(amount) || amount <= 0) return
    const isAuto = paymentId.startsWith('auto')
    if (isAuto) {
      const autoPayment = autoPopulatedPayments.find(p => p.id === paymentId)
      if (autoPayment) {
        const newPayment = { ...autoPayment, id: generateId(), payment_id: `PAY-${String(payments.length + 1).padStart(3, '0')}`, direction: 'outgoing' as const, amount_paid: amount, payment_date: recordDate, method: recordMethod, status: 'paid' as const, notes: recordNote }
        setPayments(prev => [...prev, newPayment])
      }
    } else {
      setPayments(prev => prev.map(p => {
        if (p.id !== paymentId) return p
        return { ...p, amount_paid: amount, payment_date: recordDate, method: recordMethod, status: 'paid', notes: recordNote || p.notes }
      }))
    }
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
        <h1 className="text-xl font-bold text-gray-900">{t('paymentsPageTitle')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('paymentsSubtitle')}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
        <button
          onClick={() => setActiveTab('incoming')}
          className={cn('text-left rounded-xl border p-4 transition-all', activeTab === 'incoming' ? 'border-emerald-300 bg-emerald-50 shadow-sm' : 'border-slate-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/50')}
        >
          <p className="text-[11px] text-slate-500 uppercase tracking-wide">{t('paymentSales')}</p>
          <p className="text-xl font-bold text-emerald-600 tabular-nums">${summary.totalIncoming.toFixed(2)}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">${summary.totalIncomingPaid.toFixed(2)} {t('totalCollected')}</p>
        </button>
        <button
          onClick={() => setActiveTab('outgoing')}
          className={cn('text-left rounded-xl border p-4 transition-all', activeTab === 'outgoing' ? 'border-red-300 bg-red-50 shadow-sm' : 'border-slate-200 bg-white hover:border-red-200 hover:bg-red-50/50')}
        >
          <p className="text-[11px] text-slate-500 uppercase tracking-wide">{t('paymentSupplier')}</p>
          <p className="text-xl font-bold text-red-600 tabular-nums">${summary.totalOutgoing.toFixed(2)}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">${summary.totalOutgoingPaid.toFixed(2)} {t('totalPaid')}</p>
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('incoming')}
            className={cn(
              'px-5 py-3 text-sm font-medium transition-colors relative',
              activeTab === 'incoming'
                ? 'text-emerald-700 bg-emerald-50/50'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            )}
          >
            {t('paymentSales')}
            {activeTab === 'incoming' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />}
          </button>
          <button
            onClick={() => setActiveTab('outgoing')}
            className={cn(
              'px-5 py-3 text-sm font-medium transition-colors relative',
              activeTab === 'outgoing'
                ? 'text-red-700 bg-red-50/50'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            )}
          >
            {t('paymentSupplier')}
            {activeTab === 'outgoing' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-100" />}
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 space-y-3 border-b border-slate-100">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder={activeTab === 'incoming' ? t('searchByCustomerOrOrderDots') : t('searchBySupplierOrPODots')} value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            </div>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            <span className="text-xs text-slate-400">{t('to')}</span>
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
            <p className="text-sm text-slate-500">{t('noPaymentsFoundGeneric')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-green-50 border-b border-green-100">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{activeTab === 'incoming' ? t('customer') : t('supplier')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{activeTab === 'incoming' ? t('order') : t('po')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('amount')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('paid')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('status')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('date')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('methodLabel')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap"></th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map(payment => {
                  const isAuto = payment.id.startsWith('auto')
                  const colSpan = 8
                  return (
                    <Fragment key={payment.id}>
                      <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="px-4 py-3 text-xs text-slate-700 pl-3">{payment.party_name}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 font-mono">{payment.related_order_code || '—'}</td>
                        <td className="px-4 py-3 text-xs text-slate-800 text-right tabular-nums">${payment.amount.toFixed(2)}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 text-right tabular-nums">{payment.payment_date || '—'}</td>
                        <td className="px-4 py-3"><span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border', STATUS_STYLES[payment.status])}>{STATUS_LABELS[payment.status]}</span></td>
                        <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">{payment.created_at.slice(0, 10)}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">{payment.method ? METHOD_LABELS[payment.method] : '—'}</td>
                        <td className="px-4 py-3 text-right">
                          {isAuto ? (
                            <button onClick={() => { setShowRecordForm(showRecordForm === payment.id ? null : payment.id); setRecordAmount(payment.amount.toString()); }} className="px-2 py-1 text-[10px] font-medium rounded border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"><Plus className="w-3 h-3 inline mr-0.5" />{t('track')}</button>
                          ) : payment.status === 'unpaid' ? (
                            <button onClick={() => { setShowRecordForm(showRecordForm === payment.id ? null : payment.id); setRecordAmount(payment.amount.toString()); }} className="px-2 py-1 text-[10px] font-medium rounded bg-green-600 text-white hover:bg-green-700 transition-colors">{t('markPaid')}</button>
                          ) : (
                            <span className="text-[10px] text-slate-400">{t('paid')}</span>
                          )}
                        </td>
                      </tr>
                      {showRecordForm === payment.id && (
                        <tr>
                          <td colSpan={colSpan} className="px-4 py-3 bg-green-50 border-b border-green-100">
                            <div className="flex flex-wrap items-end gap-3">
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">{t('amountRequired')}</label>
                                <input type="number" step="0.01" min="0" value={recordAmount} onChange={(e) => setRecordAmount(e.target.value)} className="w-28 px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200" placeholder="0.00" />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">{t('dateRequired')}</label>
                                <input type="date" value={recordDate} onChange={(e) => setRecordDate(e.target.value)} className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200" />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">{t('methodLabel')}</label>
                                <select value={recordMethod} onChange={(e) => setRecordMethod(e.target.value as 'cash' | 'bank_transfer' | 'other')} className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 bg-white">
                                  <option value="cash">{t('cash')}</option>
                                  <option value="bank_transfer">{t('bankTransfer')}</option>
                                  <option value="other">{t('other')}</option>
                                </select>
                              </div>
                              <div className="flex-1 min-w-[140px]">
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">{t('noteLabel')}</label>
                                <input type="text" value={recordNote} onChange={(e) => setRecordNote(e.target.value)} className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200" placeholder={t('optionalDots')} />
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => setShowRecordForm(null)} className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50">{t('cancel')}</button>
                                <button onClick={() => handleRecordPayment(payment.id)} className="px-3 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700">{t('savePayment')}</button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  )
}
