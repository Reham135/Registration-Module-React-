import { Navigate, Route, Routes } from 'react-router-dom'
import { RegisterPage } from './features/registration/RegisterPage'
import { ViewRegistrationPage } from './features/registration/ViewRegistrationPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/register" replace />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/view/:id" element={<ViewRegistrationPage />} />
      <Route path="*" element={<Navigate to="/register" replace />} />
    </Routes>
  )
}

export default App
