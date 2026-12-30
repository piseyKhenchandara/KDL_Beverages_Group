import SupplierCatalog from './SupplierCatalog'
import { useLanguage } from '../language/LanguageContext'

export default function CatalogPage() {
  const { t } = useLanguage()
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{t('catalogPage')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('catalogSubtitle')}</p>
      </div>
      <SupplierCatalog />
    </div>
  )
}
