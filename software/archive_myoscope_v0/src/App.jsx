import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { SerialProvider } from './context/SerialContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import Shell from './components/layout/Shell.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'
import Landing from './pages/Landing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Sessions from './pages/Sessions.jsx'
import SessionDetail from './pages/SessionDetail.jsx'
import Analytics from './pages/Analytics.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <SerialProvider>
            <Routes>
              <Route element={<Shell />}>
                <Route index element={<Landing />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route
                  path="sessions"
                  element={
                    <ProtectedRoute>
                      <Sessions />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="sessions/:id"
                  element={
                    <ProtectedRoute>
                      <SessionDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="analytics"
                  element={
                    <ProtectedRoute>
                      <Analytics />
                    </ProtectedRoute>
                  }
                />
                <Route path="login" element={<Login />} />
                <Route path="signup" element={<Signup />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </SerialProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
