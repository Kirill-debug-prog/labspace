import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from '../api/auth-api'
import { ApiError } from '../../../shared/api/api-client'
import type { AuthUser } from '../../../shared/types/auth'

export const currentUserQueryKey = ['auth', 'currentUser'] as const

export function useCurrentUser() {
    return useQuery<AuthUser | null>({
        queryKey: currentUserQueryKey,
        queryFn: ({ signal }) => getCurrentUser(signal),
        retry: (failureCount, error) => {
            if (error instanceof ApiError && error.status === 401) {
                return false
            }
            return failureCount < 1
        },
    })
}
