import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  MapPin,
  Phone,
  Mail,
  X,
  Filter,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useLanguage } from '../language/LanguageContext'
import { exportSheet, downloadWorkbook, XLSXStyle } from '../lib/exportExcel'

// ─── Types ───────────────────────────────────────────────

interface Customer {
  id: number
  name: string
  phone: string
  email: string
  address: string
  totalOrders: number
  totalSpent: number
  createdAt: string
  isActive: boolean
}

// ─── Mock Data ───────────────────────────────────────────

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 1, name: 'រីលក្ខណ៍', phone: '+254 712 345 678', email: 'rinn@gmail.com', address: '123 Moi Ave, Nairobi', totalOrders: 12, totalSpent: 420, createdAt: '2024-01-15', isActive: true },
  { id: 2, name: 'ឃួន សុម៉ាលី', phone: '+254 723 456 789', email: 'somaly@gmail.com', address: '456 Kenyatta Rd, Mombasa', totalOrders: 8, totalSpent: 310, createdAt: '2024-02-20', isActive: true },
  { id: 3, name: 'ហែម ស្រីពេជ្រ', phone: '+254 734 567 890', email: 'srey@gmail.com', address: '789 Kisumu Blvd, Kisumu', totalOrders: 15, totalSpent: 490, createdAt: '2024-01-05', isActive: false },
  { id: 4, name: 'ប៊ុន សុជាតិ', phone: '+254 745 678 901', email: 'bun@gmail.com', address: '321 Nyeri St, Nyeri', totalOrders: 5, totalSpent: 185, createdAt: '2024-03-10', isActive: true },
  { id: 5, name: 'នី សុភា', phone: '+254 756 789 012', email: 'ni@gmail.com', address: '654 Eldoret Ave, Eldoret', totalOrders: 20, totalSpent: 500, createdAt: '2023-11-25', isActive: true },
  { id: 6, name: 'សុខ វណ្ណា', phone: '+254 767 890 123', email: 'sok@gmail.com', address: '987 Thika Rd, Thika', totalOrders: 3, totalSpent: 120, createdAt: '2024-04-01', isActive: false },
  { id: 7, name: 'ចេង សុភ័ក្រ', phone: '+254 778 901 234', email: 'cheng@gmail.com', address: '159 Nakuru Rd, Nakuru', totalOrders: 10, totalSpent: 380, createdAt: '2024-02-14', isActive: true },
  { id: 8, name: 'ហួត រតនា', phone: '+254 789 012 345', email: 'huot@gmail.com', address: '753 Malindi Rd, Malindi', totalOrders: 7, totalSpent: 260, createdAt: '2024-03-22', isActive: true },
]

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function avatarUrl(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return `https://i.pravatar.cc/80?img=${(Math.abs(hash) % 70) + 1}`
}

// ─── Add Customer Modal ──────────────────────────────────

function AddCustomerModal({ onClose, onAdd, t }: { onClose: () => void; onAdd: (customer: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent' | 'createdAt' | 'isActive'>) => void; t: (key: string) => string }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name && phone && address) {
      onAdd({ name, phone, email, address })
      onClose()
    }
  }

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden pointer-events-auto">
          <div className="px-6 pt-5 pb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#16a34a]">{t('addCustomer')}</h3>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('nameRequired')}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('customerNamePlaceholder')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('phoneRequired')}</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('phonePlaceholder')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('email')}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('emailPlaceholder')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('addressRequired')}</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('addressPlaceholder')} />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-gray-500 hover:bg-slate-50 transition-colors">
                {t('cancel')}
              </button>
              <button type="submit"
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#16a34a] text-sm font-semibold text-white hover:bg-[#15803d] transition-colors">
                {t('addCustomer')}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </>
  )
}

// ─── Edit Customer Modal ─────────────────────────────────

