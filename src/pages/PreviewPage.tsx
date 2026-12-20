import { ErrorMessage } from '../components/ErrorMessage'
import { Loading } from '../components/Loading'
import { Pagination } from '../components/Pagination'
import { useLastPageFallback, usePageParam } from '../components/usePageParam'
import { ArticlePreview } from '../features/articles/ArticlePreview'
import { useArticles } from '../features/articles/queries'

const PAGE_SIZE = 5

export function PreviewPage() {
  const [page, setPage] = usePageParam()
  const { data, error, refetch } = useArticles('publish', page, PAGE_SIZE)

  useLastPageFallback(page, PAGE_SIZE, data?.total, setPage)

  function changePage(next: number) {
    setPage(next)
    window.scrollTo({ top: 0 })
  }

  function renderArticles() {
    if (!data) return error ? <ErrorMessage error={error} onRetry={refetch} /> : <Loading />
    if (data.total === 0) return <p className="py-12 text-center">No published articles yet</p>
    if (data.articles.length === 0) return <Loading />
    return (
      <>
        {data.articles.map((article) => (
          <ArticlePreview key={article.id} article={article} />
        ))}
        <div className="border-t border-neutral-200">
          <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onChange={changePage} />
        </div>
      </>
    )
  }

  return (
    <>
      <title>Preview · Articles</title>
      <h1 className="mb-4 text-2xl font-semibold">Preview</h1>
      {renderArticles()}
    </>
  )
}
