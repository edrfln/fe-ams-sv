import { Link } from 'react-router'
import type { Status } from '../../api/articles'
import { useStatusCounts } from './queries'
import { STATUSES } from './statuses'

const selectedTab = { link: 'border-aqua bg-aqua/25 text-navy', badge: 'bg-steel text-white' }
const otherTab = {
  link: 'border-transparent text-neutral-600 hover:bg-neutral-100',
  badge: 'bg-neutral-200 text-neutral-700',
}

export function StatusTabs({ current }: { current: Status }) {
  const counts = useStatusCounts()

  return (
    <nav aria-label="Article status">
      <ul className="flex divide-x divide-neutral-200 rounded-t-lg border border-b-0 border-neutral-200 bg-white text-sm font-medium sm:w-fit">
        {STATUSES.map(({ value, label }) => {
          const styles = value === current ? selectedTab : otherTab
          return (
            <li key={value} className="group/tab flex-1 sm:min-w-32.5">
              <Link
                to={`/posts?tab=${value}`}
                aria-current={value === current ? 'page' : undefined}
                className={`flex h-13 items-center border-b-3 justify-center gap-1 px-1 group-first/tab:rounded-tl-lg group-last/tab:rounded-tr-lg focus-visible:relative focus-visible:z-10 sm:gap-2 sm:px-4 ${styles.link}`}
              >
                {label}{' '}
                <span className={`min-w-6 rounded-md px-1.5 py-0.5 text-center text-xs tabular-nums ${styles.badge}`}>
                  {counts[value] ?? '–'}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
