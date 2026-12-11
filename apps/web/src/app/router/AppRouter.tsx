import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../layout/AppLayout'
import { DashboardPage } from '../../pages/dashboard/DashboardPage'
import { ProjectsPage } from '../../pages/projects/ProjectsPage'
import { ProjectDetailsPage } from '../../pages/projects/ProjectDetailsPage'
import { ExperimentDetailsPage } from '../../pages/experiments/ExperimentDetailsPage'
import { LoginPage } from '../../pages/login/LoginPage'
import { RegisterPage } from '../../pages/register/RegisterPage'
import { NotFoundPage } from '../../pages/NotFoundPage'
import { PublicRoute } from './guards/PublicRoute'
import { ProtectedRoute } from './guards/ProtectedRoute'

export function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Публичные страницы */}
            <Route element={<PublicRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Основная часть приложения */}
            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route
                        path="/projects/:projectId"
                        element={<ProjectDetailsPage />}
                    />
                    <Route
                        path="/experiments/:experimentId"
                        element={<ExperimentDetailsPage />}
                    />
                </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    )
}
