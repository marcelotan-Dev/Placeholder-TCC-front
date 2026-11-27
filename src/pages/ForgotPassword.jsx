import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const { requestReset, verifyResetCode, resetPassword } = useAuth()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [demoCode, setDemoCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  const send = (e) => { e.preventDefault(); setError(''); try { const generated=requestReset(email); setDemoCode(generated); setStep(2) } catch(err){ setError(err.message) } }
  const verify = (e) => { e.preventDefault(); setError(''); try { verifyResetCode(email, code); setStep(3) } catch(err){ setError(err.message) } }
  const reset = async (e) => { e.preventDefault(); setError(''); if(password.length<8) return setError('A nova senha deve ter pelo menos 8 caracteres.'); if(password!==confirm) return setError('As senhas não coincidem.'); await resetPassword(email,password); setStep(4) }

  return <div className="auth-page auth-page--center"><div className="auth-card"><Logo/><Link className="back-link" to="/login">← Voltar para o login</Link><div className="auth-title"><h2>Recuperar senha</h2><p>Fluxo funcional em modo de demonstração.</p></div>
    <div className="recovery-steps">{[1,2,3,4].map((n,i)=><span key={n} className={step>=n?'active':''}>{step>n?'✓':n}<small>{['E-mail','Código','Nova senha','Concluído'][i]}</small></span>)}</div>
    {error && <div className="notice notice--danger">⚠ {error}</div>}
    {step===1 && <form onSubmit={send}><div className="recovery-icon">✉</div><label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="demo@placeholder.com" required/></label><button className="btn btn--primary btn--block">Enviar código</button></form>}
    {step===2 && <form onSubmit={verify}><div className="notice notice--info"><strong>Modo demonstração:</strong> seu código é <b>{demoCode}</b>. Em produção ele seria enviado por e-mail.</div><label>Código de 6 dígitos<input value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="000000" inputMode="numeric"/></label><button className="btn btn--primary btn--block">Validar código</button></form>}
    {step===3 && <form onSubmit={reset}><label>Nova senha<input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirmar nova senha<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><button className="btn btn--primary btn--block">Alterar senha</button></form>}
    {step===4 && <div className="center-stack"><div className="recovery-icon recovery-icon--success">✓</div><h3>Senha alterada com sucesso</h3><p>Você já pode entrar usando a nova senha.</p><button className="btn btn--primary btn--block" onClick={()=>navigate('/login')}>Ir para o login</button></div>}
  </div></div>
}
