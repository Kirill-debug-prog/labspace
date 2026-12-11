import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login } from '../api/auth-api'
import { currentUserQueryKey } from './use-current-user'

export function useLogin() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: login,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: currentUserQueryKey,
            })
        },
    })
}
