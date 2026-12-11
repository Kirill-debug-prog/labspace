export interface AuthUser {
    id: string
    email: string
    name: string
    createdAt: string
}

export interface LoginCredentials {
    email: string
    password: string
}

export interface RegisterData {
    email: string
    name: string
    password: string
}
