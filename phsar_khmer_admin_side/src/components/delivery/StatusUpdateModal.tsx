import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, ArrowRight, Loader2 } from 'lucide-react'
import type { Delivery } from '@/types/api'
import { StatusBadge, getNextStatus } from './shared'
import { cn } from '@/lib/utils'

interface StatusUpdateModalProps {
  delivery: Delivery
  onConfirm: (note: string) => void
  onCancel: () => void
  confirming: boolean
}

const NEXT_STATUS_LABELS: Record<string, string> = {
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  confirmed: 'Confirmed',
}

export function StatusUpdateModal({
  delivery,
  onConfirm,
  onCancel,
  confirming,
}: StatusUpdateModalProps) {
  const [note, setNote] = useState('')
  const nextStatus = getNextStatus(delivery.status)
  const nextLabel = nextStatus ? NEXT_STATUS_LABELS[nextStatus] || nextStatus : ''

  const statusColors: Record<string, string> = {
    pending: 'text-[#03045E]',
    out_for_delivery: 'text-amber-600',
    delivered: 'text-purple-600',
    confirmed: 'text-emerald-600',
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
          {/* Header */}
          <div className="px-6 pt-5 pb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#03045E]">Update Status</h3>
            <button
              onClick={onCancel}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* Body */}
          <div className="px-6 pb-5 space-y-4">
            {/* Status transition */}
            <div className="flex items-center justify-center gap-3 py-3">
              <StatusBadge status={delivery.status} />
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <span className={cn('text-sm font-semibold', statusColors[nextStatus || ''])}>
                {nextLabel}
              </span>
            </div>

            {/* Note input */}
            <div>
              <label className="text-xs font-medium text-[#64748B] block mb-1.5">
                Note (optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note about this update..."
                rows={3}
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-[#03045E]/20 focus:border-[#03045E] transition-all"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 pb-5 flex items-center gap-2">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(note)}
              disabled={confirming}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#03045E] text-sm font-semibold text-white hover:bg-[#03045E]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {confirming ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Confirm'
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  )
}
