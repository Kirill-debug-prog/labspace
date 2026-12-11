import { apiRequest } from '../../../shared/api/api-client'

import type { ProjectExperiment } from '../../../shared/types/project'

export type ExperimentStatus =
    'Draft' | 'Queued' | 'Running' | 'Completed' | 'Failed'

export interface CreateExperimentData {
    name: string
    description: string
    status?: ExperimentStatus
    parameters?: Record<string, unknown>
}

export type UpdateExperimentData = Partial<CreateExperimentData>

// Получение экспиремента конкретного проекта
export function getProjectExperiments(projectId: string, signal?: AbortSignal) {
    return apiRequest<ProjectExperiment[]>(
        `/projects/${encodeURIComponent(projectId)}/experiments`,
        { signal },
    )
}

// Получение одного эксперемента
export function getExperiment(experimentId: string, signal?: AbortSignal) {
    return apiRequest<ProjectExperiment>(
        `/experiments/${encodeURIComponent(experimentId)}`,
        { signal },
    )
}

// Создание экспиремента внутри проекта
export function createExperiment(
    projectId: string,
    data: CreateExperimentData,
) {
    return apiRequest<ProjectExperiment>(
        `/projects/${encodeURIComponent(projectId)}/experiments`,
        {
            method: 'POST',
            body: JSON.stringify(data),
        },
    )
}

// Изменение эксперимента
export function updateExperiment(
    experimentId: string,
    data: UpdateExperimentData,
) {
    return apiRequest<ProjectExperiment>(
        `/experiments/${encodeURIComponent(experimentId)}`,
        {
            method: 'PATCH',
            body: JSON.stringify(data),
        },
    )
}

// Удаление эксперимента
export async function deleteExperiment(experimentId: string): Promise<void> {
    await apiRequest<unknown>(
        `/experiments/${encodeURIComponent(experimentId)}`,
        {
            method: 'DELETE',
        },
    )
}
