import { Navigate, Outlet, useLocation } from 'react-router'

import { ApiError } from '../../../shared/api/api-client'
import { useCurrentUser } from '../../../features/auth/model/use-current-user'

export function ProtectedRoute() {
    const location = useLocation()
    const {
        data: user,
        isPending,
        error,
        refetch,
        isFetching,
    } = useCurrentUser()

    if (isPending) {
        return (
            <div role="status" aria-live="polite">
                Проверяем авторизацию...
            </div>
        )
    }

    if (error instanceof ApiError && error.status === 401) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    if (error) {
        return (
            <main role="alert">
                <h1>Не удалось проверить авторизацию</h1>
                <p>{error.message}</p>
                <button
                    type="button"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                >
                    {isFetching ? 'Проверка...' : 'Повторить проверку'}
                </button>
            </main>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    return <Outlet />
}
