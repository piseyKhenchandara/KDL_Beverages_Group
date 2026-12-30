import { createContext, useContext, useState, ReactNode } from 'react'

interface ProcurementContextValue {
  selectedSupplier: string
  setSelectedSupplier: (supplier: string) => void
}



const ProcurementContext = createContext<ProcurementContextValue | null>(null)

export function ProcurementProvider({ children }: { children: ReactNode }) {
  const [selectedSupplier, setSelectedSupplier] = useState('')
  return (
    <ProcurementContext.Provider value={{ selectedSupplier, setSelectedSupplier }}>
      {children}
    </ProcurementContext.Provider>
  )
}

export function useProcurement() {
  const ctx = useContext(ProcurementContext)
  if (!ctx) throw new Error('useProcurement must be used within ProcurementProvider')
  return ctx
}
