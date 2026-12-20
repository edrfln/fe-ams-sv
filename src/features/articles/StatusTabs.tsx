import { Link } from 'react-router'
import type { Status } from '../../api/articles'
import { useStatusCounts } from './queries'
import { STATUSES } from './statuses'

export function StatusTabs({ current }: { current: Status }) {
  const counts = useStatusCounts()

  return (
    <nav aria-label="Article status" className="border-b border-neutral-200">
      <ul className="flex gap-6 text-sm">
        {STATUSES.map(({ value, label }) => (
          <li key={value}>
            <Link
              to={`/posts?tab=${value}`}
              aria-current={value === current ? 'page' : undefined}
              className={`-mb-px inline-block border-b-2 py-3 ${
                value === current
                  ? 'border-blue-700 font-medium text-blue-700'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {label} <span className="tabular-nums">{counts[value]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
