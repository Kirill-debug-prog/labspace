import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import {
    Atom,
    FolderKanban,
    LayoutDashboard,
    LogOut,
    Sparkles,
    UserRound,
} from 'lucide-react'

import { useCurrentUser } from '../../features/auth/model/use-current-user'
import { useLogout } from '../../features/auth/model/use-logout'

import './AppLayout.scss'

function getPageInfo(pathname: string) {
    if (pathname.startsWith('/projects/')) {
        return {
            title: 'Проект',
            description: 'Информация о проекте и связанных экспериментах',
        }
    }

    if (pathname.startsWith('/experiments/')) {
        return {
            title: 'Эксперимент',
            description: 'Информация и параметры исследования',
        }
    }

    if (pathname === '/projects') {
        return {
            title: 'Проекты',
            description:
                'Управление исследовательскими и инженерными проектами',
        }
    }

    return {
        title: 'Обзор',
        description: 'Общая информация о вашей исследовательской работе',
    }
}

export function AppLayout() {
    const location = useLocation()
    const navigate = useNavigate()
    const pageInfo = getPageInfo(location.pathname)
    const {
        data: currentUser,
        isPending: isCurrentUserPending,
        error: currentUserError,
    } = useCurrentUser()
    const logoutMutation = useLogout()

    function handleLogout() {
        logoutMutation.mutate(undefined, {
            onSuccess: () => {
                navigate('/login', { replace: true })
            },
        })
    }

    return (
        <div className="appShell">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brandIcon">
                        <Atom size={25} strokeWidth={1.8} />
                    </div>

                    <div className="brandText">
                        <span className="brandName">LabSpace</span>
                        <span className="brandCaption">
                            Рабочее пространство для исследований
                        </span>
                    </div>
                </div>

                <div className="navigation">
                    <span className="navigationLabel">
                        РАБОЧЕЕ ПРОСТРАНСТВО
                    </span>

                    <nav className="navList">
                        <NavLink
                            to="/dashboard"
                            end
                            className={({ isActive }) =>
                                isActive ? 'navLink navLinkActive' : 'navLink'
                            }
                        >
                            <LayoutDashboard size={19} />
                            <span>Обзор</span>
                        </NavLink>

                        <NavLink
                            to="/projects"
                            className={({ isActive }) =>
                                isActive ? 'navLink navLinkActive' : 'navLink'
                            }
                        >
                            <FolderKanban size={19} />
                            <span>Проекты</span>
                        </NavLink>
                    </nav>
                </div>

                <div className="sidebarLogout">
                    <button
                        className="logoutButton"
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutMutation.isPending}
                    >
                        <LogOut size={16} aria-hidden="true" />
                        <span>
                            {logoutMutation.isPending ? 'Выходим...' : 'Выйти'}
                        </span>
                    </button>

                    {logoutMutation.isError && (
                        <span className="logoutError" role="alert">
                            {logoutMutation.error.message}
                        </span>
                    )}
                </div>

                <div className="sidebarFooter">
                    <div className="footerIcon">
                        <Sparkles size={18} />
                    </div>

                    <div className="footerText">
                        <span>LabSpace MVP</span>
                        <span>Первый этап разработки</span>
                    </div>
                </div>
            </aside>

            <div className="mainArea">
                <header className="header">
                    <div className="pageHeading">
                        <h1>{pageInfo.title}</h1>
                        <p>{pageInfo.description}</p>
                    </div>

                    <div className="headerActions">
                        <div className="userProfile" aria-live="polite">
                            <span className="userAvatar" aria-hidden="true">
                                <UserRound size={18} />
                            </span>

                            <div className="userDetails">
                                {isCurrentUserPending && (
                                    <span className="userName">
                                        Загрузка профиля...
                                    </span>
                                )}

                                {currentUserError && (
                                    <span className="userError" role="alert">
                                        {currentUserError.message}
                                    </span>
                                )}

                                {currentUser && (
                                    <>
                                        <span className="userName">
                                            {currentUser.name}
                                        </span>
                                        <span className="userEmail">
                                            {currentUser.email}
                                        </span>
                                    </>
                                )}

                                {!isCurrentUserPending &&
                                    !currentUserError &&
                                    !currentUser && (
                                        <span className="userName">
                                            Нет активной сессии
                                        </span>
                                    )}
                            </div>
                        </div>

                    </div>
                </header>

                <div className="content">
                    <Outlet />
                </div>

                <footer className="pageFooter">
                    <span>LabSpace</span>
                    <span>Research workspace · MVP</span>
                </footer>
            </div>
        </div>
    )
}
