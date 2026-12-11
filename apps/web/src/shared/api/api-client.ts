const API_BASE_URL = (
    import.meta.env.VITE_API_URL?.trim() || 'http://localhost:3000/api'
).replace(/\/+$/, '')

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getErrorMessage(data: unknown, status: number): string {
    const fallbackMessage = `Ошибка запроса: ${status}`

    if (typeof data === 'string' && data.trim()) {
        return data.trim()
    }

    if (!isRecord(data)) {
        return fallbackMessage
    }

    const message = data.message

    if (typeof message === 'string' && message.trim()) {
        return message.trim()
    }

    if (Array.isArray(message)) {
        const messages = message.filter(
            (item): item is string =>
                typeof item === 'string' && item.trim().length > 0,
        )

        if (messages.length > 0) {
            return messages.join(', ')
        }
    }

    return fallbackMessage
}

function isJsonContentType(contentType: string): boolean {
    const mediaType = contentType.split(';', 1)[0].trim().toLowerCase()

    return mediaType === 'application/json' || mediaType.endsWith('+json')
}

export class ApiError extends Error {
    readonly status: number

    constructor(message: string, status: number) {
        super(message)

        this.name = 'ApiError'
        this.status = status
    }
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const headers = new Headers(options.headers)

    if (typeof options.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json')
    }

    const requestPath = path.startsWith('/') ? path : `/${path}`

    const response = await fetch(`${API_BASE_URL}${requestPath}`, {
        ...options,
        headers,
        credentials: 'include',
    })

    const responseText = await response.text()

    const contentType = response.headers.get('Content-Type') ?? ''

    let data: unknown

    if (responseText.length > 0) {
        if (isJsonContentType(contentType)) {
            try {
                data = JSON.parse(responseText)
            } catch {
                if (response.ok) {
                    throw new ApiError(
                        'Ответ сервера содержит некорректный JSON',
                        response.status,
                    )
                }

                data = responseText
            }
        } else {
            data = responseText
        }
    }

    if (!response.ok) {
        throw new ApiError(
            getErrorMessage(data, response.status),
            response.status,
        )
    }

    // Пустой ответ допустим для 204 и 205.
    if (response.status === 204 || response.status === 205) {
        return undefined as T
    }

    // Для остальных успешных ответов ожидаем содержимое.
    if (responseText.length === 0) {
        throw new ApiError('Сервер вернул пустой ответ', response.status)
    }

    return data as T
}
