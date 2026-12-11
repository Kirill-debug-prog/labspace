import { Link } from 'react-router'
import {
    Activity,
    ArrowUpRight,
    CheckCircle2,
    FlaskConical,
    FolderKanban,
    RefreshCw,
} from 'lucide-react'

import './DashboardPage.scss'
import { useDashboard } from '../../features/dashboard/model/use-dashboard'

function formatDate(value: string) {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return 'Дата не указана'
    }

    return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date)
}

function DashboardSkeleton() {
    return (
        <main className="dashboard" aria-label="Загрузка панели">
            <div className="skeleton-grid">
                {Array.from({ length: 4 }, (_, index) => (
                    <div className="skeleton-card" key={index} />
                ))}
            </div>

            <div className="skeleton-content" />
        </main>
    )
}

export function DashboardPage() {
    const { data, isPending, isError, error, refetch, isFetching } =
        useDashboard()

    if (isPending) {
        return <DashboardSkeleton />
    }

    if (isError) {
        return (
            <main className="dashboard">
                <section className="error-state">
                    <div className="error-icon">
                        <Activity size={23} />
                    </div>

                    <h2>Не удалось загрузить панель</h2>
                    <p>{error.message}</p>

                    <button
                        className="primary-button"
                        type="button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                    >
                        <RefreshCw size={16} />
                        {isFetching ? 'Загрузка...' : 'Повторить запрос'}
                    </button>
                </section>
            </main>
        )
    }

    const completionRate =
        data.experimentsCount > 0
            ? Math.round(
                  (data.completedExperimentsCount / data.experimentsCount) *
                      100,
              )
            : 0

    const statistics = [
        {
            label: 'Всего проектов',
            value: data.projectsCount,
            description: 'Создано в LabSpace',
            icon: <FolderKanban size={20} />,
            iconClass: 'stat-icon-blue',
        },
        {
            label: 'Всего экспериментов',
            value: data.experimentsCount,
            description: 'Во всех проектах',
            icon: <FlaskConical size={20} />,
            iconClass: 'stat-icon-purple',
        },
        {
            label: 'Завершено',
            value: data.completedExperimentsCount,
            description: 'Успешно завершённые',
            icon: <CheckCircle2 size={20} />,
            iconClass: 'stat-icon-green',
        },
        {
            label: 'Активные',
            value: data.activeExperimentsCount,
            description: 'В очереди или выполняются',
            icon: <Activity size={20} />,
            iconClass: 'stat-icon-orange',
        },
    ]

    return (
        <main className="dashboard">
            <section className="welcome">
                <div>
                    <span className="section-eyebrow">ОБЩАЯ СТАТИСТИКА</span>
                    <h2>Ваше рабочее пространство</h2>
                    <p>
                        Здесь собрана основная информация о ваших проектах и
                        экспериментах.
                    </p>
                </div>

                <Link to="/projects" className="primary-button">
                    <FolderKanban size={17} />
                    Все проекты
                    <ArrowUpRight size={16} />
                </Link>
            </section>

            <section className="statistics" aria-label="Статистика">
                {statistics.map((statistic) => (
                    <article className="stat-card" key={statistic.label}>
                        <div className="stat-top">
                            <span className="stat-label">
                                {statistic.label}
                            </span>

                            <span
                                className={`stat-icon ${statistic.iconClass}`}
                            >
                                {statistic.icon}
                            </span>
                        </div>

                        <strong className="stat-value">
                            {statistic.value}
                        </strong>

                        <span className="stat-description">
                            {statistic.description}
                        </span>
                    </article>
                ))}
            </section>

            <section className="dashboard-grid">
                <div className="projects-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Последние проекты</h3>
                            <p>Недавно обновлённые проекты</p>
                        </div>

                        <Link to="/projects" className="text-link">
                            Все проекты
                            <ArrowUpRight size={15} />
                        </Link>
                    </div>

                    {data.recentProjects.length > 0 ? (
                        <div className="project-list">
                            {data.recentProjects.map((project) => (
                                <Link
                                    to={`/projects/${project.id}`}
                                    className="project-item"
                                    key={project.id}
                                >
                                    <span className="project-icon">
                                        <FolderKanban size={19} />
                                    </span>

                                    <span className="project-info">
                                        <strong>{project.name}</strong>
                                        <span>
                                            {project.description ||
                                                'Описание не добавлено'}
                                        </span>
                                    </span>

                                    <span className="project-meta">
                                        <span>
                                            Экспериментов:{' '}
                                            {project._count.experiments}
                                        </span>
                                        <span>
                                            Обновлён:{' '}
                                            {formatDate(project.updatedAt)}
                                        </span>
                                    </span>

                                    <ArrowUpRight
                                        className="project-arrow"
                                        size={17}
                                    />
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">
                                <FolderKanban size={24} />
                            </div>

                            <h4>Пока нет проектов</h4>
                            <p>
                                Создайте первый проект, чтобы начать
                                организовывать исследования и эксперименты.
                            </p>

                            <Link to="/projects" className="text-link">
                                Перейти к проектам
                                <ArrowUpRight size={15} />
                            </Link>
                        </div>
                    )}
                </div>

                <aside className="progress-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Эксперименты</h3>
                            <p>Состояние выполнения</p>
                        </div>

                        <span className="progress-icon">
                            <FlaskConical size={19} />
                        </span>
                    </div>

                    <div className="progress-value">
                        <strong>{completionRate}%</strong>
                        <span>завершено</span>
                    </div>

                    <div
                        className="progress-track"
                        role="progressbar"
                        aria-label="Доля завершённых экспериментов"
                        aria-valuenow={completionRate}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div
                            className="progress-bar"
                            style={{ width: `${completionRate}%` }}
                        />
                    </div>

                    <div className="progress-details">
                        <div>
                            <span className="progress-dot-green" />
                            <span>Завершено</span>
                            <strong>{data.completedExperimentsCount}</strong>
                        </div>

                        <div>
                            <span className="progress-dot-orange" />
                            <span>Активные</span>
                            <strong>{data.activeExperimentsCount}</strong>
                        </div>

                        <div className="total-row">
                            <span>Всего экспериментов</span>
                            <strong>{data.experimentsCount}</strong>
                        </div>
                    </div>

                    {data.experimentsCount === 0 && (
                        <p className="progress-hint">
                            Статистика появится после создания экспериментов.
                        </p>
                    )}
                </aside>
            </section>
        </main>
    )
}
