import { useState } from 'react'
import type { Article } from '../../api/articles'

const EXCERPT_LENGTH = 240

export function ArticlePreview({ article }: { article: Article }) {
  const [expanded, setExpanded] = useState(false)
  const characters = [...article.content]
  const long = characters.length > EXCERPT_LENGTH
  const excerpt = long && !expanded

  return (
    <article className="border-t border-neutral-200 py-6 wrap-anywhere">
      <p className="text-sm text-blue-700">{article.category}</p>
      <h2 className="mt-1 text-xl font-semibold">{article.title}</h2>
      <p className={`mt-2 leading-relaxed text-neutral-700 ${excerpt ? '' : 'whitespace-pre-line'}`}>
        {excerpt ? `${characters.slice(0, EXCERPT_LENGTH).join('').trimEnd()}…` : article.content}
      </p>
      {long && (
        <button
          type="button"
          className="mt-2 text-sm font-medium text-blue-700 hover:underline"
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Show less' : 'Read more'} of ${article.title}`}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </article>
  )
}
