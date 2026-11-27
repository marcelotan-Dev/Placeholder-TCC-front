import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
export default function PublicOnlyRoute({ children }) {
  const { user, ready } = useAuth()
  if (!ready) return <div className="route-loader">Carregando Placeholder...</div>
  return user ? <Navigate to="/app/dashboard" replace /> : children
}
