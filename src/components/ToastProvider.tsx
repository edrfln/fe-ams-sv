import { CircleAlert, CircleCheck } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ToastContext, type ShowToast, type Toast } from './toast'

const VISIBLE_MS = 5000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)

  const show = useCallback<ShowToast>((message, kind = 'success') => {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, message, kind }))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const failed = toast?.kind === 'error'
  const Icon = failed ? CircleAlert : CircleCheck

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 flex justify-center">
        {toast && (
          <p
            key={toast.id}
            className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm shadow-lg ${
              failed ? 'border-red-200 bg-red-50 text-red-800' : 'border-green-200 bg-green-50 text-green-800'
            }`}
          >
            <Icon size={18} className="shrink-0" aria-hidden />
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext>
  )
}
