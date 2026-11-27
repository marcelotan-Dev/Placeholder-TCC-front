import { Link } from 'react-router-dom'
import MetricCard from '../components/MetricCard'
import StatusBadge from '../components/StatusBadge'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'

const toneFor = (status) => status === 'Concluído' ? 'success' : status === 'Executando' ? 'info' : status === 'Falhou' ? 'danger' : 'warning'

export default function Dashboard() {
  const { projects } = useAppData()
  const { user } = useAuth()
  const completed = projects.filter(p=>p.status==='Concluído').length
  const running = projects.filter(p=>p.status==='Executando').length
  const successRate = projects.length ? Math.round((completed / Math.max(1, projects.filter(p=>['Concluído','Falhou'].includes(p.status)).length)) * 100) : 0
  const sensitive = projects.reduce((sum,p)=>sum+(Number(p.sensitive)||0),0)
  const rows = [...projects].sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt)).slice(0,5)
  return <div className="page">
    <div className="page-heading"><div><span className="eyebrow">VISÃO GERAL</span><h1>Olá, {user?.firstName || 'usuário'} 👋</h1><p>Acompanhe suas migrações e os principais indicadores da plataforma.</p></div><Link className="btn btn--primary" to="/app/migration/new">+ Nova migração</Link></div>
    <div className="metrics-grid"><MetricCard icon="▦" value={projects.length} label="Projetos" helper="Salvos neste navegador"/><MetricCard icon="⇄" value={running} label="Em execução" helper="Processamento ativo" tone="purple"/><MetricCard icon="✓" value={completed} label="Concluídos" helper="Migrações finalizadas" tone="green"/><MetricCard icon="↗" value={`${successRate}%`} label="Taxa de sucesso" helper="Entre migrações finalizadas" tone="orange"/></div>
    <div className="dashboard-grid"><section className="panel panel--wide"><div className="panel__header"><div><h2>Migrações recentes</h2><p>Últimas atividades dos seus projetos.</p></div><Link to="/app/projects">Ver todos</Link></div><div className="table-wrap"><table><thead><tr><th>Projeto</th><th>Origem</th><th>Destino</th><th>Status</th><th>Progresso</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td><strong>{r.name}</strong></td><td>{r.source}</td><td>{r.target}</td><td><StatusBadge tone={toneFor(r.status)}>{r.status}</StatusBadge></td><td>{r.progress}%</td></tr>)}</tbody></table>{rows.length===0&&<div className="empty-state">Nenhum projeto ainda.</div>}</div></section>
      <section className="panel"><div className="panel__header"><div><h2>Proteção de dados</h2><p>Campos sensíveis identificados.</p></div></div><div className="donut"><div className="donut__circle"><strong>{sensitive}</strong><span>campos</span></div></div><div className="legend-list"><span><i className="dot dot--red"/>{sensitive} sensíveis</span><span><i className="dot dot--green"/>Regras configuráveis</span></div></section></div>
    <section className="panel"><div className="panel__header"><div><h2>Atividade rápida</h2><p>Ações mais comuns no Placeholder.</p></div></div><div className="quick-grid"><Link to="/app/migration/new">⇄<strong>Nova migração</strong><small>Inicie um novo fluxo</small></Link><Link to="/app/connections">⌁<strong>Nova conexão</strong><small>Cadastre um banco</small></Link><Link to="/app/reports">▤<strong>Relatórios</strong><small>Consulte resultados</small></Link><Link to="/app/audit">◉<strong>Auditoria</strong><small>Veja o histórico</small></Link></div></section>
  </div>
}
