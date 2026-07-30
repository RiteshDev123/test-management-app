import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { TestFlowProvider } from '@/context/TestFlowContext'
import { AppRouter } from '@/routes/AppRouter'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TestFlowProvider>
          <AppRouter />
        </TestFlowProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