function EditCustomerModal({ customer, onClose, onSave, t }: { customer: Customer; onClose: () => void; onSave: (updated: Customer) => void; t: (key: string) => string }) {
  const [name, setName] = useState(customer.name)
  const [phone, setPhone] = useState(customer.phone)
  const [email, setEmail] = useState(customer.email)
  const [address, setAddress] = useState(customer.address)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name && phone && address) {
      onSave({ ...customer, name, phone, email, address })
      onClose()
    }
  }

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden pointer-events-auto">
          <div className="px-6 pt-5 pb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#16a34a]">{t('editCustomer')}</h3>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('nameRequired')}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('customerNamePlaceholder')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('phoneRequired')}</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('phonePlaceholder')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('email')}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('emailPlaceholder')} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">{t('addressRequired')}</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a]"
                placeholder={t('addressPlaceholder')} />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-gray-500 hover:bg-slate-50 transition-colors">
                {t('cancel')}
              </button>
              <button type="submit"
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#16a34a] text-sm font-semibold text-white hover:bg-[#15803d] transition-colors">
                {t('saveChanges')}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </>
  )
}

// ─── Delete Confirmation Modal ───────────────────────────

function DeleteConfirmModal({ customerName, onClose, onConfirm, t }: { customerName: string; onClose: () => void; onConfirm: () => void; t: (key: string) => string }) {
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden pointer-events-auto">
          <div className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">{t('deleteCustomer')}</h3>
            <p className="text-sm text-gray-500 mb-6">
              {t('deleteCustomerConfirm').replace('{0}', customerName)}
            </p>
            <div className="flex items-center gap-2">
              <button onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-gray-500 hover:bg-slate-50 transition-colors">
                {t('cancel')}
              </button>
              <button onClick={onConfirm}
                className="flex-1 px-4 py-2.5 rounded-lg bg-green-600 text-sm font-semibold text-white hover:bg-green-700 transition-colors">
                {t('delete')}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}

// ─── Customers Page ──────────────────────────────────────

