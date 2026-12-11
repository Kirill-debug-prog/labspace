import { apiRequest } from '../../../shared/api/api-client'
import type { DashboardSummary } from '../../../shared/types/dashboard'

export function getDashboardSummary(signal?: AbortSignal) {
    return apiRequest<DashboardSummary>('/dashboard/summary', {
        signal,
    })
}
