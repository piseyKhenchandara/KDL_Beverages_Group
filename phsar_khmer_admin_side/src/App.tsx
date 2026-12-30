import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom'
import { Menu, X, LayoutDashboard, Truck, Users, Package, PackagePlus, ClipboardCheck, ClipboardList, Clock, PackageOpen, Archive, ChevronDown, Receipt, DollarSign, Crown, Shield, BarChart3, Image as ImageIcon, Settings } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}
import Dashboard from './pages/Dashboard'
import OrdersPage from './pages/OrdersPage'
import CustomersPage from './pages/CustomersPage'
import ProductsPage from './pages/ProductsPage'
import StockCountPage from './pages/StockCountPage'
import CatalogPage from './pages/CatalogPage'
import ProcurementOrdersPage from './pages/ProcurementOrdersPage'
import ProcurementReceivingPage from './pages/ProcurementReceivingPage'
import ProcurementHistoryPage from './pages/ProcurementHistoryPage'
import SalesPaymentsPage from './pages/SalesPaymentsPage'
import SupplierPaymentsPage from './pages/SupplierPaymentsPage'
import BossDashboard from './pages/BossDashboard'
import StockDashboard from './pages/StockDashboard'
import UserManagementPage from './pages/UserManagementPage'
import BannersPage from './pages/BannersPage'
import SettingsPage from './pages/SettingsPage'
import { AppProvider, useAppContext } from './context/ProductsContext'
import { ProcurementProvider } from './context/ProcurementContext'
import { useLanguage } from './language/LanguageContext'
import LanguageSwitcher from './components/LanguageSwitcher'