export default function CustomersPage() {
  const { t } = useLanguage()
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null)

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch = search === '' ||
      customer.name.toLowerCase().includes(search.toLowerCase()) ||
      customer.phone.includes(search) ||
      customer.address.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && customer.isActive) ||
      (statusFilter === 'inactive' && !customer.isActive)
    return matchesSearch && matchesStatus
  })

  // Pagination
  const totalPages = Math.ceil(filteredCustomers.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const paginatedCustomers = filteredCustomers.slice(startIndex, startIndex + pageSize)

  useEffect(() => {
    setCurrentPage(1)
  }, [search, statusFilter, pageSize])

  const handleAddCustomer = (newCustomer: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent' | 'createdAt' | 'isActive'>) => {
    const customer: Customer = {
      ...newCustomer,
      id: customers.length + 1,
      totalOrders: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString().split('T')[0],
      isActive: true,
    }
    setCustomers([customer, ...customers])
  }

  const handleSaveCustomer = (updated: Customer) => {
    setCustomers(customers.map(c => c.id === updated.id ? updated : c))
  }

  const handleDeleteCustomer = (id: number) => {
    setCustomers(customers.filter(c => c.id !== id))
    setDeletingCustomer(null)
  }

  const handleToggleActive = (id: number) => {
    setCustomers(customers.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c))
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('customers')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('manageCustomers')}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => {
            const wb = XLSXStyle.utils.book_new()
            const ws = exportSheet('CUSTOMER LIST', ['Name', 'Phone', 'Email', 'Address', 'Orders', 'Total Spent', 'Status', 'Member Since'],
              filteredCustomers.map(c => [c.name, c.phone, c.email, c.address, c.totalOrders, c.totalSpent, c.isActive ? 'Active' : 'Inactive', c.createdAt]),
              { moneyCols: [5], dateCols: [7], subTitle: `${filteredCustomers.length} customers`, colWidths: [22, 18, 24, 28, 8, 12, 10, 14] }
            )
            XLSXStyle.utils.book_append_sheet(wb, ws, 'Customers')
            downloadWorkbook(wb, `Customers_${new Date().toISOString().slice(0,10)}.xlsx`)
          }} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Export Excel
          </button>
          <button onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16a34a] text-sm font-semibold text-white hover:bg-[#15803d] transition-colors">
            <Plus className="w-4 h-4" />{t('addCustomer')}
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={t('searchCustomerPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a] transition-all"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {([
            { key: 'all', label: 'All', count: customers.length, color: 'bg-slate-500' },
            { key: 'active', label: 'Active', count: customers.filter(c => c.isActive).length, color: 'bg-emerald-500' },
            { key: 'inactive', label: 'Inactive', count: customers.filter(c => !c.isActive).length, color: 'bg-green-600' },
          ] as const).map((opt) => {
            const active = statusFilter === opt.key
            return (
              <button
                key={opt.key}
                onClick={() => setStatusFilter(opt.key as 'all' | 'active' | 'inactive')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
                  active
                    ? 'bg-[#16a34a] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-slate-200 hover:bg-slate-50 hover:text-gray-800'
                )}
              >
                {opt.label}
                <span className={cn(
                  'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-gray-500'
                )}>
                  {opt.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Customer List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="py-16 text-center">
            <Filter className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-600">No customers found</p>
            <p className="text-xs text-gray-400 mt-1">Try adjusting your search</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {paginatedCustomers.map((customer, i) => (
              <motion.div
                key={customer.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.03 }}
                className="px-4 py-4 border-b border-slate-100 last:border-0"
              >
                <div className={cn('flex items-center gap-4', !customer.isActive && 'opacity-60')}>
                  <img src={avatarUrl(customer.name)} alt={customer.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900">{customer.name}</p>
                      <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', customer.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500')}>
                        {customer.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className="text-[11px] text-gray-400 ml-auto font-medium">{customer.totalOrders} orders · Since {new Date(customer.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap text-[11px] text-gray-400">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{customer.phone}</span>
                      {customer.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{customer.email}</span>}
                      <span className="flex items-center gap-1 truncate"><MapPin className="w-3 h-3 flex-shrink-0" />{customer.address}</span>
                      <span className="text-[#16a34a] font-bold ml-auto text-xs">${customer.totalSpent.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => handleToggleActive(customer.id)}
                      className={cn('p-2 rounded-xl transition-colors', customer.isActive ? 'bg-amber-50 text-amber-500 hover:bg-amber-100 hover:text-amber-700' : 'bg-emerald-50 text-emerald-500 hover:bg-emerald-100 hover:text-emerald-700')}
                      title={customer.isActive ? 'Deactivate' : 'Activate'}>
                      {customer.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setEditingCustomer(customer)}
                      className="p-2 rounded-xl bg-blue-50 text-blue-500 hover:bg-blue-100 hover:text-blue-700 transition-colors" title="Edit">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeletingCustomer(customer)}
                      className="p-2 rounded-xl bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredCustomers.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">Show</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="px-2 py-1 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
            </select>
            <span className="text-xs text-gray-500">
              Showing {startIndex + 1}–{Math.min(startIndex + pageSize, filteredCustomers.length)} of {filteredCustomers.length} customers
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <span className="text-xs text-gray-600 min-w-[60px] text-center">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <AddCustomerModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddCustomer}
          t={t}
        />
      )}

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <EditCustomerModal
          customer={editingCustomer}
          onClose={() => setEditingCustomer(null)}
          onSave={handleSaveCustomer}
          t={t}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingCustomer && (
        <DeleteConfirmModal
          customerName={deletingCustomer.name}
          onClose={() => setDeletingCustomer(null)}
          onConfirm={() => handleDeleteCustomer(deletingCustomer.id)}
          t={t}
        />
      )}
    </div>
  )
}
