import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ email:'', password:'', remember:true })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault(); setError('')
    if (!form.email.trim() || !form.password) return setError('Preencha e-mail e senha.')
    setLoading(true)
    try {
      await login(form)
      navigate(location.state?.from || '/app/dashboard', { replace:true })
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-aside">
        <Logo />
        <div><span className="eyebrow">PLACEHOLDER</span><h1>Conecte. Analise. Proteja. Migre.</h1><p>Uma experiência guiada para modernização de dados com apoio de IA.</p></div>
        <div className="auth-aside__card"><span>✦</span><div><strong>IA com supervisão humana</strong><small>Sugestões transparentes e editáveis em cada etapa.</small></div></div>
      </div>
      <div className="auth-panel">
        <form className="auth-card" onSubmit={submit} noValidate>
          <Logo />
          <div className="auth-title"><h2>Bem-vindo novamente</h2><p>Acesse sua conta para continuar.</p></div>
          <div className="demo-credentials"><strong>Conta de demonstração</strong><span>demo@placeholder.com</span><span>Placeholder@123</span><button type="button" className="text-button" onClick={()=>setForm({...form,email:'demo@placeholder.com',password:'Placeholder@123'})}>Preencher automaticamente</button></div>
          {error && <div className="notice notice--danger">⚠ {error}</div>}
          <label>E-mail<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="seu@email.com" autoComplete="email" /></label>
          <label>Senha<div className="password-field"><input type={show ? 'text' : 'password'} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••••" autoComplete="current-password"/><button type="button" onClick={() => setShow(!show)}>{show ? 'Ocultar' : 'Mostrar'}</button></div></label>
          <div className="form-row"><label className="checkbox"><input type="checkbox" checked={form.remember} onChange={e=>setForm({...form,remember:e.target.checked})}/> Lembrar de mim</label><Link to="/forgot-password">Esqueceu sua senha?</Link></div>
          <button className="btn btn--primary btn--block" disabled={loading}>{loading ? 'Validando...' : 'Entrar'}</button>
          <p className="auth-switch">Não possui conta? <Link to="/register">Criar conta</Link></p>
        </form>
      </div>
    </div>
  )
}
