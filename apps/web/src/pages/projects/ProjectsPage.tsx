import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import {
    ArrowUpRight,
    CalendarDays,
    FolderKanban,
    Plus,
    Search,
    X,
    RefreshCw,
} from 'lucide-react'
import {
    useProjects,
    useCreateProject,
} from '../../features/projects/model/use-projects'
import './ProjectsPage.scss'

function formatDate(value: string): string {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return 'Дата не указана'
    }

    return new Intl.DateTimeFormat('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(date)
}

export function ProjectsPage() {
    const [search, setSearch] = useState('')
    const [isCreateOpen, setIsCreateOpen] = useState(false)

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    const {
        data: projects = [],
        isPending,
        isError,
        error,
        refetch,
        isFetching,
    } = useProjects()

    const createMutation = useCreateProject()

    const filteredProjects = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase()
        if (!normalizedSearch) {
            return projects
        }

        return projects.filter((project) =>
            `${project.name} ${project.description}`
                .toLowerCase()
                .includes(normalizedSearch),
        )
    }, [projects, search])

    function handleCreate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        const normalizedName = name.trim()
        const normalizedDescription = description.trim()

        if (normalizedName.length < 2) {
            return
        }

        createMutation.mutate(
            {
                name: normalizedName,
                description: normalizedDescription,
            },
            {
                onSuccess: () => {
                    setName('')
                    setDescription('')
                    setIsCreateOpen(false)
                },
            },
        )
    }

    function closeCreateModal() {
        if (createMutation.isPending) {
            return
        }

        setIsCreateOpen(false)
        setName('')
        setDescription('')
        createMutation.reset()
    }

    const totalExperiments = projects.reduce(
        (total, project) => total + (project._count?.experiments ?? 0),
        0,
    )

    return (
        <main className="projects-page">
            <section className="projects-page__intro">
                <div>
                    <span className="projects-page__eyebrow">
                        УПРАВЛЕНИЕ ПРОЕКТАМИ
                    </span>

                    <h2>Ваши проекты</h2>

                    <p>
                        Создавайте проекты, организуйте исследования и
                        управляйте экспериментами.
                    </p>
                </div>

                <button
                    type="button"
                    className="projects-page__create-button"
                    onClick={() => setIsCreateOpen(true)}
                >
                    <Plus size={18} />
                    Создать проект
                </button>
            </section>

            <section className="projects-page__summary">
                <div className="projects-page__summary-item">
                    <span>Всего проектов</span>
                    <strong>{projects.length}</strong>
                </div>

                <div className="projects-page__summary-item">
                    <span>Всего экспериментов</span>
                    <strong>{totalExperiments}</strong>
                </div>
            </section>

            <section className="projects-page__toolbar">
                <div className="projects-page__search-box">
                    <Search size={18} />

                    <input
                        type="search"
                        placeholder="Поиск проектов..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        aria-label="Поиск проектов"
                    />

                    {search && (
                        <button
                            type="button"
                            className="projects-page__clear-search"
                            onClick={() => setSearch('')}
                            aria-label="Очистить поиск"
                        >
                            <X size={15} />
                        </button>
                    )}
                </div>

                <span className="projects-page__result-count">
                    {filteredProjects.length} из {projects.length}
                </span>
            </section>

            {isPending && (
                <section
                    className="projects-page__grid"
                    aria-label="Загрузка проектов"
                >
                    {Array.from({ length: 3 }, (_, index) => (
                        <div
                            className="projects-page__skeleton-card"
                            key={index}
                        />
                    ))}
                </section>
            )}

            {isError && (
                <section className="projects-page__state">
                    <FolderKanban size={30} />

                    <h3>Не удалось загрузить проекты</h3>

                    <p>{error.message}</p>

                    <button
                        type="button"
                        className="projects-page__create-button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                    >
                        <RefreshCw size={16} />
                        Повторить запрос
                    </button>
                </section>
            )}

            {!isPending && !isError && filteredProjects.length > 0 && (
                <section className="projects-page__grid">
                    {filteredProjects.map((project) => (
                        <article
                            className="projects-page__project-card"
                            key={project.id}
                        >
                            <div className="projects-page__card-top">
                                <span className="projects-page__project-icon">
                                    <FolderKanban size={21} />
                                </span>

                                <span className="projects-page__experiment-badge">
                                    {project._count?.experiments ?? 0}{' '}
                                    экспериментов
                                </span>
                            </div>

                            <div className="projects-page__card-content">
                                <h3>{project.name}</h3>

                                <p>
                                    {project.description ||
                                        'Описание проекта не добавлено.'}
                                </p>
                            </div>

                            <div className="projects-page__card-footer">
                                <span>
                                    <CalendarDays size={14} />
                                    {formatDate(project.updatedAt)}
                                </span>

                                <Link
                                    to={`/projects/${project.id}`}
                                    className="projects-page__open-link"
                                    aria-label={`Открыть проект ${project.name}`}
                                >
                                    Открыть
                                    <ArrowUpRight size={16} />
                                </Link>
                            </div>
                        </article>
                    ))}
                </section>
            )}

            {!isPending && !isError && projects.length === 0 && (
                <section className="projects-page__state">
                    <div className="projects-page__empty-icon">
                        <FolderKanban size={27} />
                    </div>

                    <h3>У вас пока нет проектов</h3>

                    <p>
                        Создайте свой первый проект, чтобы начать организовывать
                        исследования и эксперименты.
                    </p>

                    <button
                        type="button"
                        className="projects-page__create-button"
                        onClick={() => setIsCreateOpen(true)}
                    >
                        <Plus size={17} />
                        Создать первый проект
                    </button>
                </section>
            )}

            {!isPending &&
                !isError &&
                projects.length > 0 &&
                filteredProjects.length === 0 && (
                    <section className="projects-page__state">
                        <Search size={28} />

                        <h3>Проекты не найдены</h3>

                        <p>Попробуйте изменить поисковый запрос.</p>

                        <button
                            type="button"
                            className="projects-page__secondary-button"
                            onClick={() => setSearch('')}
                        >
                            Сбросить поиск
                        </button>
                    </section>
                )}

            {isCreateOpen && (
                <div className="projects-page__modal-overlay">
                    <section
                        className="projects-page__modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-project-title"
                    >
                        <div className="projects-page__modal-heading">
                            <div>
                                <span className="projects-page__eyebrow">
                                    НОВЫЙ ПРОЕКТ
                                </span>
                                <h3 id="create-project-title">
                                    Создание проекта
                                </h3>
                                <p>Заполните основную информацию о проекте.</p>
                            </div>

                            <button
                                type="button"
                                className="projects-page__close-button"
                                onClick={closeCreateModal}
                                disabled={createMutation.isPending}
                                aria-label="Закрыть окно"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            className="projects-page__form"
                            onSubmit={handleCreate}
                        >
                            <div className="projects-page__form-field">
                                <label htmlFor="project-name">
                                    Название проекта
                                </label>

                                <input
                                    id="project-name"
                                    type="text"
                                    placeholder="Например, Исследование алгоритмов"
                                    minLength={2}
                                    maxLength={120}
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    required
                                    autoFocus
                                    spellCheck="true"
                                />

                                <span>От 2 до 120 символов.</span>
                            </div>

                            <div className="projects-page__form-field">
                                <label htmlFor="project-description">
                                    Описание
                                </label>

                                <textarea
                                    id="project-description"
                                    placeholder="Кратко опишите назначение проекта..."
                                    maxLength={1000}
                                    rows={4}
                                    value={description}
                                    onChange={(event) =>
                                        setDescription(event.target.value)
                                    }
                                />

                                <span>
                                    {description.length} / 1000 символов.
                                </span>
                            </div>

                            {createMutation.isError && (
                                <p
                                    className="projects-page__form-error"
                                    role="alert"
                                >
                                    {createMutation.error.message}
                                </p>
                            )}

                            <div className="projects-page__form-actions">
                                <button
                                    type="button"
                                    className="projects-page__secondary-button"
                                    onClick={closeCreateModal}
                                    disabled={createMutation.isPending}
                                >
                                    Отмена
                                </button>

                                <button
                                    type="submit"
                                    className="projects-page__create-button"
                                    disabled={
                                        createMutation.isPending ||
                                        name.trim().length < 2
                                    }
                                >
                                    {createMutation.isPending
                                        ? 'Создание...'
                                        : 'Создать проект'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </main>
    )
}
