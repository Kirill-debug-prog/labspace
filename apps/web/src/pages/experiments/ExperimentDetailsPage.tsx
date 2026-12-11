import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    FlaskConical,
    FolderKanban,
    Pencil,
    RefreshCw,
    Trash2,
    X,
} from 'lucide-react'

import {
    useDeleteExperiment,
    useExperiment,
    useUpdateExperiment,
} from '../../features/experiments/model/use-experiments'

import type { ExperimentStatus } from '../../features/experiments/api/experiments-api'

import './ExperimentDetailsPage.scss'

const statusLabels: Record<ExperimentStatus, string> = {
    Draft: 'Черновик',
    Queued: 'В очереди',
    Running: 'Выполняется',
    Completed: 'Завершён',
    Failed: 'Ошибка',
}

const statusClasses: Record<ExperimentStatus, string> = {
    Draft: 'experiment-details-page__status-badge--draft',
    Queued: 'experiment-details-page__status-badge--queued',
    Running: 'experiment-details-page__status-badge--running',
    Completed: 'experiment-details-page__status-badge--completed',
    Failed: 'experiment-details-page__status-badge--failed',
}

const statusOptions: ExperimentStatus[] = [
    'Draft',
    'Queued',
    'Running',
    'Completed',
    'Failed',
]

function formatDate(value: string): string {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return 'Дата не указана'
    }

    return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date)
}