function AppInner() {
  const { t } = useLanguage()
  const { purchaseOrders } = useAppContext()
  const [newOrderNotif, setNewOrderNotif] = useState(() => localStorage.getItem('new-po-notif') === 'true')
  const [sidebarOpen, setSidebarOpen] = useState(() => localStorage.getItem('sidebar-open') !== 'false')
  const [salesOpen, setSalesOpen] = useState(() => localStorage.getItem('sidebar-sales') !== 'false')
  const [procurementOpen, setProcurementOpen] = useState(() => localStorage.getItem('sidebar-procurement') !== 'false')
  const [inventoryOpen, setInventoryOpen] = useState(() => localStorage.getItem('sidebar-inventory') !== 'false')
  const location = useLocation()
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileDrawerOpen(false)
  }, [location.pathname])

  // Clear notif when visiting Receiving
  useEffect(() => {
    if (location.pathname === '/procurement/receiving') {
      setNewOrderNotif(false)
      localStorage.removeItem('new-po-notif')
    }
  }, [location.pathname])

  // Listen for new PO placed event
  useEffect(() => {
    const handler = () => {
      setNewOrderNotif(true)
      localStorage.setItem('new-po-notif', 'true')
    }
    window.addEventListener('po-placed', handler)
    return () => window.removeEventListener('po-placed', handler)
  }, [])

  const toggleSales = () => {
    setSalesOpen(prev => {
      const next = !prev
      localStorage.setItem('sidebar-sales', String(next))
      return next
    })
  }

  const toggleProcurement = () => {
    setProcurementOpen(prev => {
      const next = !prev
      localStorage.setItem('sidebar-procurement', String(next))
      return next
    })
  }
  const toggleInventory = () => {
    setInventoryOpen(prev => {
      const next = !prev
      localStorage.setItem('sidebar-inventory', String(next))
      return next
    })
  }
  const isActive = (path: string) => location.pathname === path

  return (
    <ProcurementProvider>
      <div className="min-h-screen bg-[#F1F5F9] overflow-x-hidden">
        <div className="flex min-w-0">

          {/* Mobile Drawer Overlay */}
          <AnimatePresence>
            {mobileDrawerOpen && (
              <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="fixed inset-0 z-[60] bg-black/40 lg:hidden" />
                <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="fixed left-0 top-0 bottom-0 z-[70] w-72 bg-white shadow-2xl overflow-y-auto lg:hidden">
                  <div className="flex items-center justify-between border-b border-gray-100 px-4 h-16">
                    <div className="flex items-center gap-2">
                      <img src="/company_logo.jpg" alt="ផ្សារខ្មែរ" className="h-8 w-auto object-contain" />
                      <span className="text-sm font-bold text-gray-900 leading-tight">ផ្សារខ្មែរ<br/><span className="text-[10px] font-medium text-gray-500">Phsar Khmer</span></span>
                    </div>
                    <button onClick={() => setMobileDrawerOpen(false)} className="p-2 rounded-xl hover:bg-gray-100">
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                  <nav className="p-2 space-y-1">
                    <Link to="/boss" className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-sm font-extrabold leading-tight whitespace-nowrap overflow-hidden ${location.pathname === '/boss' ? 'bg-amber-500 text-white' : 'text-gray-800 hover:bg-amber-50'}`}>
                      <Crown className="w-4 h-4 flex-shrink-0" /> {t('executiveOverview')}
                    </Link>
                    <Link to="/users" className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-sm font-extrabold leading-tight whitespace-nowrap overflow-hidden ${location.pathname === '/users' ? 'bg-green-600 text-white' : 'text-gray-800 hover:bg-gray-50'}`}>
                      <Shield className="w-4 h-4 flex-shrink-0" /> {t('superAdmin')}
                    </Link>
                    <div className="pt-3">
                      <span className="text-xs font-extrabold text-gray-600 uppercase tracking-wider px-3">{t('salesAdmin')}</span>
                      <Link to="/" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium mt-1 ${location.pathname === '/' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <LayoutDashboard className="w-3.5 h-3.5" />{t('dashboard')}
                      </Link>
                      <Link to="/orders" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/orders' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <Truck className="w-3.5 h-3.5" />{t('salesOrders')}
                      </Link>
                      <Link to="/customers" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/customers' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <Users className="w-3.5 h-3.5" />{t('customers')}
                      </Link>
                      <Link to="/sales-payments" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/sales-payments' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <DollarSign className="w-3.5 h-3.5" />{t('payments')}
                      </Link>
                      <Link to="/banners" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/banners' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <ImageIcon className="w-3.5 h-3.5" />{t('bannersNav')}
                      </Link>
                    </div>
                    <div className="pt-2">
                      <span className="text-xs font-extrabold text-gray-600 uppercase tracking-wider px-3">{t('stockAdmin')}</span>
                      <Link to="/stock-dashboard" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium mt-1 ${location.pathname === '/stock-dashboard' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <BarChart3 className="w-3.5 h-3.5" />{t('dashboard')}
                      </Link>
                      <Link to="/procurement/catalog" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/procurement/catalog' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <Package className="w-3.5 h-3.5" />{t('catalog')}
                      </Link>
                      <Link to="/procurement/orders" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/procurement/orders' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <ClipboardList className="w-3.5 h-3.5" />{t('orders')}
                      </Link>
                      <Link to="/procurement/receiving" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/procurement/receiving' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <PackagePlus className="w-3.5 h-3.5" />{t('receiving')}
                        {newOrderNotif && <span className="ml-auto w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />}
                      </Link>
                      <Link to="/stock-count" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/stock-count' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <ClipboardCheck className="w-3.5 h-3.5" />{t('stockCount')}
                      </Link>
                      <Link to="/products" className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${location.pathname === '/products' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <Package className="w-3.5 h-3.5" />{t('products')}
                      </Link>
                    </div>
                  </nav>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Desktop Sidebar */}
          <aside
            className={`hidden lg:flex flex-col justify-between min-h-screen bg-white border-r border-gray-200 fixed left-0 top-0 z-50 rounded-tr-2xl transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-72' : 'w-16'}`}
          >
            {/* Logo + Toggle */}
            <div className="flex items-center justify-between border-b border-gray-100 px-3 h-16">
              {sidebarOpen && (
                <div className="flex items-center gap-2">
                  <img
                    src="/company_logo.jpg"
                    alt="ផ្សារខ្មែរ"
                    className="h-10 w-auto object-contain rounded-full transition-all duration-300"
                  />
                  <span className="text-sm font-bold text-gray-900 leading-tight">ផ្សារខ្មែរ<br/><span className="text-[10px] font-medium text-gray-500">Phsar Khmer</span></span>
                </div>
              )}
              <button
                onClick={() => setSidebarOpen(prev => {
                  const next = !prev
                  localStorage.setItem('sidebar-open', String(next))
                  return next
                })}
                className="p-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white transition-colors ml-auto"
              >
                {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>

            {/* Navigation */}
            <nav
              className="flex-1 p-2 space-y-1 overflow-y-auto min-h-0"
              ref={el => {
                if (el) {
                  const savedScroll = localStorage.getItem('sidebar-scroll')
                  if (savedScroll) {
                    el.scrollTop = parseInt(savedScroll, 10)
                  }
                  el.onscroll = () => {
                    localStorage.setItem('sidebar-scroll', String(el.scrollTop))
                  }
                }
              }}
            >

              {/* Boss Dashboard - TOP */}
              {sidebarOpen && (
                <div className="pt-2">
                  <Link
                    to="/boss"
                    className={`flex items-center gap-2.5 px-4 py-1.5 rounded-full text-sm font-extrabold leading-tight whitespace-nowrap transition-colors border-2 ${isActive('/boss') ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'text-gray-800 border-gray-200 hover:bg-amber-50 hover:text-amber-700'}`}
                    title={t('executiveOverview')}>
                    <Crown className="w-4 h-4 flex-shrink-0" />
                    {t('executiveOverview')}
                  </Link>
                </div>
              )}
              {!sidebarOpen && (
                <div className="pt-2 flex justify-center">
                  <Link to="/boss" className={`flex items-center justify-center py-2.5 rounded-xl ${isActive('/boss') ? 'bg-amber-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`} title={t('executiveOverview')}><Crown className="w-5 h-5" /></Link>
                </div>
              )}

              {/* Boss */}
              {sidebarOpen && (
                <div className="pt-2">
                  <Link
                    to="/users"
                    className={`flex items-center gap-2.5 px-4 py-1.5 rounded-full text-sm font-extrabold leading-tight whitespace-nowrap transition-colors border-2 ${isActive('/users') ? 'bg-green-600 text-white border-green-600 shadow-sm' : 'text-gray-800 border-gray-200 hover:bg-gray-50 hover:text-gray-900'}`}
                    title={t('superAdmin')}
                  >
                    <Shield className="w-4 h-4 flex-shrink-0" />
                    {t('superAdmin')}
                  </Link>
                </div>
              )}
              {!sidebarOpen && (
                <div className="pt-2 flex justify-center">
                  <Link to="/users" className={`flex items-center justify-center py-2.5 rounded-xl ${isActive('/users') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`} title={t('superAdmin')}><Shield className="w-5 h-5" /></Link>
                </div>
              )}

              {/* Sales Admin Group */}
              {sidebarOpen && (
                <div className="pt-3 mx-2">
                  <div className="border border-gray-200 rounded-xl p-3">
                    <div className="mb-2">
                                          </div>
                    <button
                      onClick={toggleSales}
                      className="w-full flex items-center justify-between px-2 py-2 text-sm font-extrabold text-slate-800 uppercase tracking-widest hover:text-slate-900 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Receipt className="w-4 h-4" />
                        {t('salesAdmin')}
                      </span>
                      <ChevronDown className={cn('w-4 h-4 transition-transform', !salesOpen && '-rotate-90')} />
                    </button>
                    <div className={cn('space-y-0.5 ml-3 border-l border-gray-200 pl-2', !salesOpen && 'hidden')}>
                      <Link to="/" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('dashboard')}>
                        <LayoutDashboard className="w-3.5 h-3.5 flex-shrink-0" />{t('dashboard')}
                      </Link>
                      <Link to="/orders" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/orders') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('salesOrders')}>
                        <Truck className="w-3.5 h-3.5 flex-shrink-0" />{t('salesOrders')}
                      </Link>
                      <Link to="/customers" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/customers') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('customers')}>
                        <Users className="w-3.5 h-3.5 flex-shrink-0" />{t('customers')}
                      </Link>
                      <Link to="/sales-payments" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/sales-payments') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('payments')}>
                        <DollarSign className="w-3.5 h-3.5 flex-shrink-0" />{t('payments')}
                      </Link>
                      <Link to="/products?role=sales" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/products') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('stock')}>
                        <Package className="w-3.5 h-3.5 flex-shrink-0" />{t('stock')}
                      </Link>
                      <Link to="/banners" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/banners') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title="Banners">
                        <ImageIcon className="w-3.5 h-3.5 flex-shrink-0" />{t('bannersNav')}
                      </Link>
                    </div>
                  </div>
                </div>
              )}
              {!sidebarOpen && (
                <div className="pt-2 space-y-1">
                  <Link to="/" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/') ? 'bg-green-600 text-white' : ''}`} title="Dashboard"><LayoutDashboard className="w-5 h-5" /></Link>
                  <Link to="/orders" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/orders') ? 'bg-green-600 text-white' : ''}`} title="Sales Orders"><Truck className="w-5 h-5" /></Link>
                  <Link to="/customers" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/customers') ? 'bg-green-600 text-white' : ''}`} title="Customers"><Users className="w-5 h-5" /></Link>
                  <Link to="/sales-payments" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/sales-payments') ? 'bg-green-600 text-white' : ''}`} title="Payments"><DollarSign className="w-5 h-5" /></Link>
                  <Link to="/products?role=sales" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/products') ? 'bg-green-600 text-white' : ''}`} title="Stock"><Package className="w-5 h-5" /></Link>
                </div>
              )}

              {/* Stock Admin Group - Procurement + Inventory */}
              {sidebarOpen && (
                <div className="pt-3 mx-2">
                  <div className="border border-gray-200 rounded-xl p-3">
                    <div className="mb-2">
                      <span className="text-sm font-extrabold text-slate-800 uppercase tracking-widest">{t('stockAdmin')}</span>
                    </div>
                    <Link to="/stock-dashboard" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors mb-1 ${isActive('/stock-dashboard') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title="Stock Dashboard">
                      <BarChart3 className="w-3.5 h-3.5 flex-shrink-0" />{t('dashboard')}
                    </Link>

                    {/* Procurement */}
                    <button
                      onClick={toggleProcurement}
                      className="w-full flex items-center justify-between px-2 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <PackageOpen className="w-4 h-4" />
                        {t('procurement')}
                      </span>
                      <ChevronDown className={cn('w-4 h-4 transition-transform', !procurementOpen && '-rotate-90')} />
                    </button>
                    <div className={cn('space-y-0.5 ml-3 border-l border-gray-200 pl-2', !procurementOpen && 'hidden')}>
                      <Link to="/procurement/catalog" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/procurement/catalog') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('catalog')}>
                        <Package className="w-3.5 h-3.5 flex-shrink-0" />{t('catalog')}
                      </Link>
                      <Link to="/procurement/orders" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/procurement/orders') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('orders')}>
                        <ClipboardList className="w-3.5 h-3.5 flex-shrink-0" />{t('orders')}
                      </Link>
                      <Link to="/procurement/receiving" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/procurement/receiving') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('receiving')}>
                        <PackagePlus className="w-3.5 h-3.5 flex-shrink-0" />{t('receiving')}
                        {newOrderNotif && <span className="ml-auto w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />}
                      </Link>
                      <Link to="/procurement/history" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/procurement/history') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('history')}>
                        <Clock className="w-3.5 h-3.5 flex-shrink-0" />{t('history')}
                      </Link>
                      <Link to="/supplier-payments" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/supplier-payments') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('payments')}>
                        <DollarSign className="w-3.5 h-3.5 flex-shrink-0" />{t('payments')}
                      </Link>
                    </div>

                    {/* Inventory */}
                    <button
                      onClick={toggleInventory}
                      className="w-full flex items-center justify-between px-2 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors mt-1"
                    >
                      <span className="flex items-center gap-2">
                        <Archive className="w-4 h-4" />
                        {t('inventory')}
                      </span>
                      <ChevronDown className={cn('w-4 h-4 transition-transform', !inventoryOpen && '-rotate-90')} />
                    </button>
                    <div className={cn('space-y-0.5 ml-3 border-l border-gray-200 pl-2', !inventoryOpen && 'hidden')}>
                      <Link to="/stock-count" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/stock-count') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('stockCount')}>
                        <ClipboardCheck className="w-3.5 h-3.5 flex-shrink-0" />{t('stockCount')}
                      </Link>
                      <Link to="/products" className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-medium transition-colors ${isActive('/products') ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`} title={t('products')}>
                        <Package className="w-3.5 h-3.5 flex-shrink-0" />{t('products')}
                      </Link>
                    </div>
                  </div>
                </div>
              )}
              {!sidebarOpen && (
                <>
                  <div className="pt-2 space-y-1">
                    <Link to="/stock-dashboard" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/stock-dashboard') ? 'bg-green-600 text-white' : ''}`} title="Stock Dashboard"><BarChart3 className="w-5 h-5" /></Link>
                    <Link to="/procurement/catalog" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/procurement/catalog') ? 'bg-green-600 text-white' : ''}`} title="Catalog"><Package className="w-5 h-5" /></Link>
                    <Link to="/procurement/orders" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/procurement/orders') ? 'bg-green-600 text-white' : ''}`} title="Orders"><ClipboardList className="w-5 h-5" /></Link>
                    <Link to="/procurement/receiving" className={`relative flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/procurement/receiving') ? 'bg-green-600 text-white' : ''}`} title="Receiving">
                      <PackagePlus className="w-5 h-5" />
                      {newOrderNotif && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 border border-white" />}
                    </Link>
                    <Link to="/procurement/history" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/procurement/history') ? 'bg-green-600 text-white' : ''}`} title="History"><Clock className="w-5 h-5" /></Link>
                    <Link to="/supplier-payments" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/supplier-payments') ? 'bg-green-600 text-white' : ''}`} title="Payments"><DollarSign className="w-5 h-5" /></Link>
                  </div>
                  <div className="pt-2 space-y-1">
                    <Link to="/stock-count" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/stock-count') ? 'bg-green-600 text-white' : ''}`} title="Stock Count"><ClipboardCheck className="w-5 h-5" /></Link>
                    <Link to="/products" className={`flex items-center justify-center py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 ${isActive('/products') ? 'bg-green-600 text-white' : ''}`} title="Products"><Package className="w-5 h-5" /></Link>
                  </div>
                </>
              )}

            </nav>

            {/* Settings link */}
            <div className="px-3 pb-1">
              <Link to="/settings" className={`flex items-center gap-2 px-2 py-2 rounded-xl text-sm font-medium transition-colors ${isActive('/settings') ? 'bg-amber-500 text-white' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'}`}>
                <Settings className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && 'Settings'}
              </Link>
            </div>

            {/* Footer — User Profile */}
            <div className="p-3 border-t border-gray-100">
              {sidebarOpen ? (
                <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="relative flex-shrink-0">
                    <img src="https://i.pravatar.cc/80?img=11" alt="Admin" className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm" />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">ផ្សារខ្មែរ</p>
                    <span className="inline-block text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">{t('executiveOverview')}</span>
                  </div>
                </div>
              ) : (
                <div className="flex justify-center">
                  <div className="relative">
                    <img src="https://i.pravatar.cc/80?img=11" alt="Admin" className="w-9 h-9 rounded-full object-cover border-2 border-slate-100 shadow-sm" />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main */}
          <main
            className={`flex-1 p-4 lg:p-8 min-h-screen min-w-0 transition-all duration-300 ease-in-out ${sidebarOpen ? 'lg:ml-72' : 'lg:ml-16'}`}
          >
            {/* Mobile Header */}
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <button onClick={() => setMobileDrawerOpen(true)} className="p-2 rounded-xl hover:bg-gray-200 transition-colors">
                <Menu className="w-6 h-6 text-gray-700" />
              </button>
              <div className="flex items-center gap-2">
                <img src="/company_logo.jpg" alt="ផ្សារខ្មែរ" className="h-8 w-auto object-contain" />
                <span className="text-sm font-bold text-gray-900">ផ្សារខ្មែរ</span>
              </div>
              <LanguageSwitcher />
            </div>
            <div className="hidden lg:flex justify-end mb-4">
              <LanguageSwitcher />
            </div>
            <ProcurementProvider>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/customers" element={<CustomersPage />} />
                <Route path="/stock-count" element={<StockCountPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/procurement/catalog" element={<CatalogPage />} />
                <Route path="/procurement/orders" element={<ProcurementOrdersPage />} />
                <Route path="/procurement/receiving" element={<ProcurementReceivingPage />} />
                <Route path="/procurement/history" element={<ProcurementHistoryPage />} />
                <Route path="/stock" element={<CatalogPage />} />
                <Route path="/stock-in" element={<CatalogPage />} />
                <Route path="/history" element={<ProcurementHistoryPage />} />
                <Route path="/sales-payments" element={<SalesPaymentsPage />} />
                <Route path="/banners" element={<BannersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/supplier-payments" element={<SupplierPaymentsPage />} />
                <Route path="/stock-dashboard" element={<StockDashboard />} />
                <Route path="/boss" element={<BossDashboard />} />
                <Route path="/executive" element={<BossDashboard />} />
                <Route path="/users" element={<UserManagementPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ProcurementProvider>
          </main>
        </div>
      </div>
    </ProcurementProvider>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  )
}
