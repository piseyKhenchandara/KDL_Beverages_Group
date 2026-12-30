import { useState, useMemo } from 'react'
import {
  Search,
  DollarSign,
} from 'lucide-react'
import { useAppContext } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'
import { exportSheet, downloadWorkbook, XLSXStyle } from '../lib/exportExcel'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

export default function SalesPaymentsPage() {
  const { t } = useLanguage()
  const { payments } = useAppContext()
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('2026-08-08')
  const [dateTo, setDateTo] = useState('2026-08-12')

  // Only incoming payments (from customers) — every row is paid
  const incomingPayments = useMemo(() => {
    return payments.filter(p => p.direction === 'incoming' && p.status === 'paid')
  }, [payments])

  const summary = useMemo(() => {
    const total = incomingPayments.reduce((sum, p) => sum + p.amount, 0)
    return { total, count: incomingPayments.length }
  }, [incomingPayments])

  const filteredPayments = useMemo(() => {
    return incomingPayments.filter(p => {
      if (search) {
        const q = search.toLowerCase()
        if (!p.party_name.toLowerCase().includes(q) && !p.related_order_code?.toLowerCase().includes(q)) return false
      }
      if (dateFrom && p.created_at.slice(0, 10) < dateFrom) return false
      if (dateTo && p.created_at.slice(0, 10) > dateTo) return false
      return true
    })
  }, [incomingPayments, search, dateFrom, dateTo])

  return (
    <div className="space-y-4 overflow-x-hidden">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('payments')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t('moneyFromCustomers')}</p>
        </div>
        <button onClick={() => {
          const wb = XLSXStyle.utils.book_new()
          const ws = exportSheet('SALES PAYMENTS', ['Payment ID', 'Customer', 'Order', 'Amount', 'Method', 'Status', 'Date'],
            filteredPayments.map(p => [p.payment_id, p.party_name, p.related_order_code ?? '', p.amount, p.method ?? '', p.status, p.payment_date ?? '']),
            { moneyCols: [3], dateCols: [6], subTitle: `${filteredPayments.length} payments · Total $${filteredPayments.reduce((s,p)=>s+p.amount,0).toFixed(2)}`, colWidths: [14, 22, 16, 12, 14, 10, 14] }
          )
          XLSXStyle.utils.book_append_sheet(wb, ws, 'Payments')
          downloadWorkbook(wb, `Sales_Payments_${new Date().toISOString().slice(0,10)}.xlsx`)
        }} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          Export Excel
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-[11px] text-slate-500 uppercase tracking-wide">{t('totalCollected')}</p>
          <p className="text-xl font-bold text-emerald-600 tabular-nums">${summary.total.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-[11px] text-slate-500 uppercase tracking-wide">{t('ordersPaid')}</p>
          <p className="text-xl font-bold text-slate-700 tabular-nums">{summary.count}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Filters */}
        <div className="p-4 space-y-3 border-b border-slate-100">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder={t('searchByCustomerOrOrder')} value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            </div>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            <span className="text-xs text-slate-400">{t('to')}</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
        </div>

        {/* Table */}
        {filteredPayments.length === 0 ? (
          <div className="py-12 text-center">
            <DollarSign className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">{t('noPaymentsFound')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-green-50 border-b border-green-100">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('customer')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('order')}</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('amount')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('status')}</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('date')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map(payment => (
                  <tr key={payment.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="px-4 py-3 text-xs text-slate-700 pl-3">{payment.party_name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono">{payment.related_order_code || '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-800 text-right tabular-nums">${payment.amount.toFixed(2)}</td>
                    <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200">{t('paid')}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">{payment.created_at.slice(0, 10)}</td>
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
