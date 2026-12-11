import { apiRequest } from '../../../shared/api/api-client'
import type {
    AuthUser,
    LoginCredentials,
    RegisterData,
} from '../../../shared/types/auth'

// Получение текущего пользователя
export async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
    const response = await apiRequest<{ user: AuthUser }>('/auth/me', {
        signal,
    })

    return response.user
}

// Вход пользователя
export async function login(credentials: LoginCredentials): Promise<void> {
    await apiRequest<void>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    })
}

// Регистрация пользователя
export async function register(data: RegisterData) {
    await apiRequest<void>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

// Выход пользователя
export async function logout(): Promise<void> {
    await apiRequest<void>('/auth/logout', {
        method: 'POST',
    })
}
