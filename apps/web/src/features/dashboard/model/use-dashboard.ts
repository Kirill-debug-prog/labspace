import { useQuery } from '@tanstack/react-query'
import { getDashboardSummary } from '../api/dashboard-api'

export const dashboardQueryKey = ['dashboard', 'summary'] as const

export function useDashboard() {
    return useQuery({
        queryKey: dashboardQueryKey,
        queryFn: ({ signal }) => getDashboardSummary(signal),
    })
}
