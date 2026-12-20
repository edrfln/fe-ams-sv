import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './client'

function isClientError(error: unknown) {
  return error instanceof ApiError && error.status >= 400 && error.status < 500
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        networkMode: 'always',
        retry: (failures, error) => failures < 2 && !isClientError(error),
      },
      mutations: { networkMode: 'always' },
    },
  })
}
