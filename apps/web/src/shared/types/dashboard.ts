export interface DashboardProject {
    id: string
    name: string
    description: string
    updatedAt: string
    _count: {
        experiments: number
    }
}

export interface DashboardSummary {
    projectsCount: number
    experimentsCount: number
    completedExperimentsCount: number
    activeExperimentsCount: number
    recentProjects: DashboardProject[]
}
