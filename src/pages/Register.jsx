import { Link, useNavigate } from 'react-router-dom'
import { useMemo, useState } from 'react'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', company:'', password:'', confirm:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const rules = useMemo(() => ({ length:form.password.length >= 8, upper:/[A-Z]/.test(form.password), lower:/[a-z]/.test(form.password), number:/\d/.test(form.password), special:/[^A-Za-z0-9]/.test(form.password) }), [form.password])
  const score = Object.values(rules).filter(Boolean).length
  const set = (key) => (e) => setForm(v => ({ ...v, [key]:e.target.value }))

  const submit = async (e) => {
    e.preventDefault(); setError('')
    if (!form.firstName.trim() || !form.lastName.trim()) return setError('Informe nome e sobrenome.')
    if (!validEmail(form.email)) return setError('Informe um e-mail válido.')
    if (!Object.values(rules).every(Boolean)) return setError('A senha precisa atender a todos os requisitos.')
    if (form.password !== form.confirm) return setError('As senhas não coincidem.')
    setLoading(true)
    try { await register(form); navigate('/app/dashboard', { replace:true }) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="auth-page auth-page--register">
      <div className="auth-aside"><Logo/><div><span className="eyebrow">COMECE EM MINUTOS</span><h1>Crie seu espaço de migração.</h1><p>Organize projetos, conexões, regras de anonimização e relatórios em uma única plataforma.</p></div><div className="auth-bullets"><span>✓ Fluxo guiado em 7 etapas</span><span>✓ Detecção visual de dados sensíveis</span><span>✓ Histórico e auditoria</span></div></div>
      <div className="auth-panel"><form className="auth-card auth-card--wide" onSubmit={submit} noValidate><Logo/><div className="auth-title"><h2>Crie sua conta</h2><p>Os dados ficam salvos neste navegador para a demonstração.</p></div>
        {error && <div className="notice notice--danger">⚠ {error}</div>}
        <div className="grid-2"><label>Nome<input value={form.firstName} onChange={set('firstName')} placeholder="Marcelo"/></label><label>Sobrenome<input value={form.lastName} onChange={set('lastName')} placeholder="Tan"/></label></div>
        <label>E-mail<input type="email" value={form.email} onChange={set('email')} placeholder="marcelo@email.com"/></label>
        <label>Empresa / Organização<input value={form.company} onChange={set('company')} placeholder="Sua empresa"/></label>
        <label>Senha<input type="password" value={form.password} onChange={set('password')} placeholder="••••••••"/></label>
        <div className="password-strength"><div>{[1,2,3,4,5].map(n => <span key={n} className={n <= score ? 'on' : ''}/>)}</div><strong>{score <= 1 ? 'Fraca' : score <= 3 ? 'Média' : score === 4 ? 'Boa' : 'Forte'}</strong></div>
        <div className="password-rules"><span className={rules.length?'ok':''}>✓ 8 caracteres</span><span className={rules.upper?'ok':''}>✓ maiúscula</span><span className={rules.lower?'ok':''}>✓ minúscula</span><span className={rules.number?'ok':''}>✓ número</span><span className={rules.special?'ok':''}>✓ caractere especial</span></div>
        <label>Confirmar senha<input type="password" value={form.confirm} onChange={set('confirm')} placeholder="••••••••"/></label>
        <button className="btn btn--primary btn--block" disabled={loading}>{loading?'Criando conta...':'Criar conta'}</button>
        <p className="auth-switch">Já possui uma conta? <Link to="/login">Entrar</Link></p>
      </form></div>
    </div>
  )
}
