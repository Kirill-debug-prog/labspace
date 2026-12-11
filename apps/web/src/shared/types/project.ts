export interface Project {
    id: string
    name: string
    description: string
    ownerId: string
    createdAt: string
    updatedAt: string

    _count?: {
        experiments: number
    }
}

export interface ProjectExperiment {
    id: string
    name: string
    description: string
    status: 'Draft' | 'Queued' | 'Running' | 'Completed' | 'Failed'
    parameters: Record<string, unknown> | null
    projectId: string
    createdAt: string
    updatedAt: string
}

export interface ProjectDetails extends Project {
    experiments: ProjectExperiment[]

    _count: {
        experiments: number
    }
}

export interface CreateProjectData {
    name: string
    description: string
}

export type UpdateProjectData = Partial<CreateProjectData>
