import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import {
    ArrowLeft,
    ArrowUpRight,
    CalendarDays,
    Clock3,
    FlaskConical,
    FolderKanban,
    Pencil,
    RefreshCw,
    Trash2,
    Plus,
    X,
} from 'lucide-react'

import {
    useUpdateProject,
    useDeleteProject,
} from '../../features/projects/model/use-projects'

import { useProject } from '../../features/projects/model/use-project'
import { useCreateExperiment } from '../../features/experiments/model/use-experiments'
import type { ProjectExperiment } from '../../shared/types/project'
import './ProjectDetailsPage.scss'

const statusLabels: Record<ProjectExperiment['status'], string> = {
    Draft: 'Черновик',
    Queued: 'В очереди',
    Running: 'Выполняется',
    Completed: 'Завершено',
    Failed: 'Ошибка',
}

const statusClasses: Record<ProjectExperiment['status'], string> = {
    Draft: 'project-details-page__status-badge--draft',
    Queued: 'project-details-page__status-badge--queued',
    Running: 'project-details-page__status-badge--running',
    Completed: 'project-details-page__status-badge--completed',
    Failed: 'project-details-page__status-badge--failed',
}

function formatDate(value: string): string {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return 'Дата не указана'
    }

    return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date)
}

export function ProjectDetailsPage() {
    const { projectId = '' } = useParams<{ projectId?: string }>()
    const navigate = useNavigate()
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    const {
        data: project,
        isPending,
        isError,
        error,
        refetch,
        isFetching,
    } = useProject(projectId)

    const updateMutation = useUpdateProject()
    const deleteMutation = useDeleteProject()

    const [isCreateExperimentOpen, setIsCreateExperimentOpen] = useState(false)

    const [experimentName, setExperimentName] = useState('')
    const [experimentDescription, setExperimentDescription] = useState('')

    const createExperimentMutation = useCreateExperiment()

    function openEditModal() {
        if (!project) {
            return
        }

        setName(project.name)
        setDescription(project.description)
        updateMutation.reset()
        setIsEditOpen(true)
    }

    function closeEditModal() {
        if (updateMutation.isPending) {
            return
        }

        setIsEditOpen(false)
        updateMutation.reset()
    }

    function handleUpdate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        updateMutation.mutate(
            {
                projectId,
                data: {
                    name: name.trim(),
                    description: description.trim(),
                },
            },
            {
                onSuccess: () => {
                    setIsEditOpen(false)
                },
            },
        )
    }

    function handleDelete() {
        deleteMutation.mutate(projectId, {
            onSuccess: () => {
                navigate('/projects', { replace: true })
            },
        })
    }

    function handleCreateExperiment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        const normalizedName = experimentName.trim()

        if (normalizedName.length < 2) {
            return
        }

        createExperimentMutation.mutate(
            {
                projectId,
                data: {
                    name: normalizedName,
                    description: experimentDescription.trim(),
                    status: 'Draft',
                },
            },
            {
                onSuccess: () => {
                    setExperimentName('')
                    setExperimentDescription('')
                    setIsCreateExperimentOpen(false)
                },
            },
        )
    }

    function closeCreateExperimentModal() {
        if (createExperimentMutation.isPending) {
            return
        }

        setIsCreateExperimentOpen(false)
        setExperimentName('')
        setExperimentDescription('')
        createExperimentMutation.reset()
    }

    if (!projectId) {
        {
            return (
                <main className="project-details-page__state">
                    <h2>Проект не найден</h2>
                    <Link to="/projects">Вернуться к проектам</Link>
                </main>
            )
        }
    }

    if (isPending) {
        return (
            <main className="project-details-page">
                <div className="project-details-page__skeleton-header" />
                <div className="project-details-page__skeleton-content" />
            </main>
        )
    }

    if (isError && !project) {
        return (
            <main className="project-details-page__state">
                <FolderKanban size={30} />
                <h2>Не удалось открыть проект</h2>
                <p>{error?.message ?? 'Проект не найден.'}</p>
            </main>
        )
    }

    if (isError || !project) {
        return (
            <main className="project-details-page__state">
                <FolderKanban size={30} />
                <h2>Не удалось открыть проект</h2>
                <p>{error?.message ?? 'Проект не найден.'}</p>

                <div className="project-details-page__state-actions">
                    <button
                        className="project-details-page__primary-button"
                        type="button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                    >
                        <RefreshCw size={16} />
                        Повторить
                    </button>
                    <Link
                        to="/projects"
                        className="project-details-page__secondary-button"
                    >
                        К списку проектов
                    </Link>
                </div>
            </main>
        )
    }

    const experimentsCount =
        project._count?.experiments ?? project.experiments.length

    return (
        <main className="project-details-page">
            <div className="project-details-page__top-actions">
                <Link
                    to="/projects"
                    className="project-details-page__back-link"
                >
                    <ArrowLeft size={17} />
                    Все проекты
                </Link>

                <div className="project-details-page__actions">
                    <button
                        type="button"
                        className="project-details-page__edit-button"
                        onClick={openEditModal}
                    >
                        <Pencil size={15} />
                        Редактировать
                    </button>

                    <button
                        type="button"
                        className="project-details-page__delete-button"
                        onClick={() => {
                            deleteMutation.reset()
                            setIsDeleteOpen(true)
                        }}
                    >
                        <Trash2 size={15} />
                        Удалить
                    </button>
                </div>

                <div className="project-details-page__panel-heading">
                    <div>
                        <h3>Эксперименты проекта</h3>
                        <p>Список экспериментов, связанных с проектом</p>
                    </div>

                    <div className="project-details-page__panel-action">
                        <span className="project-details-page__count-badge">
                            {experimentsCount}
                        </span>

                        <button
                            className="project-details-page__primary-button"
                            type="button"
                            onClick={() => {
                                createExperimentMutation.reset()
                                setIsCreateExperimentOpen(true)
                            }}
                        >
                            <Plus size={16} />
                            Добавить эксперимент
                        </button>
                    </div>
                </div>
            </div>

            <section className="project-details-page__header">
                <div className="project-details-page__heading">
                    <span className="project-details-page__icon">
                        <FolderKanban size={25} />
                    </span>

                    <div>
                        <span className="project-details-page__eyebrow">
                            ИССЛЕДОВАТЕЛЬСКИЙ ПРОЕКТ
                        </span>
                        <h2>{project.name}</h2>

                        <p>
                            {project.description ||
                                'Описание проекта не добавлено.'}
                        </p>
                    </div>
                </div>

                <div className="project-details-page__dates">
                    <span>
                        <CalendarDays size={15} />
                        Создан: {formatDate(project.createdAt)}
                    </span>

                    <span>
                        <Clock3 size={15} />
                        Обновлён: {formatDate(project.updatedAt)}
                    </span>
                </div>
            </section>

            <section className="project-details-page__summary">
                <div className="project-details-page__summary-item">
                    <span>Всего экспериментов</span>
                    <strong>{experimentsCount}</strong>
                </div>

                <div className="project-details-page__summary-item">
                    <span>Завершено</span>
                    <strong>
                        {
                            project.experiments.filter(
                                (experiment) =>
                                    experiment.status === 'Completed',
                            ).length
                        }
                    </strong>
                </div>

                <div className="project-details-page__summary-item">
                    <span>В работе и очереди</span>
                    <strong>
                        {
                            project.experiments.filter(
                                (experiment) =>
                                    experiment.status === 'Running' ||
                                    experiment.status === 'Queued',
                            ).length
                        }
                    </strong>
                </div>
            </section>

            <section className="project-details-page__experiments-panel">
                <div className="project-details-page__panel-heading">
                    <div>
                        <h3>Эксперименты проекта</h3>
                        <p>Список экспериментов, связанных с проектом</p>
                    </div>

                    <span className="project-details-page__count-badge">
                        {experimentsCount}
                    </span>
                </div>

                {project.experiments.length > 0 ? (
                    <div className="project-details-page__experiment-list">
                        {project.experiments.map((experiment) => (
                            <Link
                                to={`/experiments/${experiment.id}`}
                                className="project-details-page__experiment-item"
                                key={experiment.id}
                            >
                                <span className="project-details-page__experiment-icon">
                                    <FlaskConical size={19} />
                                </span>

                                <span className="project-details-page__experiment-info">
                                    <strong>{experiment.name}</strong>
                                    <span>
                                        {experiment.description ||
                                            'Описание не добавлено'}
                                    </span>
                                    <span className="project-details-page__experiment-date">
                                        Создан:{' '}
                                        {formatDate(experiment.createdAt)}
                                    </span>
                                </span>

                                <span
                                    className={`project-details-page__status-badge ${statusClasses[experiment.status]}`}
                                >
                                    {statusLabels[experiment.status]}
                                </span>

                                <ArrowUpRight
                                    className="project-details-page__experiment-arrow"
                                    size={17}
                                />
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="project-details-page__empty-state">
                        <span className="project-details-page__empty-icon">
                            <FlaskConical size={25} />
                        </span>

                        <h4>В проекте пока нет экспериментов</h4>

                        <p>
                            Здесь будут отображаться эксперименты, созданные в
                            рамках этого проекта.
                        </p>
                    </div>
                )}
            </section>

            {isEditOpen && (
                <div className="project-details-page__modal-overlay">
                    <section
                        className="project-details-page__modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-project-title"
                    >
                        <div className="project-details-page__modal-heading">
                            <div>
                                <span className="project-details-page__eyebrow">
                                    НАСТРОЙКИ ПРОЕКТА
                                </span>
                                <h3 id="edit-project-title">
                                    Редактирование проекта
                                </h3>
                                <p>Измените название или описание проекта.</p>
                            </div>

                            <button
                                type="button"
                                className="project-details-page__close-button"
                                onClick={closeEditModal}
                                disabled={updateMutation.isPending}
                                aria-label="Закрыть"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            className="project-details-page__form"
                            onSubmit={handleUpdate}
                        >
                            <div className="project-details-page__form-field">
                                <label htmlFor="edit-project-name">
                                    Название
                                </label>

                                <input
                                    id="edit-project-name"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    minLength={2}
                                    maxLength={120}
                                    required
                                />
                            </div>

                            <div className="project-details-page__form-field">
                                <label htmlFor="edit-project-description">
                                    Описание
                                </label>

                                <textarea
                                    id="edit-project-description"
                                    value={description}
                                    onChange={(event) =>
                                        setDescription(event.target.value)
                                    }
                                    maxLength={1000}
                                    rows={4}
                                />
                            </div>

                            {updateMutation.isError && (
                                <p
                                    className="project-details-page__error-message"
                                    role="alert"
                                >
                                    {updateMutation.error.message}
                                </p>
                            )}

                            <div className="project-details-page__form-actions">
                                <button
                                    type="button"
                                    className="project-details-page__secondary-button"
                                    onClick={closeEditModal}
                                    disabled={updateMutation.isPending}
                                >
                                    Отмена
                                </button>

                                <button
                                    type="submit"
                                    className="project-details-page__primary-button"
                                    disabled={
                                        updateMutation.isPending ||
                                        name.trim().length < 2
                                    }
                                >
                                    {updateMutation.isPending
                                        ? 'Сохранение...'
                                        : 'Сохранить'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {isCreateExperimentOpen && (
                <div className="project-details-page__modal-overlay">
                    <section
                        className="project-details-page__modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-experiment-title"
                    >
                        <div className="project-details-page__modal-heading">
                            <div>
                                <span className="project-details-page__eyebrow">
                                    НОВЫЙ ЭКСПЕРИМЕНТ
                                </span>
                                <h3 id="create-experiment-title">
                                    Создание эксперимента
                                </h3>
                                <p>Добавьте эксперимент в текущий проект.</p>
                            </div>

                            <button
                                type="button"
                                className="project-details-page__close-button"
                                onClick={closeCreateExperimentModal}
                                disabled={createExperimentMutation.isPending}
                                aria-label="Закрыть"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            className="project-details-page__form"
                            onSubmit={handleCreateExperiment}
                        >
                            <div className="project-details-page__form-field">
                                <label htmlFor="experiment-name">
                                    Название эксперимента
                                </label>

                                <input
                                    id="experiment-name"
                                    type="text"
                                    placeholder="Например, Проверка производительности"
                                    minLength={2}
                                    maxLength={120}
                                    value={experimentName}
                                    onChange={(event) =>
                                        setExperimentName(event.target.value)
                                    }
                                    required
                                    autoFocus
                                />

                                <span>От 2 до 120 символов.</span>
                            </div>

                            <div className="project-details-page__form-field">
                                <label htmlFor="experiment-description">
                                    Описание
                                </label>

                                <textarea
                                    id="experiment-description"
                                    placeholder="Опишите цель и особенности эксперимента..."
                                    maxLength={1000}
                                    rows={4}
                                    value={experimentDescription}
                                    onChange={(event) =>
                                        setExperimentDescription(
                                            event.target.value,
                                        )
                                    }
                                />

                                <span>
                                    {experimentDescription.length} / 1000
                                    символов.
                                </span>
                            </div>

                            <div className="project-details-page__status-info">
                                <span>Начальный статус</span>
                                <strong>Черновик</strong>
                            </div>

                            {createExperimentMutation.isError && (
                                <p
                                    className="project-details-page__error-message"
                                    role="alert"
                                >
                                    {createExperimentMutation.error.message}
                                </p>
                            )}

                            <div className="project-details-page__form-actions">
                                <button
                                    type="button"
                                    className="project-details-page__secondary-button"
                                    onClick={closeCreateExperimentModal}
                                    disabled={
                                        createExperimentMutation.isPending
                                    }
                                >
                                    Отмена
                                </button>

                                <button
                                    type="submit"
                                    className="project-details-page__primary-button"
                                    disabled={
                                        createExperimentMutation.isPending ||
                                        experimentName.trim().length < 2
                                    }
                                >
                                    {createExperimentMutation.isPending
                                        ? 'Создание...'
                                        : 'Создать эксперимент'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {isDeleteOpen && (
                <div className="project-details-page__modal-overlay">
                    <section
                        className="project-details-page__modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-project-title"
                        aria-describedby="delete-project-description"
                    >
                        <div className="project-details-page__delete-icon">
                            <Trash2 size={23} />
                        </div>

                        <div className="project-details-page__delete-heading">
                            <h3 id="delete-project-title">Удалить проект?</h3>

                            <p id="delete-project-description">
                                Проект «{project.name}» и все связанные с ним
                                эксперименты будут удалены. Это действие нельзя
                                отменить.
                            </p>
                        </div>

                        {deleteMutation.isError && (
                            <p
                                className="project-details-page__error-message"
                                role="alert"
                            >
                                {deleteMutation.error.message}
                            </p>
                        )}

                        <div className="project-details-page__form-actions">
                            <button
                                type="button"
                                className="project-details-page__secondary-button"
                                onClick={() => setIsDeleteOpen(false)}
                                disabled={deleteMutation.isPending}
                            >
                                Отмена
                            </button>

                            <button
                                type="button"
                                className="project-details-page__danger-button"
                                onClick={handleDelete}
                                disabled={deleteMutation.isPending}
                            >
                                {deleteMutation.isPending
                                    ? 'Удаление...'
                                    : 'Удалить проект'}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </main>
    )
}
