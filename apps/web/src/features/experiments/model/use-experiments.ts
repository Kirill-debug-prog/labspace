import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
    createExperiment,
    deleteExperiment,
    getExperiment,
    getProjectExperiments,
    updateExperiment,
} from '../api/experiments-api'

import type {
    CreateExperimentData,
    UpdateExperimentData,
} from '../api/experiments-api'

import {
    projectQueryKey,
    projectsQueryKey,
} from '../../projects/model/use-projects'

export const experimentsQueryKey = ['experiments'] as const

export function experimentQueryKey(experimentId: string) {
    return [...experimentsQueryKey, experimentId] as const
}

export function projectExperimentsQueryKey(projectId: string) {
    return [...experimentsQueryKey, 'project', projectId] as const
}

// Получение экспериментов проекта
export function useProjectExperiments(projectId: string) {
    return useQuery({
        queryKey: projectExperimentsQueryKey(projectId),
        queryFn: ({ signal }) => getProjectExperiments(projectId, signal),
        enabled: Boolean(projectId),
    })
}

// Получение одного эксперимента
export function useExperiment(experimentId: string) {
    return useQuery({
        queryKey: experimentQueryKey(experimentId),
        queryFn: ({ signal }) => getExperiment(experimentId, signal),
        enabled: Boolean(experimentId),
    })
}

// Создание эксперимента
export function useCreateExperiment() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            projectId,
            data,
        }: {
            projectId: string
            data: CreateExperimentData
        }) => createExperiment(projectId, data),

        onSuccess: async (_, variables) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: projectExperimentsQueryKey(variables.projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectQueryKey(variables.projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectsQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })
}

// Обновление эксперимента
export function useUpdateExperiment() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            experimentId,
            data,
        }: {
            experimentId: string
            data: UpdateExperimentData
        }) => updateExperiment(experimentId, data),

        onSuccess: async (experiment) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: experimentQueryKey(experiment.id),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectExperimentsQueryKey(experiment.projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectQueryKey(experiment.projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectsQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })
}

// Удаление эксперимента
export function useDeleteExperiment() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            experimentId,
        }: {
            experimentId: string
            projectId: string
        }) => deleteExperiment(experimentId),

        onSuccess: async (_, variables) => {
            await Promise.all([
                queryClient.removeQueries({
                    queryKey: experimentQueryKey(variables.experimentId),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectExperimentsQueryKey(variables.projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectQueryKey(variables.projectId),
                }),
                queryClient.invalidateQueries({
                    queryKey: projectsQueryKey,
                }),
                queryClient.invalidateQueries({
                    queryKey: ['dashboard'],
                }),
            ])
        },
    })
}
