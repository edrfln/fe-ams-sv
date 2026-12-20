import { vi } from 'vitest'
import type { Article, Status } from '../api/articles'

export function makeArticle(id: number, status: Status = 'publish'): Article {
  return {
    id,
    title: `Article number ${id} with a valid title`,
    content: `Content ${id} `.padEnd(220, 'x'),
    category: 'News',
    status,
  }
}

function json(body: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), { status, headers })
}

export function fakeApi(initial: Article[] = []) {
  let articles = [...initial]
  let nextId = Math.max(0, ...articles.map(({ id }) => id)) + 1

  const fetchMock = vi.fn(async (input: string, init: RequestInit = {}) => {
    const url = new URL(input)
    const [, , first, offset] = url.pathname.split('/')
    const method = init.method ?? 'GET'

    if (method === 'GET' && offset !== undefined) {
      const matches = articles.filter(({ status }) => status === url.searchParams.get('status')).sort((a, b) => b.id - a.id)
      const start = Number(offset)
      return json(matches.slice(start, start + Number(first)), 200, { 'X-Total-Count': String(matches.length) })
    }
    if (method === 'POST') {
      articles.push({ ...JSON.parse(String(init.body)), id: nextId++ })
      return json({}, 201)
    }
    const article = articles.find(({ id }) => id === Number(first))
    if (!article) return json({ code: 'article_not_found', error: 'Article not found' }, 404)
    if (method === 'PUT') {
      articles = articles.map((item) => (item === article ? { ...JSON.parse(String(init.body)), id: item.id } : item))
      return json({})
    }
    if (method === 'DELETE') {
      articles = articles.filter((item) => item !== article)
      return json({})
    }
    return json(article)
  })
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, articles: () => articles }
}
