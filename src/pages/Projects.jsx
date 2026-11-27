import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import StatusBadge from '../components/StatusBadge'
import { useAppData } from '../context/AppDataContext'

const toneFor = s => s==='Concluído'?'success':s==='Executando'?'info':s==='Falhou'?'danger':'warning'
export default function Projects(){
  const { projects, deleteProject } = useAppData()
  const [filter,setFilter]=useState('Todos')
  const [query,setQuery]=useState('')
  const filtered=useMemo(()=>projects.filter(p=>(filter==='Todos'||p.status===filter)&&p.name.toLowerCase().includes(query.toLowerCase())),[projects,filter,query])
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">PROJETOS</span><h1>Projetos de migração</h1><p>Organize e acompanhe suas migrações de dados.</p></div><Link className="btn btn--primary" to="/app/migration/new">+ Novo projeto</Link></div>
    <div className="toolbar"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar projeto..."/><div className="filter-row">{['Todos','Em preparação','Executando','Concluído','Falhou'].map(f=><button key={f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
    <div className="project-grid">{filtered.map(p=><article className="project-card" key={p.id}><div className="project-card__top"><div className="project-icon">▦</div><StatusBadge tone={toneFor(p.status)}>{p.status}</StatusBadge></div><h3>{p.name}</h3><p>{p.source} <span>→</span> {p.target}</p><div className="progress"><span style={{width:`${p.progress}%`}}/></div><div className="project-card__footer"><small>{p.progress}% concluído</small><button className="danger-link" onClick={()=>{if(confirm(`Excluir o projeto "${p.name}"?`)) deleteProject(p.id)}}>Excluir</button></div></article>)}</div>
    {filtered.length===0&&<div className="empty-state panel">Nenhum projeto encontrado para este filtro.</div>}
  </div>
}
