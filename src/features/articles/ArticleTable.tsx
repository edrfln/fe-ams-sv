import { Pencil, Trash2, Undo2 } from 'lucide-react'
import { Link } from 'react-router'
import type { Article } from '../../api/articles'
import { Tooltip } from '../../components/Tooltip'

interface Props {
  articles: Article[]
  trashed: boolean
  busyId?: number
  onTrash: (article: Article) => void
  onRestore: (article: Article) => void
  onDelete: (article: Article) => void
}

const iconButton = 'inline-flex size-11 items-center justify-center rounded-lg disabled:opacity-40 sm:size-9'
const neutralIcon = `${iconButton} text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900`
const redIcon = `${iconButton} text-red-700 hover:bg-red-50 hover:text-red-800`

export function ArticleTable({ articles, trashed, busyId, onTrash, onRestore, onDelete }: Props) {
  return (
    <table className="w-full table-fixed text-left text-sm">
      <thead className="border-b border-neutral-200 bg-aqua/10 text-navy">
        <tr>
          <th scope="col" className="px-4 py-3 font-semibold">
            Title
          </th>
          <th scope="col" className="hidden w-52 px-4 py-3 font-semibold sm:table-cell">
            Category
          </th>
          <th scope="col" className={`px-4 py-3 font-semibold sm:w-32 sm:rounded-tr-lg ${trashed ? 'w-38' : 'w-28'}`}>
            Action
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-200">
        {articles.map((article) => (
          <tr key={article.id} className="hover:bg-neutral-50">
            <td className="px-4 py-3 font-medium wrap-anywhere">
              {article.title}
              <span className="mt-1 block font-normal text-neutral-600 sm:hidden">{article.category}</span>
            </td>
            <td className="hidden px-4 py-3 wrap-anywhere text-neutral-600 sm:table-cell">{article.category}</td>
            <td className="px-2 py-2">
              <div className="flex">
                <Tooltip text="Edit">
                  <Link to={`/posts/${article.id}/edit`} className={neutralIcon} aria-label={`Edit ${article.title}`}>
                    <Pencil size={18} aria-hidden />
                  </Link>
                </Tooltip>
                {trashed && (
                  <Tooltip text="Restore to drafts">
                    <button
                      type="button"
                      className={neutralIcon}
                      aria-label={`Restore ${article.title} to drafts`}
                      disabled={busyId === article.id}
                      onClick={() => onRestore(article)}
                    >
                      <Undo2 size={18} aria-hidden />
                    </button>
                  </Tooltip>
                )}
                <Tooltip text={trashed ? 'Delete permanently' : 'Move to trash'}>
                  <button
                    type="button"
                    className={redIcon}
                    aria-label={trashed ? `Delete ${article.title} permanently` : `Move ${article.title} to trash`}
                    disabled={busyId === article.id}
                    onClick={() => (trashed ? onDelete(article) : onTrash(article))}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </Tooltip>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
