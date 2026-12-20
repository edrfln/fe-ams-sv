import type { ArticleInput } from '../../api/articles'

export type ArticleField = Exclude<keyof ArticleInput, 'status'>
export type FieldErrors = Partial<Record<ArticleField, string>>

export const LIMITS: Record<ArticleField, { min: number; max: number }> = {
  title: { min: 20, max: 200 },
  content: { min: 200, max: 16000 },
  category: { min: 3, max: 100 },
}

export const FIELDS = Object.keys(LIMITS) as ArticleField[]

export function countCharacters(text: string): number {
  return [...text.trim()].length
}

export function validateField(field: ArticleField, value: string): string | undefined {
  const { min, max } = LIMITS[field]
  const length = countCharacters(value)
  if (length === 0) return 'This field is required'
  if (length < min) return `Please enter at least ${min} characters`
  if (length > max) return `Please enter no more than ${max} characters`
}

export function validate(values: Record<ArticleField, string>): FieldErrors {
  const errors: FieldErrors = {}
  for (const field of FIELDS) {
    const error = validateField(field, values[field])
    if (error) errors[field] = error
  }
  return errors
}
