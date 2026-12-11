import { useQuery } from '@tanstack/react-query'
import { getProject } from '../api/projects-api'
import { projectQueryKey } from './use-projects'

export function useProject(projectId: string) {
    return useQuery({
        queryKey: projectQueryKey(projectId),

        queryFn: ({ signal }) => getProject(projectId, signal),

        enabled: Boolean(projectId),
    })
}
