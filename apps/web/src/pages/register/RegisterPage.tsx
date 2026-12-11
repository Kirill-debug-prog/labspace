import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { AuthShell } from '../../features/auth/ui/AuthShell'
import { useRegister } from '../../features/auth/model/use-register'

import '../../features/auth/ui/AuthForm.scss'

export function RegisterPage() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const registerMutation = useRegister()

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        registerMutation.mutate({
            name: name.trim(),
            email: email.trim(),
            password,
        })
    }

    return (
        <AuthShell
            title="Создание аккаунта"
            description="Зарегистрируйтесь, чтобы начать работу с LabSpace."
            footer={
                <>
                    Уже есть аккаунт?{' '}
                    <Link to="/login" className="inline-link">
                        Войти
                    </Link>
                </>
            }
        >
            <form className="form" onSubmit={handleSubmit}>
                <div className="field">
                    <label htmlFor="name">Имя</label>

                    <input
                        id="name"
                        className="input"
                        type="text"
                        placeholder="Как к вам обращаться?"
                        autoComplete="name"
                        minLength={2}
                        maxLength={80}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                    />
                </div>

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
                        placeholder="Минимум 12 символов"
                        autoComplete="new-password"
                        minLength={12}
                        maxLength={128}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                </div>

                {registerMutation.isError && (
                    <p className="error" role="alert">
                        {registerMutation.error.message}
                    </p>
                )}

                <button
                    className="submit"
                    type="submit"
                    disabled={registerMutation.isPending}
                >
                    {registerMutation.isPending
                        ? 'Создаём аккаунт...'
                        : 'Зарегистрироваться'}
                </button>
            </form>
        </AuthShell>
    )
}
