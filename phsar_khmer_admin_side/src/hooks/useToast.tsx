import { useState, useCallback, createContext, useContext, type ReactNode } from 'react'

interface Toast {
  id: number
  title: string
  message: string
  type: 'success' | 'error' | 'info'
}

interface ToastContextValue {
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
  toasts: Toast[]
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((title: string, message: string, type: Toast['type']) => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, title, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const success = useCallback((title: string, message = '') => addToast(title, message, 'success'), [addToast])
  const error = useCallback((title: string, message = '') => addToast(title, message, 'error'), [addToast])
  const info = useCallback((title: string, message = '') => addToast(title, message, 'info'), [addToast])

  return (
    <ToastContext.Provider value={{ success, error, info, toasts, dismiss }}>
      {children}
      {/* Toast viewport */}
      <div className="fixed top-4 right-4 z-[100] space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-lg px-4 py-3 shadow-lg border min-w-[280px] max-w-[360px] animate-[slideIn_0.3s_ease] ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : toast.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-blue-50 border-blue-200 text-blue-900'
            }`}
          >
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.message && <p className="text-xs mt-0.5 opacity-80">{toast.message}</p>}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
