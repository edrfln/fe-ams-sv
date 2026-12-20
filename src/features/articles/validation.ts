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

export function validate(values: Record<ArticleField, string>): FieldErrors {
  const errors: FieldErrors = {}
  for (const field of FIELDS) {
    const { min, max } = LIMITS[field]
    const length = countCharacters(values[field])
    if (length === 0) errors[field] = 'This field is required'
    else if (length < min) errors[field] = `Please enter at least ${min} characters`
    else if (length > max) errors[field] = `Please enter no more than ${max} characters`
  }
  return errors
}