export function ExperimentDetailsPage() {
    const { experimentId = '' } = useParams<{ experimentId: string }>()
    const navigate = useNavigate()

    const [isEditOpen, setIsEditOpen] = useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [status, setStatus] = useState<ExperimentStatus>('Draft')
    const [parameters, setParameters] = useState('{}')
    const [parametersError, setParametersError] = useState('')

    const {
        data: experiment,
        isPending,
        isError,
        error,
        refetch,
        isFetching,
    } = useExperiment(experimentId)

    const updateMutation = useUpdateExperiment()
    const deleteMutation = useDeleteExperiment()

    function openEditModal() {
        if (!experiment) {
            return
        }

        setName(experiment.name)
        setDescription(experiment.description)
        setStatus(experiment.status)
        setParameters(JSON.stringify(experiment.parameters ?? {}, null, 2))

        setParametersError('')
        updateMutation.reset()
        setIsEditOpen(true)
    }

    function closeEditModal() {
        if (updateMutation.isPending) {
            return
        }

        setIsEditOpen(false)
        setParametersError('')
        updateMutation.reset()
    }

    function handleUpdate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        let parsedParameters: unknown

        try {
            parsedParameters = JSON.parse(parameters.trim() || '{}')
        } catch {
            setParametersError('Проверьте синтаксис JSON.')
            return
        }

        if (
            parsedParameters === null ||
            typeof parsedParameters !== 'object' ||
            Array.isArray(parsedParameters)
        ) {
            setParametersError('Параметры должны быть JSON-объектом.')
            return
        }

        setParametersError('')

        updateMutation.mutate(
            {
                experimentId,
                data: {
                    name: name.trim(),
                    description: description.trim(),
                    status,
                    parameters: parsedParameters as Record<string, unknown>,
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
        if (!experiment) {
            return
        }

        deleteMutation.mutate(
            {
                experimentId: experiment.id,
                projectId: experiment.projectId,
            },
            {
                onSuccess: () => {
                    navigate(`/projects/${experiment.projectId}`, {
                        replace: true,
                    })
                },
            },
        )
    }

    if (!experimentId) {
        return (
            <main className="experiment-details-page__state">
                <h2>Эксперимент не найден</h2>
                <Link to="/projects">Вернуться к проектам</Link>
            </main>
        )
    }

    if (isPending) {
        return (
            <main className="experiment-details-page">
                <div className="experiment-details-page__skeleton-header" />
                <div className="experiment-details-page__skeleton-content" />
            </main>
        )
    }

    if (isError || !experiment) {
        return (
            <main className="experiment-details-page__state">
                <FlaskConical size={30} />

                <h2>Не удалось открыть эксперимент</h2>

                <p>{error?.message ?? 'Эксперимент не найден.'}</p>

                <div className="experiment-details-page__state-actions">
                    <button
                        type="button"
                        className="experiment-details-page__primary-button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                    >
                        <RefreshCw size={16} />
                        Повторить
                    </button>

                    <Link
                        to="/projects"
                        className="experiment-details-page__secondary-button"
                    >
                        К проектам
                    </Link>
                </div>
            </main>
        )
    }

    const hasParameters =
        experiment.parameters !== null &&
        Object.keys(experiment.parameters).length > 0

    return (
        <main className="experiment-details-page">
            <div className="experiment-details-page__top-actions">
                <Link
                    to={`/projects/${experiment.projectId}`}
                    className="experiment-details-page__back-link"
                >
                    <ArrowLeft size={17} />
                    Вернуться к проекту
                </Link>

                <div className="experiment-details-page__actions">
                    <button
                        type="button"
                        className="experiment-details-page__edit-button"
                        onClick={openEditModal}
                    >
                        <Pencil size={15} />
                        Редактировать
                    </button>

                    <button
                        type="button"
                        className="experiment-details-page__delete-button"
                        onClick={() => {
                            deleteMutation.reset()
                            setIsDeleteOpen(true)
                        }}
                    >
                        <Trash2 size={15} />
                        Удалить
                    </button>
                </div>
            </div>

            <section className="experiment-details-page__header">
                <div className="experiment-details-page__heading">
                    <span className="experiment-details-page__icon">
                        <FlaskConical size={25} />
                    </span>

                    <div className="experiment-details-page__heading-content">
                        <span className="experiment-details-page__eyebrow">
                            ЦИФРОВОЙ ЭКСПЕРИМЕНТ
                        </span>

                        <h2>{experiment.name}</h2>

                        <p>
                            {experiment.description ||
                                'Описание эксперимента не добавлено.'}
                        </p>

                        <span
                            className={`experiment-details-page__status-badge ${statusClasses[experiment.status]}`}
                        >
                            {statusLabels[experiment.status]}
                        </span>
                    </div>
                </div>

                <Link
                    to={`/projects/${experiment.projectId}`}
                    className="experiment-details-page__project-link"
                >
                    <FolderKanban size={16} />
                    Открыть проект
                </Link>
            </section>

            <section className="experiment-details-page__metadata-grid">
                <div className="experiment-details-page__metadata-card">
                    <span className="experiment-details-page__metadata-icon">
                        <CalendarDays size={18} />
                    </span>

                    <div>
                        <span>Создан</span>
                        <strong>{formatDate(experiment.createdAt)}</strong>
                    </div>
                </div>

                <div className="experiment-details-page__metadata-card">
                    <span className="experiment-details-page__metadata-icon">
                        <Clock3 size={18} />
                    </span>

                    <div>
                        <span>Последнее изменение</span>
                        <strong>{formatDate(experiment.updatedAt)}</strong>
                    </div>
                </div>
            </section>

            <section className="experiment-details-page__parameters-panel">
                <div className="experiment-details-page__panel-heading">
                    <div>
                        <h3>Параметры эксперимента</h3>
                        <p>Настройки и дополнительные данные в формате JSON</p>
                    </div>

                    <span className="experiment-details-page__json-badge">
                        JSON
                    </span>
                </div>

                {hasParameters ? (
                    <pre className="experiment-details-page__json-content">
                        {JSON.stringify(experiment.parameters, null, 2)}
                    </pre>
                ) : (
                    <div className="experiment-details-page__empty-state">
                        <FlaskConical size={23} />

                        <h4>Параметры не заданы</h4>

                        <p>
                            Вы можете добавить настройки эксперимента, нажав
                            кнопку «Редактировать».
                        </p>
                    </div>
                )}
            </section>

            {isEditOpen && (
                <div className="experiment-details-page__modal-overlay">
                    <section
                        className="experiment-details-page__modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-experiment-title"
                    >
                        <div className="experiment-details-page__modal-heading">
                            <div>
                                <span className="experiment-details-page__eyebrow">
                                    НАСТРОЙКИ ЭКСПЕРИМЕНТА
                                </span>
                                <h3 id="edit-experiment-title">
                                    Редактирование эксперимента
                                </h3>
                                <p>Измените данные и текущий статус.</p>
                            </div>

                            <button
                                type="button"
                                className="experiment-details-page__close-button"
                                onClick={closeEditModal}
                                disabled={updateMutation.isPending}
                                aria-label="Закрыть"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            className="experiment-details-page__form"
                            onSubmit={handleUpdate}
                        >
                            <div className="experiment-details-page__form-field">
                                <label htmlFor="edit-experiment-name">
                                    Название
                                </label>

                                <input
                                    id="edit-experiment-name"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    minLength={2}
                                    maxLength={120}
                                    required
                                />
                            </div>

                            <div className="experiment-details-page__form-field">
                                <label htmlFor="edit-experiment-description">
                                    Описание
                                </label>

                                <textarea
                                    id="edit-experiment-description"
                                    value={description}
                                    onChange={(event) =>
                                        setDescription(event.target.value)
                                    }
                                    maxLength={1000}
                                    rows={3}
                                />
                            </div>

                            <div className="experiment-details-page__form-field">
                                <label htmlFor="edit-experiment-status">
                                    Статус
                                </label>

                                <select
                                    id="edit-experiment-status"
                                    value={status}
                                    onChange={(event) =>
                                        setStatus(
                                            event.target
                                                .value as ExperimentStatus,
                                        )
                                    }
                                >
                                    {statusOptions.map((option) => (
                                        <option value={option} key={option}>
                                            {statusLabels[option]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="experiment-details-page__form-field">
                                <label htmlFor="edit-experiment-parameters">
                                    Параметры (JSON)
                                </label>

                                <textarea
                                    id="edit-experiment-parameters"
                                    className="experiment-details-page__json-input"
                                    value={parameters}
                                    onChange={(event) => {
                                        setParameters(event.target.value)
                                        setParametersError('')
                                    }}
                                    rows={7}
                                    spellCheck={false}
                                    placeholder={
                                        '{\n  "iterations": 100,\n  "mode": "test"\n}'
                                    }
                                />

                                <span>
                                    Укажите JSON-объект. Можно оставить пустым.
                                </span>
                            </div>

                            {parametersError && (
                                <p
                                    className="experiment-details-page__error-message"
                                    role="alert"
                                >
                                    {parametersError}
                                </p>
                            )}

                            {updateMutation.isError && (
                                <p
                                    className="experiment-details-page__error-message"
                                    role="alert"
                                >
                                    {updateMutation.error.message}
                                </p>
                            )}

                            <div className="experiment-details-page__form-actions">
                                <button
                                    type="button"
                                    className="experiment-details-page__secondary-button"
                                    onClick={closeEditModal}
                                    disabled={updateMutation.isPending}
                                >
                                    Отмена
                                </button>

                                <button
                                    type="submit"
                                    className="experiment-details-page__primary-button"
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

            {isDeleteOpen && (
                <div className="experiment-details-page__modal-overlay">
                    <section
                        className="experiment-details-page__modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-experiment-title"
                        aria-describedby="delete-experiment-description"
                    >
                        <div className="experiment-details-page__delete-icon">
                            <Trash2 size={23} />
                        </div>

                        <div className="experiment-details-page__delete-heading">
                            <h3 id="delete-experiment-title">
                                Удалить эксперимент?
                            </h3>

                            <p id="delete-experiment-description">
                                Эксперимент «{experiment.name}» будет удалён.
                                Это действие нельзя отменить.
                            </p>
                        </div>

                        {deleteMutation.isError && (
                            <p
                                className="experiment-details-page__error-message"
                                role="alert"
                            >
                                {deleteMutation.error.message}
                            </p>
                        )}

                        <div className="experiment-details-page__form-actions">
                            <button
                                type="button"
                                className="experiment-details-page__secondary-button"
                                onClick={() => setIsDeleteOpen(false)}
                                disabled={deleteMutation.isPending}
                            >
                                Отмена
                            </button>

                            <button
                                type="button"
                                className="experiment-details-page__danger-button"
                                onClick={handleDelete}
                                disabled={deleteMutation.isPending}
                            >
                                {deleteMutation.isPending
                                    ? 'Удаление...'
                                    : 'Удалить'}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </main>
    )
}
