import { useMutation, useQueryClient } from '@tanstack/react-query'
import { register } from '../api/auth-api'
import { currentUserQueryKey } from './use-current-user'

export function useRegister() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: register,

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: currentUserQueryKey,
            })
        },
    })
}
