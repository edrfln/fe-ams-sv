import { request } from './client'

export type Status = 'publish' | 'draft' | 'thrash'

export interface ArticleInput {
  title: string
  content: string
  category: string
  status: Status
}

export interface Article extends ArticleInput {
  id: number
}

export interface ArticlePage {
  articles: Article[]
  total: number
}

export async function listArticles(
  status: Status,
  limit: number,
  offset: number,
  signal?: AbortSignal,
): Promise<ArticlePage> {
  const { body, headers } = await request<Article[]>(`/article/${limit}/${offset}?status=${status}`, { signal })
  return { articles: body, total: Number(headers.get('X-Total-Count')) }
}

export async function getArticle(id: string | number, signal?: AbortSignal): Promise<Article> {
  const { body } = await request<Article>(`/article/${encodeURIComponent(id)}`, { signal })
  return body
}

export async function createArticle(input: ArticleInput): Promise<void> {
  await request('/article/', { method: 'POST', body: JSON.stringify(input) })
}

export async function updateArticle(id: number, input: ArticleInput): Promise<void> {
  await request(`/article/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}

export async function changeStatus(id: number, status: Status): Promise<void> {
  const { title, content, category } = await getArticle(id)
  await updateArticle(id, { title, content, category, status })
}

export async function deleteArticle(id: number): Promise<void> {
  await request(`/article/${id}`, { method: 'DELETE' })
}
