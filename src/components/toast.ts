import { createContext, useContext } from 'react'

export interface Toast {
  id: number
  message: string
  kind: 'success' | 'error'
}

export type ShowToast = (message: string, kind?: Toast['kind']) => void

export const ToastContext = createContext<ShowToast>(() => {})

export const useToast = () => useContext(ToastContext)
