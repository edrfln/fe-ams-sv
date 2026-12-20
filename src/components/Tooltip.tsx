import type { ReactNode } from 'react'

export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 bottom-full z-10 mb-1 hidden rounded-md bg-navy px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block group-has-focus-visible:block sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
      >
        {text}
      </span>
    </span>
  )
}
