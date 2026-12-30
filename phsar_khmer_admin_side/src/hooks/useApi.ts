import { useState, useEffect, useCallback } from 'react'
import { statsApi, ordersApi, activityApi, deliveriesApi } from '@/lib/api'
import type { DashboardStats, OrderActionItem } from '@/types/api'

// ─── Generic fetch hook ──────────────────────────────────

function useApiData<T>(fetchFn: () => Promise<T>) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await fetchFn()
      setData(result)
    } catch (err) {
      setError(err as Error)
    } finally {
      setIsLoading(false)
    }
  }, [fetchFn])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { data, isLoading, error, refetch }
}

// ─── Dashboard hooks ─────────────────────────────────────

export function useDashboardStats() {
  return useApiData<DashboardStats>(() => statsApi.getStats())
}

export function useOrdersNeedingAction() {
  return useApiData<OrderActionItem[]>(() => ordersApi.getNeedingAction())
}

export function useRecentActivity() {
  return useApiData<Array<{ id: number; type: string; description: string; timestamp: string }>>(
    () => activityApi.getRecent()
  )
}

export function useUpdateDeliveryStatus() {
  const [isPending, setIsPending] = useState(false)

  const mutate = useCallback(
    async (
      params: { id: number; data: { status: string; note?: string } },
      callbacks?: { onSuccess?: () => void; onError?: (err: Error) => void }
    ) => {
      setIsPending(true)
      try {
        await deliveriesApi.updateStatus(params.id, params.data)
        callbacks?.onSuccess?.()
      } catch (err) {
        callbacks?.onError?.(err as Error)
      } finally {
        setIsPending(false)
      }
    },
    []
  )

  return { mutate, isPending }
}
