import type { Status } from '../../api/articles'

const BADGES: Record<Status, { label: string; styles: string }> = {
  publish: { label: 'Published', styles: 'bg-green-100 text-green-800' },
  draft: { label: 'Draft', styles: 'bg-neutral-200 text-neutral-700' },
  thrash: { label: 'Trashed', styles: 'bg-red-100 text-red-800' },
}

export function StatusBadge({ status }: { status: Status }) {
  const { label, styles } = BADGES[status]
  return <span className={`rounded-md px-2 py-1 text-xs font-medium ${styles}`}>{label}</span>
}
