import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  changeStatus,
  createArticle,
  deleteArticle,
  getArticle,
  listArticles,
  updateArticle,
  type ArticleInput,
  type Status,
} from '../../api/articles'
import { STATUSES } from './statuses'

const ROOT = 'articles'

export function useArticles(status: Status, page: number, pageSize: number) {
  return useQuery({
    queryKey: [ROOT, 'list', status, pageSize, page],
    queryFn: ({ signal }) => listArticles(status, pageSize, (page - 1) * pageSize, signal),
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[2] === status ? previous : undefined),
  })
}

export function useStatusCounts(): Partial<Record<Status, number>> {
  return useQueries({
    queries: STATUSES.map(({ value }) => ({
      queryKey: [ROOT, 'count', value],
      queryFn: async ({ signal }: { signal: AbortSignal }) => (await listArticles(value, 1, 0, signal)).total,
    })),
    combine: (results) => Object.fromEntries(STATUSES.map(({ value }, i) => [value, results[i].data])),
  })
}

export function useArticle(id: string) {
  return useQuery({
    queryKey: [ROOT, 'detail', id],
    queryFn: ({ signal }) => getArticle(id, signal),
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
}

function useArticleMutation<T>(mutationFn: (variables: T) => Promise<void>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => client.invalidateQueries({ queryKey: [ROOT] }),
  })
}

export function useSaveArticle(id?: number) {
  return useArticleMutation((input: ArticleInput) => (id === undefined ? createArticle(input) : updateArticle(id, input)))
}

export function useChangeStatus() {
  return useArticleMutation(({ id, status }: { id: number; status: Status }) => changeStatus(id, status))
}

export function useDeleteArticle() {
  return useArticleMutation((id: number) => deleteArticle(id))
}
