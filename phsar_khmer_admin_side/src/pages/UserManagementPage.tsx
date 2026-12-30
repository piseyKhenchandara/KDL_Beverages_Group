import { useState } from 'react'
import { Plus, Edit3, Trash2, Shield, Users, Package, X, Check } from 'lucide-react'
import { useLanguage } from '../language/LanguageContext'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

type UserRole = 'super_admin' | 'sales_admin' | 'stock_admin'

interface UserAccount {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  createdAt: string
}

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  sales_admin: 'Sales Admin',
  stock_admin: 'Stock Admin',
}

const ROLE_COLORS: Record<UserRole, string> = {
  super_admin: 'bg-purple-50 text-purple-700 border-purple-200',
  sales_admin: 'bg-blue-50 text-blue-700 border-blue-200',
  stock_admin: 'bg-amber-50 text-amber-700 border-amber-200',
}

const ROLE_ICONS: Record<UserRole, typeof Shield> = {
  super_admin: Shield,
  sales_admin: Users,
  stock_admin: Package,
}

const DEFAULT_USERS: UserAccount[] = [
  { id: '1', name: 'Super Admin', email: 'super@kdl.com', role: 'super_admin', isActive: true, createdAt: '2026-07-01T08:00:00Z' },
  { id: '2', name: 'Sales Admin', email: 'sales@kdl.com', role: 'sales_admin', isActive: true, createdAt: '2026-07-15T08:00:00Z' },
  { id: '3', name: 'Stock Admin', email: 'stock@kdl.com', role: 'stock_admin', isActive: true, createdAt: '2026-07-15T08:00:00Z' },
]

export default function UserManagementPage() {
  const { t } = useLanguage()
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('kdl_users')
    return saved ? JSON.parse(saved) : DEFAULT_USERS
  })
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<UserRole>('sales_admin')
  const [isActive, setIsActive] = useState(true)

  const saveUsers = (newUsers: UserAccount[]) => {
    setUsers(newUsers)
    localStorage.setItem('kdl_users', JSON.stringify(newUsers))
  }

  const resetForm = () => {
    setName('')
    setEmail('')
    setRole('sales_admin')
    setIsActive(true)
    setEditingUser(null)
    setShowForm(false)
  }

  const handleEdit = (user: UserAccount) => {
    setEditingUser(user)
    setName(user.name)
    setEmail(user.email)
    setRole(user.role)
    setIsActive(user.isActive)
    setShowForm(true)
  }

  const handleSubmit = () => {
    if (!name.trim() || !email.trim()) return
    if (editingUser) {
      const newUsers = users.map(u => u.id === editingUser.id ? { ...u, name, email, role, isActive } : u)
      saveUsers(newUsers)
    } else {
      const newUser: UserAccount = {
        id: Date.now().toString(36),
        name,
        email,
        role,
        isActive,
        createdAt: new Date().toISOString(),
      }
      saveUsers([...users, newUser])
    }
    resetForm()
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      saveUsers(users.filter(u => u.id !== id))
    }
  }

  return (
    <div className="space-y-4 overflow-x-hidden">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('userManagement')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t('manageAccounts')}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t('addUser')}
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-800">
              {editingUser ? t('editUser') : t('createUser')}
            </h3>
            <button onClick={resetForm} className="p-1 rounded hover:bg-slate-100">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1.5">{t('fullName')}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1.5">{t('emailLabel')}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@kdl.com" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1.5">{t('roleLabel')}</label>
              <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 bg-white">
                <option value="sales_admin">{t('roleSales')}</option>
                <option value="stock_admin">{t('roleStock')}</option>
                <option value="super_admin">{t('roleSuper')}</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1.5">{t('status')}</label>
              <button
                onClick={() => setIsActive(!isActive)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors w-full',
                  isActive ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500'
                )}
              >
                {isActive ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                {isActive ? t('active') : t('inactive')}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
            <button onClick={resetForm} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              {t('cancel')}
            </button>
            <button onClick={handleSubmit} className="px-4 py-2 rounded-xl bg-slate-800 text-sm font-semibold text-white hover:bg-slate-700 transition-colors">
              {editingUser ? t('saveChanges2') : t('createUserBtn')}
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-green-50 border-b border-green-100">
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('userCol')}</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('roleCol')}</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('status')}</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap">{t('createdCol')}</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-black whitespace-nowrap"></th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => {
                const RoleIcon = ROLE_ICONS[user.role]
                return (
                  <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                          <span className="text-sm font-semibold text-slate-600">{user.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{user.name}</p>
                          <p className="text-[11px] text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border', ROLE_COLORS[user.role])}>
                        <RoleIcon className="w-3 h-3" />
                        {user.role === 'super_admin' ? t('roleSuper') : user.role === 'sales_admin' ? t('roleSales') : t('roleStock')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full', user.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500')}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', user.isActive ? 'bg-emerald-500' : 'bg-slate-400')} />
                        {user.isActive ? t('active') : t('inactive')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">{user.createdAt.slice(0, 10)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleEdit(user)} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Edit">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
