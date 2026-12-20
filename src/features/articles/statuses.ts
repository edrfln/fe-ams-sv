import type { Status } from '../../api/articles'

export const STATUSES: { value: Status; label: string; emptyMessage: string }[] = [
  { value: 'publish', label: 'Published', emptyMessage: 'No published articles yet' },
  { value: 'draft', label: 'Drafts', emptyMessage: 'No drafts yet' },
  { value: 'thrash', label: 'Trashed', emptyMessage: 'The trash is empty' },
]
