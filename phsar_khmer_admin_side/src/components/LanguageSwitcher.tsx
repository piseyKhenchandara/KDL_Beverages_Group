import { useLanguage } from '../language/LanguageContext'

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <button
      onClick={() => setLanguage(language === 'en' ? 'km' : 'en')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors shadow-sm"
    >
      <img
        src={language === 'en' ? '/language/england-flag.png' : '/language/khmer-flag.png'}
        alt={language === 'en' ? 'English' : 'Khmer'}
        className="w-6 h-4 rounded-sm object-cover"
      />
      <span className="text-sm font-medium">{language === 'en' ? 'English' : 'ខ្មែរ'}</span>
    </button>
  )
}
