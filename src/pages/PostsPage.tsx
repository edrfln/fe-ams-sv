import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { Article, Status } from '../api/articles'
import { errorMessage } from '../api/client'
import { buttonStyles } from '../components/buttonStyles'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ErrorMessage } from '../components/ErrorMessage'
import { Loading } from '../components/Loading'
import { Pagination } from '../components/Pagination'
import { useToast } from '../components/toast'
import { useLastPageFallback, usePageParam } from '../components/usePageParam'
import { ArticleTable } from '../features/articles/ArticleTable'
import { useArticles, useChangeStatus, useDeleteArticle } from '../features/articles/queries'
import { STATUSES } from '../features/articles/statuses'
import { StatusTabs } from '../features/articles/StatusTabs'

const PAGE_SIZE = 10

const UNDONE: Record<Status, string> = {
  publish: 'Article is published again',
  draft: 'Article is back in drafts',
  thrash: 'Article is back in the trash',
}

export function PostsPage() {
  const [params] = useSearchParams()
  const tab = STATUSES.find(({ value }) => value === params.get('tab')) ?? STATUSES[0]
  const [page, setPage] = usePageParam()
  const { data, error, refetch } = useArticles(tab.value, page, PAGE_SIZE)
  const changeStatus = useChangeStatus()
  const remove = useDeleteArticle()
  const showToast = useToast()
  const [deleting, setDeleting] = useState<Article | null>(null)

  useLastPageFallback(page, PAGE_SIZE, data?.total, setPage)

  async function move(article: Article, status: Status, message: string, undoable = false) {
    try {
      await changeStatus.mutateAsync({ id: article.id, status })
    } catch (failure) {
      showToast(errorMessage(failure), 'error')
      return
    }
    const undo = { label: 'Undo', onClick: () => move(article, article.status, UNDONE[article.status]) }
    showToast(message, 'success', undoable ? undo : undefined)
  }

  function confirmDelete(article: Article) {
    remove.mutate(article.id, {
      onSuccess: () => showToast('Article deleted'),
      onError: (failure) => showToast(errorMessage(failure), 'error'),
      onSettled: () => setDeleting(null),
    })
  }

  function renderList() {
    if (!data && error) return <ErrorMessage error={error} onRetry={refetch} />
    if (!data || (data.total > 0 && data.articles.length === 0)) {
      return (
        <div className="px-4">
          <Loading key={tab.value} />
        </div>
      )
    }
    if (data.total === 0) {
      return (
        <div className="flex flex-col items-center gap-4 py-12">
          <p>{tab.emptyMessage}</p>
          {tab.value !== 'thrash' && (
            <Link to="/posts/new" className={buttonStyles()}>
              Add New
            </Link>
          )}
        </div>
      )
    }
    return (
      <>
        <ArticleTable
          articles={data.articles}
          trashed={tab.value === 'thrash'}
          busyId={changeStatus.isPending ? changeStatus.variables.id : undefined}
          onTrash={(article) => move(article, 'thrash', 'Moved to trash', true)}
          onRestore={(article) => move(article, 'draft', 'Restored to drafts')}
          onDelete={setDeleting}
        />
        <div className="border-t border-neutral-200 px-4 pb-4">
          <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />
        </div>
      </>
    )
  }

  return (
    <>
      <title>All Posts · Articles</title>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">All Posts</h1>
        <Link to="/posts/new" className={buttonStyles('primary')}>
          Add New
        </Link>
      </div>
      <StatusTabs current={tab.value} />
      <div className="rounded-b-lg border border-neutral-200 sm:rounded-tr-lg">{renderList()}</div>
      {deleting && (
        <ConfirmDialog
          title="Delete this article permanently?"
          confirmLabel="Delete permanently"
          pending={remove.isPending}
          onConfirm={() => confirmDelete(deleting)}
          onCancel={() => setDeleting(null)}
        >
          “{deleting.title}” can't be restored after this.
        </ConfirmDialog>
      )}
    </>
  )
}
