import { useState } from 'react'
import { Package, ClipboardList, Truck } from 'lucide-react'
import SupplierCatalog from './SupplierCatalog'
import OrdersTab from './OrdersTab'
import ReceivingTab from './ReceivingTab'
import { useLanguage } from '../language/LanguageContext'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

type Tab = 'catalog' | 'orders' | 'receiving'

const TABS: { id: Tab; labelKey: string; icon: typeof Package }[] = [
  { id: 'catalog', labelKey: 'catalog', icon: Package },
  { id: 'orders', labelKey: 'orders', icon: ClipboardList },
  { id: 'receiving', labelKey: 'receiving', icon: Truck },
]

export default function StockInPage() {
  const [activeTab, setActiveTab] = useState<Tab>('catalog')
  const { t } = useLanguage()

  return (
    <div className="space-y-4 overflow-x-hidden">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">{t('stock')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('viewStockLevels')}</p>
      </div>

      {/* Tab Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-1 flex gap-1">
        {TABS.map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <Icon className="w-4 h-4" />
              {t(tab.labelKey)}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'catalog' && <SupplierCatalog />}
      {activeTab === 'orders' && <OrdersTab />}
      {activeTab === 'receiving' && <ReceivingTab />}
    </div>
  )
}
