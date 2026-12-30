import { cn } from '@/lib/utils'
import type { OrderActionItem } from '@/types/api'

// ─── Status Badge ────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-[#03045E]/10 text-[#03045E] border-[#03045E]/20',
  out_for_delivery: 'bg-amber-50 text-amber-700 border-amber-200',
  delivered: 'bg-purple-50 text-purple-700 border-purple-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'New',
  out_for_delivery: 'In Transit',
  delivered: 'Awaiting Confirm',
  confirmed: 'Confirmed',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
        STATUS_STYLES[status] || 'bg-gray-50 text-gray-600 border-gray-200'
      )}
    >
      {STATUS_LABELS[status] || status}
    </span>
  )
}

// ─── Get Next Status ─────────────────────────────────────

const STATUS_FLOW: Record<string, string> = {
  pending: 'out_for_delivery',
  out_for_delivery: 'delivered',
  delivered: 'confirmed',
}

export function getNextStatus(current: string): string | null {
  return STATUS_FLOW[current] || null
}
