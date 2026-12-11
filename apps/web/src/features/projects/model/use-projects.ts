import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
    createProject,
    deleteProject,
    getProjects,
    updateProject,
} from '../api/projects-api'
import type {
    CreateProjectData,
    UpdateProjectData,
} from '../../../shared/types/project'

export const projectsQueryKey = ['projects'] as const

export function projectQueryKey(projectId: string) {
    return ['projects', projectId] as const
}

// Получение списка проектов
export function useProjects() {
    return useQuery({
        queryKey: projectsQueryKey,
        queryFn: ({ signal }) => getProjects(signal),
    })
}

// Создание нового проекта
export function useCreateProject() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (data: CreateProjectData) => createProject(data),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: projectsQueryKey }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })
}

// Обновление проекта
export function useUpdateProject() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            projectId,
            data,
        }: {
            projectId: string
            data: UpdateProjectData
        }) => updateProject(projectId, data),

        onSuccess: async (_, variables) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: projectsQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: projectQueryKey(variables.projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })
}

// Удаление проекта
export function useDeleteProject() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (projectId: string) => deleteProject(projectId),

        onSuccess: async (_, projectId) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: projectsQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: projectQueryKey(projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })
}
