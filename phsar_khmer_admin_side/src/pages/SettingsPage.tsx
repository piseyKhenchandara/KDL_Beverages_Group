import { useState } from 'react'
import { useLanguage } from '../language/LanguageContext'
import { Building2, Globe, Bell, Shield, Save } from 'lucide-react'

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-green-50">
        <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-green-600" />
        </div>
        <h2 className="text-sm font-bold text-gray-800">{title}</h2>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputClass = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 bg-white"

export default function SettingsPage() {
  const { t } = useLanguage()
  const [saved, setSaved] = useState(false)

  const [company, setCompany] = useState({ name: 'KDL Beverages Group', phone: '+855 12 345 678', email: 'info@kdl.com', address: 'Phnom Penh, Cambodia' })
  const [notifications, setNotifications] = useState({ newOrder: true, lowStock: true, payment: false })
  const [currency, setCurrency] = useState('USD')
  const [timezone, setTimezone] = useState('Asia/Phnom_Penh')

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('settings')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('settingsSubtitle')}</p>
        </div>
        <button onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm">
          <Save className="w-4 h-4" />
          {saved ? t('settingsSaved') : t('saveChanges')}
        </button>
      </div>

      <Section icon={Building2} title={t('companyInfo')}>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('companyName')}>
            <input value={company.name} onChange={e => setCompany(c => ({ ...c, name: e.target.value }))} className={inputClass} />
          </Field>
          <Field label={t('phone')}>
            <input value={company.phone} onChange={e => setCompany(c => ({ ...c, phone: e.target.value }))} className={inputClass} />
          </Field>
          <Field label={t('email')}>
            <input value={company.email} onChange={e => setCompany(c => ({ ...c, email: e.target.value }))} className={inputClass} />
          </Field>
          <Field label={t('address')}>
            <input value={company.address} onChange={e => setCompany(c => ({ ...c, address: e.target.value }))} className={inputClass} />
          </Field>
        </div>
      </Section>

      <Section icon={Globe} title={t('regional')}>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('currency')}>
            <select value={currency} onChange={e => setCurrency(e.target.value)} className={inputClass}>
              <option value="USD">USD ($)</option>
              <option value="KHR">KHR (៛)</option>
            </select>
          </Field>
          <Field label={t('timezone')}>
            <select value={timezone} onChange={e => setTimezone(e.target.value)} className={inputClass}>
              <option value="Asia/Phnom_Penh">Asia/Phnom Penh (UTC+7)</option>
              <option value="UTC">UTC</option>
            </select>
          </Field>
        </div>
      </Section>

      <Section icon={Bell} title={t('notifications')}>
        {[
          { key: 'newOrder', label: t('notifNewOrder'), desc: t('notifNewOrderDesc') },
          { key: 'lowStock', label: t('notifLowStock'), desc: t('notifLowStockDesc') },
          { key: 'payment', label: t('notifPayment'), desc: t('notifPaymentDesc') },
        ].map(item => (
          <div key={item.key} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
            <div>
              <p className="text-sm font-medium text-gray-800">{item.label}</p>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </div>
            <button
              onClick={() => setNotifications(n => ({ ...n, [item.key]: !n[item.key as keyof typeof n] }))}
              className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${notifications[item.key as keyof typeof notifications] ? 'bg-green-500' : 'bg-slate-200'}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-1'}`} />
            </button>
          </div>
        ))}
      </Section>

      <Section icon={Shield} title={t('account')}>
        <Field label={t('currentPassword')}>
          <input type="password" placeholder="••••••••" className={inputClass} />
        </Field>
        <Field label={t('newPassword')}>
          <input type="password" placeholder="••••••••" className={inputClass} />
        </Field>
        <Field label={t('confirmNewPassword')}>
          <input type="password" placeholder="••••••••" className={inputClass} />
        </Field>
      </Section>
    </div>
  )
}
