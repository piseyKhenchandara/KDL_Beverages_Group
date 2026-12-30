import { createContext, useContext, useState, ReactNode } from 'react'

export type UserRole = 'super_admin' | 'sales_admin' | 'stock_admin'

export interface UserAccount {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  createdAt: string
}

interface AuthContextValue {
  currentUser: UserAccount | null
  users: UserAccount[]
  login: (email: string, password: string) => boolean
  logout: () => void
  addUser: (user: Omit<UserAccount, 'id' | 'createdAt'>) => void
  updateUser: (id: string, data: Partial<UserAccount>) => void
  deleteUser: (id: string) => void
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

// Default accounts
const DEFAULT_USERS: UserAccount[] = [
  { id: '1', name: 'Super Admin', email: 'super@kdl.com', role: 'super_admin', isActive: true, createdAt: '2026-07-01T08:00:00Z' },
  { id: '2', name: 'Sales Admin', email: 'sales@kdl.com', role: 'sales_admin', isActive: true, createdAt: '2026-07-15T08:00:00Z' },
  { id: '3', name: 'Stock Admin', email: 'stock@kdl.com', role: 'stock_admin', isActive: true, createdAt: '2026-07-15T08:00:00Z' },
]

// Simple password hash (in production, use proper auth)
const DEFAULT_PASSWORDS: Record<string, string> = {
  'super@kdl.com': 'super123',
  'sales@kdl.com': 'sales123',
  'stock@kdl.com': 'stock123',
}

// Role permissions
const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: ['*'], // everything
  sales_admin: [
    'sales.dashboard', 'sales.orders', 'sales.customers', 'sales.payments', 'sales.stock',
  ],
  stock_admin: [
    'inventory.products', 'inventory.stock_count', 'procurement.catalog', 'procurement.orders',
    'procurement.receiving', 'procurement.history', 'procurement.payments',
  ],
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('kdl_users')
    return saved ? JSON.parse(saved) : DEFAULT_USERS
  })
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('kdl_current_user')
    return saved ? JSON.parse(saved) : null
  })

  const saveUsers = (newUsers: UserAccount[]) => {
    setUsers(newUsers)
    localStorage.setItem('kdl_users', JSON.stringify(newUsers))
  }

  const login = (email: string, password: string): boolean => {
    const user = users.find(u => u.email === email && u.isActive)
    if (!user) return false

    // Check password
    const savedPasswords = JSON.parse(localStorage.getItem('kdl_passwords') || '{}') as Record<string, string>
    const passwords = { ...DEFAULT_PASSWORDS, ...savedPasswords }
    if (passwords[email] !== password) return false

    setCurrentUser(user)
    localStorage.setItem('kdl_current_user', JSON.stringify(user))
    return true
  }

  const logout = () => {
    setCurrentUser(null)
    localStorage.removeItem('kdl_current_user')
  }

  const addUser = (userData: Omit<UserAccount, 'id' | 'createdAt'>) => {
    const newUser: UserAccount = {
      ...userData,
      id: Date.now().toString(36),
      createdAt: new Date().toISOString(),
    }
    const newUsers = [...users, newUser]
    saveUsers(newUsers)
    // Set default password for new user
    const savedPasswords = JSON.parse(localStorage.getItem('kdl_passwords') || '{}') as Record<string, string>
    savedPasswords[userData.email] = 'kdl123' // default password
    localStorage.setItem('kdl_passwords', JSON.stringify(savedPasswords))
  }

  const updateUser = (id: string, data: Partial<UserAccount>) => {
    const newUsers = users.map(u => u.id === id ? { ...u, ...data } : u)
    saveUsers(newUsers)
    if (currentUser?.id === id) {
      const updated = { ...currentUser, ...data }
      setCurrentUser(updated)
      localStorage.setItem('kdl_current_user', JSON.stringify(updated))
    }
  }

  const deleteUser = (id: string) => {
    const newUsers = users.filter(u => u.id !== id)
    saveUsers(newUsers)
  }

  const hasPermission = (permission: string): boolean => {
    if (!currentUser) return false
    const permissions = ROLE_PERMISSIONS[currentUser.role] || []
    return permissions.includes('*') || permissions.includes(permission)
  }

  return (
    <AuthContext.Provider value={{ currentUser, users, login, logout, addUser, updateUser, deleteUser, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
