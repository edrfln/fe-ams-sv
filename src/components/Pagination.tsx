import { ChevronLeft, ChevronRight } from 'lucide-react'
import { pageItems } from './pageItems'
import { Tooltip } from './Tooltip'

interface Props {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}

const arrowButton =
  'inline-flex size-9 items-center justify-center rounded-lg text-neutral-800 enabled:hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40'

export function Pagination({ page, pageSize, total, onChange }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-neutral-600"
    >
      <p>
        {first}–{last} of {total}
      </p>
      <div className="flex items-center gap-1">
        <span className="mr-2 lg:hidden">
          Page {page} of {pages}
        </span>
        <Tooltip text="Previous">
          <button
            type="button"
            aria-label="Previous"
            className={arrowButton}
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
        </Tooltip>
        <ul className="hidden items-center gap-1 lg:flex">
          {pageItems(page, pages).map((item) => (
            <li key={item}>
              {typeof item === 'number' ? (
                <button
                  type="button"
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? 'page' : undefined}
                  className={`h-9 min-w-9 rounded-lg px-2 font-medium tabular-nums ${
                    item === page ? 'bg-steel text-white' : 'text-neutral-800 hover:bg-neutral-100'
                  }`}
                  onClick={() => item !== page && onChange(item)}
                >
                  {item}
                </button>
              ) : (
                <span className="inline-block min-w-9 text-center">…</span>
              )}
            </li>
          ))}
        </ul>
        <Tooltip text="Next">
          <button
            type="button"
            aria-label="Next"
            className={arrowButton}
            disabled={page >= pages}
            onClick={() => onChange(page + 1)}
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </Tooltip>
      </div>
    </nav>
  )
}
