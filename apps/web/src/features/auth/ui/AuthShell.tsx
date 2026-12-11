import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Atom } from 'lucide-react'

import './AuthShell.scss'

interface AuthShellProps {
    title: string
    description: string
    children: ReactNode
    footer: ReactNode
}

export function AuthShell({
    title,
    description,
    children,
    footer,
}: AuthShellProps) {
    return (
        <main className="page">
            <section className="visual-panel">
                <Link to="/" className="brand">
                    <span className="brand-icon">
                        <Atom size={25} />
                    </span>
                </Link>

                <div className="visual-content">
                    <span className="eyebrow">
                        НАУЧНО-ИССЛЕДОВАТЕЛЬСКОЕ РАБОЧЕЕ ПРОСТРАНСТВО
                    </span>

                    <h1>
                        Исследования.
                        <br />
                        Эксперименты.
                        <br />
                        Результаты.
                    </h1>

                    <p>
                        Организуйте исследовательскую и инженерную работу в
                        едином цифровом пространстве.
                    </p>
                </div>
            </section>

            <section className="content-panel">
                <div className="auth-card">
                    <div className="mobile-brand">
                        <Atom size={22} />
                        <span>LabSpace</span>
                    </div>

                    <div className="heading">
                        <h2>{title}</h2>
                        <p>{description}</p>
                    </div>

                    {children}

                    <div className="footer">{footer}</div>
                </div>
            </section>
        </main>
    )
}
