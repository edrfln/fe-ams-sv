import { useParams } from 'react-router'
import { ApiError } from '../api/client'
import { ErrorMessage } from '../components/ErrorMessage'
import { Loading } from '../components/Loading'
import { ArticleForm } from '../features/articles/ArticleForm'
import { useArticle } from '../features/articles/queries'
import { NotFoundPage } from './NotFoundPage'

const MISSING = ['article_not_found', 'invalid_id']

export function EditArticlePage() {
  const { id = '' } = useParams()
  const { data, error, refetch } = useArticle(id)

  if (!data && error instanceof ApiError && MISSING.includes(error.code)) return <NotFoundPage />

  return (
    <>
      <title>Edit article · Articles</title>
      {data ? (
        <ArticleForm key={data.id} heading="Edit article" article={data} />
      ) : error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : (
        <Loading />
      )}
    </>
  )
}
