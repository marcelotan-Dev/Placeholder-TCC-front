import { useState } from 'react'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import { useAppData } from '../context/AppDataContext'

export default function Reports(){
 const { reports }=useAppData(); const [selected,setSelected]=useState(null)
 const exportCsv=()=>{const head='Projeto,Registros,Tabelas,Anonimizados,Tempo,Status\n';const rows=reports.map(r=>[r.project,r.records,r.tables,r.anonymized,r.duration,r.status].join(',')).join('\n');const blob=new Blob([head+rows],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='placeholder-relatorios.csv';a.click();URL.revokeObjectURL(a.href)}
 return <div className="page"><div className="page-heading"><div><span className="eyebrow">RELATÓRIOS</span><h1>Resultados das migrações</h1><p>Consulte métricas e exporte os resultados dos projetos.</p></div><button className="btn btn--secondary" onClick={exportCsv}>Exportar CSV</button></div><section className="panel"><div className="table-wrap"><table><thead><tr><th>Projeto</th><th>Registros</th><th>Tabelas</th><th>Anonimizados</th><th>Tempo</th><th>Status</th><th></th></tr></thead><tbody>{reports.map(r=><tr key={r.id}><td><strong>{r.project}</strong></td><td>{Number(r.records).toLocaleString('pt-BR')}</td><td>{r.tables}</td><td>{r.anonymized}</td><td>{r.duration}</td><td><StatusBadge tone={r.status==='Concluído'?'success':'danger'}>{r.status}</StatusBadge></td><td><button className="text-button" onClick={()=>setSelected(r)}>Visualizar</button></td></tr>)}</tbody></table></div></section>
 {selected&&<Modal title={`Relatório — ${selected.project}`} onClose={()=>setSelected(null)}><div className="report-detail"><div><span>Registros migrados</span><strong>{Number(selected.records).toLocaleString('pt-BR')}</strong></div><div><span>Tabelas</span><strong>{selected.tables}</strong></div><div><span>Campos anonimizados</span><strong>{selected.anonymized}</strong></div><div><span>Duração</span><strong>{selected.duration}</strong></div></div><div className="notice notice--success">✓ Migração validada e relatório armazenado no navegador.</div></Modal>}
 </div>
}
