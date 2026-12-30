import { ArrowRight } from 'lucide-react'
import ReceivingTab from './ReceivingTab'
import { useLanguage } from '../language/LanguageContext'

export default function ProcurementReceivingPage() {
  const { t } = useLanguage()
  return (
    <div className="space-y-4 overflow-x-hidden">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{t('receiving')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('receivingSubtitle')}</p>
      </div>
      <ReceivingTab />
    </div>
  )
}
