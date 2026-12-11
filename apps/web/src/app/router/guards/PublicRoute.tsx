import { Navigate, Outlet, useLocation } from 'react-router'

import { useCurrentUser } from '../../../features/auth/model/use-current-user'

export function PublicRoute() {
    const location = useLocation()
    const { data: user, isPending } = useCurrentUser()

    if (isPending) {
        return (
            <div role="status" aria-live="polite">
                Проверяем авторизацию...
            </div>
        )
    }

    if (user) {
        const state = location.state as {
            from?: {
                pathname?: string
            }
        } | null

        const requestedPath = state?.from?.pathname

        const destination =
            requestedPath?.startsWith('/') && !requestedPath.startsWith('//')
                ? requestedPath
                : '/dashboard'

        return <Navigate to={destination} replace />
    }

    return <Outlet />
}
