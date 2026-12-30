import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Edit2, Eye, EyeOff, GripVertical, X, Check, Image as ImageIcon, Upload } from 'lucide-react'
import { useAppContext, Banner } from '../context/ProductsContext'
import { useLanguage } from '../language/LanguageContext'

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function generateId() {
  return 'ban-' + Date.now().toString(36)
}

const DEFAULT_FORM = { title: '', subtitle: '', image_url: '', link: '/shop' }

export default function BannersPage() {
  const { t } = useLanguage()
  const { banners, setBanners } = useAppContext()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => setForm(f => ({ ...f, image_url: e.target?.result as string }))
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) handleImageFile(file)
  }

  const sorted = [...banners].sort((a, b) => a.order - b.order)

  const openAdd = () => {
    setEditingId(null)
    setForm(DEFAULT_FORM)
    setShowForm(true)
  }

  const openEdit = (b: Banner) => {
    setEditingId(b.id)
    setForm({ title: b.title, subtitle: b.subtitle, image_url: b.image_url, link: b.link })
    setShowForm(true)
  }

  const handleSave = () => {
    if (!form.image_url) return
    if (editingId) {
      setBanners(prev => prev.map(b => b.id === editingId ? { ...b, ...form } : b))
    } else {
      const newBanner: Banner = {
        id: generateId(),
        ...form,
        is_active: true,
        order: banners.length + 1,
        created_at: new Date().toISOString(),
      }
      setBanners(prev => [...prev, newBanner])
    }
    setShowForm(false)
    setEditingId(null)
    setForm(DEFAULT_FORM)
  }

  const handleDelete = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id))
  }

  const handleToggle = (id: string) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, is_active: !b.is_active } : b))
  }

  const moveUp = (id: string) => {
    const idx = sorted.findIndex(b => b.id === id)
    if (idx === 0) return
    const a = sorted[idx], b = sorted[idx - 1]
    setBanners(prev => prev.map(bn => {
      if (bn.id === a.id) return { ...bn, order: b.order }
      if (bn.id === b.id) return { ...bn, order: a.order }
      return bn
    }))
  }

  const moveDown = (id: string) => {
    const idx = sorted.findIndex(b => b.id === id)
    if (idx === sorted.length - 1) return
    const a = sorted[idx], b = sorted[idx + 1]
    setBanners(prev => prev.map(bn => {
      if (bn.id === a.id) return { ...bn, order: b.order }
      if (bn.id === b.id) return { ...bn, order: a.order }
      return bn
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t('heroBanners')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('heroBannersSubtitle')}</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> {t('addBanner')}
        </button>
      </div>

      {/* Banner list */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {sorted.length === 0 && (
          <div className="py-16 text-center">
            <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">{t('noBannersYet')}</p>
          </div>
        )}
        <div className="divide-y divide-slate-100">
          {sorted.map((banner, i) => (
            <motion.div key={banner.id} layout
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              className={cn('flex items-center gap-4 px-4 py-4 hover:bg-slate-50 transition-colors', !banner.is_active && 'opacity-50')}>

              {/* Order controls */}
              <div className="flex flex-col gap-0.5 flex-shrink-0">
                <button onClick={() => moveUp(banner.id)} disabled={i === 0}
                  className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 transition-colors text-slate-400">
                  <GripVertical className="w-3 h-3 rotate-180" />
                </button>
                <button onClick={() => moveDown(banner.id)} disabled={i === sorted.length - 1}
                  className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 transition-colors text-slate-400">
                  <GripVertical className="w-3 h-3" />
                </button>
              </div>

              {/* Order badge */}
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                {banner.order}
              </span>

              {/* Image preview */}
              <div className="w-24 h-14 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200 cursor-pointer"
                onClick={() => setPreview(banner.image_url)}>
                {banner.image_url ? (
                  <img src={banner.image_url} alt={banner.title}
                    className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-5 h-5 text-slate-300" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{banner.title || t('noTitle')}</p>
                <p className="text-xs text-gray-400 truncate mt-0.5">{banner.subtitle}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{banner.link}</p>
              </div>

              {/* Active badge */}
              <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0',
                banner.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                {banner.is_active ? t('active') : t('inactive')}
              </span>

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => handleToggle(banner.id)}
                  className={cn('p-2 rounded-lg transition-colors', banner.is_active ? 'bg-amber-50 text-amber-500 hover:bg-amber-100' : 'bg-green-50 text-green-500 hover:bg-green-100')}
                  title={banner.is_active ? t('deactivate') : t('activate')}>
                  {banner.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button onClick={() => openEdit(banner)}
                  className="p-2 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 transition-colors" title={t('edit')}>
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(banner.id)}
                  className="p-2 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 transition-colors" title={t('delete')}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-green-50">
                  <h3 className="text-base font-bold text-green-700">{editingId ? t('editBanner') : t('addBanner')}</h3>
                  <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-green-100 transition-colors">
                    <X className="w-4 h-4 text-green-600" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  {/* Drag & Drop zone */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">{t('bannerImageLabel')}</label>
                    <div
                      onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        'relative w-full rounded-xl border-2 border-dashed cursor-pointer transition-all overflow-hidden',
                        dragOver ? 'border-green-400 bg-green-50' : 'border-slate-300 hover:border-green-400 hover:bg-green-50/50',
                        form.image_url ? 'h-40' : 'h-32'
                      )}>
                      {form.image_url ? (
                        <>
                          <img src={form.image_url} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                            <p className="text-white text-sm font-semibold flex items-center gap-2"><Upload className="w-4 h-4" /> {t('replaceImage')}</p>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-400">
                          <Upload className="w-8 h-8" />
                          <p className="text-sm font-medium">{t('dragDropUpload')}</p>
                          <p className="text-xs">PNG, JPG, WebP</p>
                        </div>
                      )}
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                      onClick={e => e.stopPropagation()}
                      onChange={e => { const f = e.target.files?.[0]; if (f) { handleImageFile(f); e.target.value = '' } }} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">{t('titleLabel')}</label>
                      <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                        placeholder="Fresh Vegetables Daily"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">{t('subtitleLabel')}</label>
                      <input value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))}
                        placeholder="Delivered to your door"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">{t('linkLabel')}</label>
                    <input value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))}
                      placeholder="/shop"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400" />
                  </div>
                </div>
                <div className="px-6 pb-5 flex gap-3">
                  <button onClick={() => setShowForm(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                    {t('cancel')}
                  </button>
                  <button onClick={handleSave} disabled={!form.image_url}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-green-600 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" /> {editingId ? t('saveChanges') : t('addBanner')}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Full image preview */}
      <AnimatePresence>
        {preview && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setPreview(null)}
              className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 cursor-pointer">
              <img src={preview} alt="Banner preview" className="max-w-2xl w-full rounded-xl shadow-2xl" />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
