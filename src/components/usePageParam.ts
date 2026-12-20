import { useCallback, useEffect } from 'react'
import { useSearchParams } from 'react-router'

type SetPage = (page: number, options?: { replace: boolean }) => void

export function usePageParam(): [number, SetPage] {
  const [params, setParams] = useSearchParams()
  const value = Number(params.get('page'))
  const page = Number.isSafeInteger(value) && value > 0 ? value : 1

  const setPage = useCallback<SetPage>(
    (next, options) => {
      setParams((current) => {
        const updated = new URLSearchParams(current)
        if (next === 1) updated.delete('page')
        else updated.set('page', String(next))
        return updated
      }, options)
    },
    [setParams],
  )

  return [page, setPage]
}

export function useLastPageFallback(page: number, pageSize: number, total: number | undefined, setPage: SetPage) {
  const lastPage = total === undefined ? page : Math.max(1, Math.ceil(total / pageSize))
  useEffect(() => {
    if (page > lastPage) setPage(lastPage, { replace: true })
  }, [page, lastPage, setPage])
}
