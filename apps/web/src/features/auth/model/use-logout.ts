import { useMutation, useQueryClient } from '@tanstack/react-query'

import { logout } from '../api/auth-api'
import { currentUserQueryKey } from './use-current-user'

export function useLogout() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: logout,

        onSuccess: () => {
            // Сбрасываем данные текущего пользователя
            queryClient.setQueryData(currentUserQueryKey, null)

            // Удаляем пользовательские данные из кеша
            queryClient.removeQueries({
                queryKey: ['dashboard'],
            })

            queryClient.removeQueries({
                queryKey: ['projects'],
            })

            queryClient.removeQueries({
                queryKey: ['experiments'],
            })
        },
    })
}
