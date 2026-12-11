export interface User {
    id: string
    name: string
    email: string
}

export interface Project {
    id: string
    name: string
    description: string
    ownerId: string
    createdAt: string
}

export interface Experiment {
    id: string
    name: string
    description: string
    status: ExperimentStatus
    projectId: string
}

export type ExperimentStatus =
    'Draft' | 'Queued' | 'Running' | 'Completed' | 'Failed'
