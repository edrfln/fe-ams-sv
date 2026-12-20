import { CircleAlert, CircleCheck } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ToastContext, type ShowToast, type Toast } from './toast'

const VISIBLE_MS = 5000
const VISIBLE_WITH_ACTION_MS = 10000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)

  const show = useCallback<ShowToast>((message, kind = 'success', action) => {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, message, kind, action }))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.action ? VISIBLE_WITH_ACTION_MS : VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const failed = toast?.kind === 'error'
  const Icon = failed ? CircleAlert : CircleCheck

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-20 flex sm:top-auto sm:bottom-4 justify-center">
        {toast && (
          <p
            key={toast.id}
            className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm shadow-lg ${
              failed ? 'border-red-200 bg-red-50 text-red-800' : 'border-green-200 bg-green-50 text-green-800'
            }`}
          >
            <Icon size={18} className="shrink-0" aria-hidden />
            {toast.message}
            {toast.action && (
              <button
                type="button"
                className="pointer-events-auto -my-1 ml-2 rounded-md px-2 py-1 font-semibold underline hover:bg-green-100"
                onClick={() => {
                  setToast(null)
                  toast.action?.onClick()
                }}
              >
                {toast.action.label}
              </button>
            )}
          </p>
        )}
      </div>
    </ToastContext>
  )
}
