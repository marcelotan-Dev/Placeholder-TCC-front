import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Topbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const initials = `${user?.firstName?.[0] || 'U'}${user?.lastName?.[0] || ''}`.toUpperCase()
  const signOut = () => { logout(); navigate('/login') }
  return (
    <header className="topbar">
      <div className="topbar__search">⌕ <input placeholder="Buscar projetos, migrações..." aria-label="Busca" /></div>
      <div className="topbar__actions">
        <button className="icon-button" aria-label="Notificações" title="Sem novas notificações">🔔</button>
        <Link className="user-chip" to="/app/profile">
          <span className="avatar">{initials}</span>
          <span><strong>{user?.firstName} {user?.lastName}</strong><small>{user?.role || 'Usuário'}</small></span>
        </Link>
        <button className="btn btn--secondary btn--sm" onClick={signOut}>Sair</button>
      </div>
    </header>
  )
}
