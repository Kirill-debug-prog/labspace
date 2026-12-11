import { apiRequest } from '../../../shared/api/api-client'

import type {
    CreateProjectData,
    Project,
    ProjectDetails,
    UpdateProjectData,
} from '../../../shared/types/project'

//Получение всех проектов
export function getProjects(signal?: AbortSignal) {
    return apiRequest<Project[]>('/projects', { signal })
}

// Получение одного проекта
export function getProject(projectId: string, signal?: AbortSignal) {
    return apiRequest<ProjectDetails>(
        `/projects/${encodeURIComponent(projectId)}`,
        { signal },
    )
}

// Создание нового проекта
export function createProject(data: CreateProjectData) {
    return apiRequest<Project>('/projects', {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

// Обновление проекта
export function updateProject(projectId: string, data: UpdateProjectData) {
    return apiRequest<Project>(`/projects/${encodeURIComponent(projectId)}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
    })
}

// Удаление проекта
export async function deleteProject(projectId: string): Promise<void> {
    await apiRequest<unknown>(`/projects/${encodeURIComponent(projectId)}`, {
        method: 'DELETE',
    })
}
