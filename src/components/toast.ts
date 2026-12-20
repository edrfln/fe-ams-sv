import { createContext, useContext } from 'react'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface Toast {
  id: number
  message: string
  kind: 'success' | 'error'
  action?: ToastAction
}

export type ShowToast = (message: string, kind?: Toast['kind'], action?: ToastAction) => void

export const ToastContext = createContext<ShowToast>(() => {})

export const useToast = () => useContext(ToastContext)
