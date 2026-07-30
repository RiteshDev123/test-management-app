import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute'
import { LoginPage } from '@/pages/Login/LoginPage'
import { DashboardPage } from '@/pages/Dashboard/DashboardPage'
import { CreateTestPage } from '@/pages/CreateTest/CreateTestPage'
import { AddQuestionsPage } from '@/pages/AddQuestions/AddQuestionsPage'
import { PreviewPublishPage } from '@/pages/PreviewPublish/PreviewPublishPage'
import { ROUTES } from '@/utils/constants'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
        <Route path={ROUTES.CREATE_TEST} element={<CreateTestPage />} />
        <Route path="/tests/:id/edit" element={<CreateTestPage />} />
        <Route path="/tests/:id/questions" element={<AddQuestionsPage />} />
        <Route path="/tests/:id/preview" element={<PreviewPublishPage />} />
      </Route>

      <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  )
}
