import { useCallback, useRef, useState, type FocusEvent, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import type { Article, ArticleInput, Status } from '../../api/articles'
import { ApiError, errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { useToast } from '../../components/toast'
import { UnsavedChangesGuard } from '../../components/UnsavedChangesGuard'
import { useSaveArticle } from './queries'
import { StatusBadge } from './StatusBadge'
import {
  countCharacters,
  FIELDS,
  LIMITS,
  validate,
  validateField,
  type ArticleField,
  type FieldErrors,
} from './validation'

const LABELS: Record<ArticleField, string> = { title: 'Title', content: 'Content', category: 'Category' }

const PLACEHOLDERS: Record<ArticleField, string> = {
  title: 'e.g. How to build a REST API with Go and MySQL',
  content: 'Write your article here. Start with what readers will learn, then explain it step by step.',
  category: 'e.g. Technology',
}

const CATEGORY_SUGGESTIONS = ['Technology', 'Business', 'Education', 'Health', 'Lifestyle', 'News', 'Travel']

const inputStyles = 'mt-1 block w-full rounded-lg border bg-white px-3 py-2 placeholder:text-neutral-500'

function savedMessage(status: Status, wasPublished: boolean) {
  if (status === 'publish') return wasPublished ? 'Article updated' : 'Article published'
  return wasPublished ? 'Article switched to draft' : 'Draft saved'
}

export function ArticleForm({ heading, article }: { heading: string; article?: Article }) {
  const navigate = useNavigate()
  const showToast = useToast()
  const save = useSaveArticle(article?.id)
  const formRef = useRef<HTMLFormElement>(null)
  const savedRef = useRef(false)
  const [initial] = useState<Record<ArticleField, string>>({
    title: article?.title ?? '',
    content: article?.content ?? '',
    category: article?.category ?? '',
  })
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')

  const published = article?.status === 'publish'
  const changed = FIELDS.some((field) => values[field] !== initial[field])
  const hasChanges = useCallback(() => changed && !savedRef.current, [changed])

  function showErrors(next: FieldErrors) {
    setErrors(next)
    const firstInvalid = FIELDS.find((field) => next[field])
    if (firstInvalid) formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
  }

  function change(field: ArticleField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function leave(field: ArticleField, element: HTMLElement) {
    const switchedWindow = document.activeElement === element
    const error = validateField(field, values[field])
    if (error && !switchedWindow) setErrors((current) => ({ ...current, [field]: error }))
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const submitter = event.nativeEvent.submitter as HTMLButtonElement | null
    saveAs(submitter?.value === 'publish' ? 'publish' : 'draft')
  }

  function saveAs(status: Status) {
    setFormError('')

    const invalid = validate(values)
    showErrors(invalid)
    if (Object.keys(invalid).length > 0) return

    const input: ArticleInput = { ...values, status }
    save.mutate(input, {
      onSuccess: () => {
        savedRef.current = true
        showToast(savedMessage(status, published))
        navigate(`/posts?tab=${status}`)
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === 'validation_failed') showErrors(error.fields)
        setFormError(errorMessage(error))
      },
    })
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      <UnsavedChangesGuard hasChanges={hasChanges} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{heading}</h1>
          {article && <StatusBadge status={article.status} />}
        </div>
        <div className="flex gap-2">
          {published ? (
            <Button onClick={() => saveAs('draft')} disabled={save.isPending}>
              Draft
            </Button>
          ) : (
            <Button type="submit" value="draft" disabled={save.isPending}>
              Draft
            </Button>
          )}
          <Button type="submit" value="publish" variant="primary" disabled={save.isPending}>
            Publish
          </Button>
        </div>
      </div>
      {formError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {formError}
        </p>
      )}
      <datalist id="category-suggestions">
        {CATEGORY_SUGGESTIONS.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>
      <div className="space-y-5">
        {FIELDS.map((field) => {
          const { min, max } = LIMITS[field]
          const error = errors[field]
          const length = countCharacters(values[field])
          const inputProps = {
            id: field,
            name: field,
            value: values[field],
            placeholder: PLACEHOLDERS[field],
            onBlur: (event: FocusEvent<HTMLElement>) => leave(field, event.currentTarget),
            'aria-invalid': Boolean(error),
            'aria-describedby': `${field}-hint`,
            className: `${inputStyles} ${error ? 'border-red-700' : 'border-neutral-300'}`,
          }
          return (
            <div key={field}>
              <label htmlFor={field} className="text-sm font-medium">
                {LABELS[field]}
              </label>
              {field === 'content' ? (
                <textarea {...inputProps} rows={14} onChange={(event) => change(field, event.target.value)} />
              ) : (
                <input
                  {...inputProps}
                  type="text"
                  autoComplete="off"
                  list={field === 'category' ? 'category-suggestions' : undefined}
                  onChange={(event) => change(field, event.target.value)}
                />
              )}
              <div className="mt-1 flex justify-between gap-4 text-sm text-neutral-600">
                <p id={`${field}-hint`} className={error ? 'text-red-700' : undefined}>
                  {error ?? `At least ${min} characters`}
                </p>
                <p className={`shrink-0 tabular-nums ${length > max ? 'text-red-700' : ''}`}>
                  {length.toLocaleString('en')} / {max.toLocaleString('en')}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </form>
  )
}
