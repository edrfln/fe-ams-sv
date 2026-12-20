import { Pencil, Trash2, Undo2 } from 'lucide-react'
import { Link } from 'react-router'
import type { Article } from '../../api/articles'

interface Props {
  articles: Article[]
  trashed: boolean
  busyId?: number
  onTrash: (article: Article) => void
  onRestore: (article: Article) => void
  onDelete: (article: Article) => void
}

const iconButton = 'rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40'

export function ArticleTable({ articles, trashed, busyId, onTrash, onRestore, onDelete }: Props) {
  return (
    <table className="w-full table-fixed text-left text-sm">
      <thead className="text-neutral-600">
        <tr>
          <th scope="col" className="py-3 font-medium">
            Title
          </th>
          <th scope="col" className="hidden w-40 px-4 py-3 font-medium sm:table-cell">
            Category
          </th>
          <th scope="col" className="w-32 py-3 pl-2 font-medium">
            Action
          </th>
        </tr>
      </thead>
      <tbody>
        {articles.map((article) => (
          <tr key={article.id} className="border-t border-neutral-200">
            <td className="py-3 wrap-anywhere">
              {article.title}
              <span className="mt-1 block text-neutral-600 sm:hidden">{article.category}</span>
            </td>
            <td className="hidden px-4 py-3 wrap-anywhere sm:table-cell">{article.category}</td>
            <td className="py-2">
              <div className="flex">
                <Link
                  to={`/posts/${article.id}/edit`}
                  className={iconButton}
                  aria-label={`Edit ${article.title}`}
                  title="Edit"
                >
                  <Pencil size={18} aria-hidden />
                </Link>
                {trashed && (
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Restore ${article.title} to drafts`}
                    title="Restore to drafts"
                    disabled={busyId === article.id}
                    onClick={() => onRestore(article)}
                  >
                    <Undo2 size={18} aria-hidden />
                  </button>
                )}
                <button
                  type="button"
                  className={trashed ? `${iconButton} text-red-700 hover:text-red-800` : iconButton}
                  aria-label={trashed ? `Delete ${article.title} permanently` : `Move ${article.title} to trash`}
                  title={trashed ? 'Delete permanently' : 'Move to trash'}
                  disabled={busyId === article.id}
                  onClick={() => (trashed ? onDelete(article) : onTrash(article))}
                >
                  <Trash2 size={18} aria-hidden />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
