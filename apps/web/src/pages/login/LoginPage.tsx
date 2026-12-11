import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { AuthShell } from '../../features/auth/ui/AuthShell'
import { useLogin } from '../../features/auth/model/use-login'

import '../../features/auth/ui/AuthForm.scss'

export function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const loginMutation = useLogin()

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        loginMutation.mutate({
            email: email.trim(),
            password,
        })
    }

    return (
        <AuthShell
            title="С возвращением"
            description="Войдите в свою учётную запись, чтобы продолжить работу."
            footer={
                <>
                    Ещё нет аккаунта?{' '}
                    <Link to="/register" className="inline-link">
                        Зарегистрироваться
                    </Link>
                </>
            }
        >
            <form className="form" onSubmit={handleSubmit}>
                <div className="field">
                    <label htmlFor="email">Электронная почта</label>

                    <input
                        id="email"
                        className="input"
                        type="email"
                        placeholder="example@mail.com"
                        autoComplete="email"
                        maxLength={254}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                </div>

                <div className="field">
                    <label htmlFor="password">Пароль</label>

                    <input
                        id="password"
                        className="input"
                        type="password"
                        placeholder="Введите пароль"
                        autoComplete="current-password"
                        maxLength={128}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                </div>

                {loginMutation.isError && (
                    <p className="error" role="alert">
                        {loginMutation.error.message}
                    </p>
                )}

                <button
                    className="submit"
                    type="submit"
                    disabled={loginMutation.isPending}
                >
                    {loginMutation.isPending ? 'Выполняется вход...' : 'Войти'}
                </button>
            </form>
        </AuthShell>
    )
}
