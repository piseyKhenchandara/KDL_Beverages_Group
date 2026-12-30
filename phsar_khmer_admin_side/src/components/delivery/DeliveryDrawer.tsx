import { motion, AnimatePresence } from 'framer-motion'
import { X, MapPin, Package, Clock, User } from 'lucide-react'
import type { Delivery } from '@/types/api'
import { StatusBadge } from './shared'
import { formatRelative } from '@/lib/utils'

interface DeliveryDrawerProps {
  delivery: Delivery
  onClose: () => void
}

export function DeliveryDrawer({ delivery, onClose }: DeliveryDrawerProps) {
  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
      />

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <p className="font-mono text-sm font-semibold text-[#03045E]">{delivery.code}</p>
            <StatusBadge status={delivery.status} />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-6">
          {/* Customer */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#03045E]/10 flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-[#03045E]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#03045E]">{delivery.receiverName}</p>
              {delivery.receiverAddress && (
                <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />
                  {delivery.receiverAddress}
                </p>
              )}
            </div>
          </div>

          {/* Items */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#64748B] mb-3 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5" />
              Items ({delivery.itemCount})
            </h4>
            <div className="space-y-2">
              {delivery.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 px-3 bg-[#F8FAFC] rounded-lg"
                >
                  <span className="text-sm text-[#03045E]">{item.productName}</span>
                  <span className="text-xs font-semibold text-[#64748B]">
                    {item.quantity} {item.unitName}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#64748B] mb-3 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Timeline
            </h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald mt-1.5" />
                <div>
                  <p className="text-sm text-[#03045E]">Order placed</p>
                  <p className="text-xs text-gray-500">{formatRelative(delivery.lastUpdateAt)}</p>
                </div>
              </div>
              {delivery.status !== 'pending' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-amber mt-1.5" />
                  <div>
                    <p className="text-sm text-[#03045E]">Out for delivery</p>
                    <p className="text-xs text-gray-500">{formatRelative(delivery.lastUpdateAt)}</p>
                  </div>
                </div>
              )}
              {(delivery.status === 'delivered' || delivery.status === 'confirmed') && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-purple-accent mt-1.5" />
                  <div>
                    <p className="text-sm text-[#03045E]">Delivered</p>
                    <p className="text-xs text-gray-500">{formatRelative(delivery.lastUpdateAt)}</p>
                  </div>
                </div>
              )}
              {delivery.status === 'confirmed' && (
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald mt-1.5" />
                  <div>
                    <p className="text-sm text-[#03045E]">Confirmed</p>
                    <p className="text-xs text-gray-500">Just now</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
