/// <reference types="vite/client" />

declare module '@/lib/utils' {
  export function cn(...inputs: any[]): string
  export function formatTime(date: string | Date): string
  export function formatRelative(date: string | Date): string
}

declare module '@/lib/api' {
  export const deliveriesApi: {
    getDelivery(id: number): Promise<any>
    updateStatus(id: number, data: { status: string; note?: string }): Promise<any>
    getAll(): Promise<any[]>
  }
  export const statsApi: {
    getStats(): Promise<any>
  }
  export const ordersApi: {
    getNeedingAction(): Promise<any[]>
  }
  export const activityApi: {
    getRecent(): Promise<any[]>
  }
}

declare module '@/hooks/useApi' {
  export function useDashboardStats(): { data: any; isLoading: boolean; refetch: () => void }
  export function useOrdersNeedingAction(): { data: any; isLoading: boolean; refetch: () => void }
  export function useRecentActivity(): { data: any; isLoading: boolean }
  export function useUpdateDeliveryStatus(): { mutate: any; isPending: boolean }
}

declare module '@/hooks/useToast' {
  export function useToast(): {
    success: (title: string, message?: string) => void
    error: (title: string, message?: string) => void
    info: (title: string, message?: string) => void
  }
}

declare module '@/components/delivery/shared' {
  export function StatusBadge({ status }: { status: string }): any
  export function getNextStatus(current: string): string | null
}

declare module '@/components/delivery/DeliveryDrawer' {
  export function DeliveryDrawer({ delivery, onClose }: { delivery: any; onClose: () => void }): any
}

declare module '@/components/delivery/StatusUpdateModal' {
  export function StatusUpdateModal({ delivery, onConfirm, onCancel, confirming }: { delivery: any; onConfirm: (note: string) => void; onCancel: () => void; confirming: boolean }): any
}
