import { useEffect, useState } from 'react'

const SLOW_AFTER_MS = 4000

export function Loading({ rows = 5 }: { rows?: number }) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="py-4">
      <p role="status" className={slow ? 'mb-4 text-sm text-neutral-600' : 'sr-only'}>
        {slow ? 'Waking up the server. This can take up to a minute.' : 'Loading'}
      </p>
      <div className="animate-pulse space-y-3" aria-hidden>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="h-10 rounded-lg bg-neutral-100" />
        ))}
      </div>
    </div>
  )
}
