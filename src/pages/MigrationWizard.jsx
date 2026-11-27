import { useEffect, useMemo, useRef, useState } from 'react'
import Stepper from '../components/Stepper'
import StatusBadge from '../components/StatusBadge'
import { useAppData } from '../context/AppDataContext'

const sensitiveBase = [
  {field:'id',type:'NUMBER',sensitive:false,confidence:'—',suggestion:'—',decision:'none'},
  {field:'nome',type:'VARCHAR',sensitive:true,confidence:'98%',suggestion:'Substituição',decision:'pending'},
  {field:'email',type:'VARCHAR',sensitive:true,confidence:'96%',suggestion:'Hash',decision:'pending'},
  {field:'cpf',type:'VARCHAR',sensitive:true,confidence:'99%',suggestion:'Máscara',decision:'pending'},
  {field:'telefone',type:'VARCHAR',sensitive:true,confidence:'95%',suggestion:'Máscara',decision:'pending'},
  {field:'data_nascimento',type:'DATE',sensitive:true,confidence:'97%',suggestion:'Generalização',decision:'pending'},
  {field:'cidade',type:'VARCHAR',sensitive:false,confidence:'—',suggestion:'—',decision:'none'},
]
const mappingBase = [
  {source:'id',target:'customer_id',confidence:'94%'},{source:'nome',target:'name',confidence:'92%'},{source:'email',target:'email',confidence:'96%'},{source:'cpf',target:'document',confidence:'98%'},{source:'data_nascimento',target:'birth_date',confidence:'90%'},
]
const anonBase = [
  {field:'nome',sensitive:true,technique:'Substituição',before:'Marcelo Tan',after:'Cliente_4821'},
  {field:'cpf',sensitive:true,technique:'Máscara',before:'123.456.789-10',after:'***.***.789-**'},
  {field:'email',sensitive:true,technique:'Hash',before:'marcelo@email.com',after:'a91bc23...'},
  {field:'telefone',sensitive:true,technique:'Máscara',before:'(11) 91234-5678',after:'(**) *****-5678'},
  {field:'cidade',sensitive:false,technique:'Nenhuma',before:'São Paulo',after:'São Paulo'},
]
const emptyConn=(type,port,database)=>({type,host:'localhost',port,database,user:'admin',password:'password123'})

export default function MigrationWizard() {
  const { addProject, updateProject, addReport, addAudit } = useAppData()
  const [step,setStep]=useState(1)
  const [projectName,setProjectName]=useState('Nova migração')
  const [source,setSource]=useState(emptyConn('Oracle','1521','ORCL'))
  const [target,setTarget]=useState(emptyConn('PostgreSQL','5432','placeholder_prod'))
  const [tested,setTested]=useState({source:false,target:false})
  const [testing,setTesting]=useState('')
  const [error,setError]=useState('')
  const [analysis,setAnalysis]=useState(sensitiveBase)
  const [mappings,setMappings]=useState(mappingBase)
  const [anon,setAnon]=useState(anonBase)
  const [progress,setProgress]=useState(0)
  const [running,setRunning]=useState(false)
  const [projectId,setProjectId]=useState(null)
  const savedResult=useRef(false)

  useEffect(()=>{
    if(!running) return
    if(progress>=100){setRunning(false);return}
    const id=setTimeout(()=>setProgress(p=>Math.min(100,p+5)),180)
    return()=>clearTimeout(id)
  },[running,progress])

  useEffect(()=>{
    if(progress===100 && projectId && !savedResult.current){
      savedResult.current=true
      updateProject(projectId,{status:'Concluído',progress:100,records:35482,sensitive:anon.filter(x=>x.technique!=='Nenhuma').length})
      addReport({project:projectName,records:35482,tables:18,anonymized:anon.filter(x=>x.technique!=='Nenhuma').length,duration:'04:32',status:'Concluído'})
      addAudit('Migração concluída',`${projectName} · 35.482 registros`)
    }
  },[progress,projectId])

  const stageStatus=useMemo(()=>progress<20?'CLIENTES':progress<45?'PEDIDOS':progress<70?'PRODUTOS':progress<90?'ENDERECOS':progress<100?'PAGAMENTOS':'Finalizado',[progress])
  const validateConn=(conn)=>conn.host.trim()&&conn.port.trim()&&conn.database.trim()&&conn.user.trim()&&conn.password
  const testConnection=(kind,conn)=>{
    setError('')
    if(!validateConn(conn)) return setError('Preencha host, porta, database, usuário e senha antes de testar.')
    setTesting(kind); setTested(t=>({...t,[kind]:false}))
    setTimeout(()=>{setTesting('');setTested(t=>({...t,[kind]:true}));addAudit('Conexão validada',`${kind==='source'?'Origem':'Destino'} · ${conn.type} ${conn.host}:${conn.port}`)},650)
  }
  const next=()=>{
    setError('')
    if(step===1){if(projectName.trim().length<3)return setError('Dê um nome ao projeto.');if(!tested.source)return setError('Teste e valide a conexão de origem antes de continuar.')}
    if(step===2){if(!tested.target)return setError('Teste e valide a conexão de destino antes de continuar.'); if(!projectId){const p=addProject({name:projectName.trim(),source:source.type,target:target.type,status:'Em preparação',progress:35,records:35482,sensitive:analysis.filter(x=>x.sensitive).length});setProjectId(p.id)}}
    setStep(s=>Math.min(7,s+1))
  }
  const back=()=>{setError('');setStep(s=>Math.max(1,s-1))}
  const start=()=>{if(projectId)updateProject(projectId,{status:'Executando',progress:72});addAudit('Migração iniciada',projectName);setRunning(true)}
  const downloadReport=()=>{const text=`PLACEHOLDER - RELATÓRIO DE MIGRAÇÃO\nProjeto: ${projectName}\nOrigem: ${source.type}\nDestino: ${target.type}\nRegistros: 35.482\nTabelas: 18\nCampos anonimizados: ${anon.filter(x=>x.technique!=='Nenhuma').length}\nStatus: Concluído\n`;const blob=new Blob([text],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${projectName.replace(/\s+/g,'-').toLowerCase()}-relatorio.txt`;a.click();URL.revokeObjectURL(a.href)}
  const reset=()=>{setStep(1);setProgress(0);setRunning(false);setProjectId(null);setProjectName('Nova migração');setTested({source:false,target:false});savedResult.current=false}

  return <div className="page migration-page"><div className="page-heading"><div><span className="eyebrow">NOVO PROJETO</span><h1>Assistente de migração</h1><p>Configure a migração passo a passo. As etapas exigem validação antes de avançar.</p></div><StatusBadge tone={progress===100?'success':'info'}>{progress===100?'Concluído':'Rascunho salvo'}</StatusBadge></div>
    <section className="panel migration-shell"><Stepper current={step}/><div className="migration-body">{error&&<div className="notice notice--danger">⚠ {error}</div>}
      {step===1&&<ConnectionStep kind="source" title="Banco de origem" subtitle="Conecte-se ao banco de dados de origem." projectName={projectName} setProjectName={setProjectName} conn={source} setConn={setSource} tested={tested.source} testing={testing==='source'} onTest={()=>testConnection('source',source)}/>} 
      {step===2&&<ConnectionStep kind="target" title="Banco de destino" subtitle="Defina para onde os dados serão migrados." conn={target} setConn={setTarget} tested={tested.target} testing={testing==='target'} onTest={()=>testConnection('target',target)}/>} 
      {step===3&&<AnalysisStep rows={analysis} setRows={setAnalysis}/>} 
      {step===4&&<MappingStep mappings={mappings} setMappings={setMappings}/>} 
      {step===5&&<AnonymizationStep rows={anon} setRows={setAnon}/>} 
      {step===6&&<ValidationStep projectName={projectName} source={source} target={target} anon={anon} mappings={mappings}/>} 
      {step===7&&<ExecutionStep progress={progress} running={running} stageStatus={stageStatus} projectName={projectName} onStart={start} onDownload={downloadReport}/>} 
    </div><div className="wizard-footer"><button className="btn btn--secondary" onClick={back} disabled={step===1}>← Voltar</button>{step<7?<button className="btn btn--primary" onClick={next}>Continuar →</button>:progress<100?<button className="btn btn--primary" onClick={start} disabled={running}>{running?'Migrando...':progress>0?'Retomar migração':'Iniciar migração'}</button>:<button className="btn btn--primary" onClick={reset}>Nova migração</button>}</div></section>
  </div>
}

function ConnectionStep({kind,title,subtitle,projectName,setProjectName,conn,setConn,tested,testing,onTest}){
 const ports={Oracle:'1521',PostgreSQL:'5432',MySQL:'3306','SQL Server':'1433',MongoDB:'27017'}
 const changeType=e=>setConn({...conn,type:e.target.value,port:ports[e.target.value]||conn.port})
 return <div className="wizard-section"><div className="wizard-title"><span className="wizard-icon">⌁</span><div><h2>{title}</h2><p>{subtitle}</p></div></div><div className="form-card">{kind==='source'&&<label>Nome do projeto<input value={projectName} onChange={e=>setProjectName(e.target.value)} placeholder="Ex.: Migração CRM"/></label>}<label>Tipo de banco<select value={conn.type} onChange={changeType}><option>Oracle</option><option>PostgreSQL</option><option>MySQL</option><option>SQL Server</option><option>MongoDB</option></select></label><div className="grid-3"><label>Host<input value={conn.host} onChange={e=>setConn({...conn,host:e.target.value})}/></label><label>Porta<input value={conn.port} onChange={e=>setConn({...conn,port:e.target.value})}/></label><label>Database / Service<input value={conn.database} onChange={e=>setConn({...conn,database:e.target.value})}/></label></div><div className="grid-2"><label>Usuário<input value={conn.user} onChange={e=>setConn({...conn,user:e.target.value})}/></label><label>Senha<input type="password" value={conn.password} onChange={e=>setConn({...conn,password:e.target.value})}/></label></div><button className="btn btn--test" onClick={onTest} type="button" disabled={testing}>{testing?'Testando conexão...':'Testar conexão'}</button>{tested&&<div className="notice notice--success">✓ Conexão validada com sucesso para esta demonstração.</div>}<div className="connection-note"><strong>Modo acadêmico</strong><p>A conexão é simulada no front-end. A validação de um banco real exige uma API/backend para não expor credenciais no navegador.</p></div></div></div>
}

function AnalysisStep({rows,setRows}){
 const [active,setActive]=useState('CLIENTES')
 const decide=(field,decision)=>setRows(rows.map(r=>r.field===field?{...r,decision}:r))
 return <div className="wizard-section"><div className="wizard-title"><span className="wizard-icon">✦</span><div><h2>Análise do banco por IA</h2><p>Revise as classificações e aprove ou ignore sugestões.</p></div></div><div className="analysis-metrics"><div><span>▦</span><strong>18</strong><small>Tabelas</small></div><div><span>⌗</span><strong>247</strong><small>Colunas</small></div><div><span>◉</span><strong>35.482</strong><small>Registros</small></div><div className="danger"><span>⚠</span><strong>{rows.filter(r=>r.sensitive).length}</strong><small>Campos sensíveis</small></div></div><div className="analysis-layout"><aside className="table-tabs"><strong>Tabelas</strong>{['CLIENTES','PEDIDOS','PRODUTOS','ENDERECOS','PAGAMENTOS'].map(t=><button className={active===t?'active':''} key={t} onClick={()=>setActive(t)}>{t}</button>)}</aside><div className="analysis-table"><div className="panel__header"><div><h3>{active}</h3><p>{active==='CLIENTES'?'Sugestões da IA por coluna.':'Prévia demonstrativa da tabela selecionada.'}</p></div><StatusBadge tone="info">IA analisada</StatusBadge></div>{active==='CLIENTES'?<div className="table-wrap"><table><thead><tr><th>Coluna</th><th>Tipo</th><th>Sensível</th><th>Confiança</th><th>Decisão</th></tr></thead><tbody>{rows.map(r=><tr key={r.field}><td><strong>{r.field}</strong></td><td>{r.type}</td><td><StatusBadge tone={r.sensitive?'danger':'success'}>{r.sensitive?'Sim':'Não'}</StatusBadge></td><td>{r.confidence}</td><td>{r.sensitive?<select value={r.decision} onChange={e=>decide(r.field,e.target.value)}><option value="pending">Pendente</option><option value="accepted">Aceitar IA</option><option value="ignored">Ignorar</option></select>:'—'}</td></tr>)}</tbody></table></div>:<div className="empty-state">Tabela selecionada. O protótipo detalha CLIENTES para a demonstração.</div>}<div className="ai-suggestion"><div><span className="ai-badge">✦ IA</span><strong>Sugestão para CPF</strong><p>Dado pessoal identificável · Confiança: 99% · Técnica: máscara parcial</p></div><div className="ai-preview"><code>123.456.789-10</code><b>→</b><code>***.***.789-**</code></div><div className="ai-actions"><button className="btn btn--primary btn--sm" onClick={()=>decide('cpf','accepted')}>Aceitar</button><button className="btn btn--secondary btn--sm" onClick={()=>decide('cpf','ignored')}>Ignorar</button></div></div></div></div></div>
}

function MappingStep({mappings,setMappings}){
 const options=['customer_id','name','email','document','birth_date','phone','city','Ignorar campo']
 const change=(index,target)=>setMappings(mappings.map((m,i)=>i===index?{...m,target}:m))
 return <div className="wizard-section"><div className="wizard-title"><span className="wizard-icon">⇄</span><div><h2>Mapeamento de tabelas e campos</h2><p>As sugestões podem ser alteradas antes da migração.</p></div></div><div className="mapping-head"><div><span>ORIGEM</span><strong>Oracle · CLIENTES</strong></div><div className="mapping-arrow">→</div><div><span>DESTINO</span><strong>PostgreSQL · CUSTOMERS</strong></div></div><div className="mapping-list">{mappings.map((m,i)=><div className="mapping-row" key={m.source}><input value={m.source} readOnly/><span>→</span><select value={m.target} onChange={e=>change(i,e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select><StatusBadge tone="info">IA {m.confidence}</StatusBadge><button title="Mapeamento confirmado">✓</button></div>)}</div><div className="notice notice--info">✦ Alterações são mantidas ao avançar e voltar entre as etapas.</div></div>
}

function AnonymizationStep({rows,setRows}){
 const techniques=['Nenhuma','Máscara','Hash','Substituição','Remoção','Dados sintéticos','Generalização']
 const preview=(row,technique)=>technique==='Nenhuma'?row.before:technique==='Máscara'?row.field==='cpf'?'***.***.789-**':'(**) *****-5678':technique==='Hash'?'a91bc23...':technique==='Substituição'?'Valor_sintetico_4821':technique==='Remoção'?'[REMOVIDO]':technique==='Dados sintéticos'?'Dado_gerado_IA':technique==='Generalização'?'Informação generalizada':row.after
 const change=(index,technique)=>setRows(rows.map((r,i)=>i===index?{...r,technique,after:preview(r,technique)}:r))
 return <div className="wizard-section"><div className="wizard-title"><span className="wizard-icon">🛡</span><div><h2>Regras de anonimização</h2><p>Selecione a técnica e veja a prévia imediatamente.</p></div></div><div className="table-wrap anonymization-table"><table><thead><tr><th>Campo</th><th>Sensível</th><th>Técnica</th><th>Antes</th><th>Depois</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.field}><td><strong>{r.field}</strong></td><td><StatusBadge tone={r.sensitive?'danger':'success'}>{r.sensitive?'Sim':'Não'}</StatusBadge></td><td><select value={r.technique} onChange={e=>change(i,e.target.value)}>{techniques.map(t=><option key={t}>{t}</option>)}</select></td><td><code>{r.before}</code></td><td><code>{r.after}</code></td></tr>)}</tbody></table></div><div className="privacy-card"><span>🛡️</span><div><strong>Política de privacidade configurada</strong><p>{rows.filter(r=>r.technique!=='Nenhuma').length} campos receberão transformação antes da escrita no banco de destino.</p></div></div></div>
}

function ValidationStep({projectName,source,target,anon,mappings}){
 const ignored=mappings.filter(m=>m.target==='Ignorar campo').length
 const checks=[['Conexão com banco de origem',`${source.type} · ${source.host}:${source.port}`,'success'],['Conexão com banco de destino',`${target.type} · ${target.host}:${target.port}`,'success'],['Mapeamento de campos',`${mappings.length} campos revisados`,'success'],['Regras de anonimização',`${anon.filter(x=>x.technique!=='Nenhuma').length} regras configuradas`,'success'],['Campos ignorados',`${ignored} campo(s) não serão migrados`,ignored?'warning':'success']]
 return <div className="wizard-section"><div className="wizard-title"><span className="wizard-icon">✓</span><div><h2>Validação antes da migração</h2><p>Confira o resumo antes de executar a operação.</p></div></div><div className="validation-grid"><div className="summary-card"><h3>{projectName}</h3><dl><div><dt>Origem</dt><dd>{source.type}</dd></div><div><dt>Destino</dt><dd>{target.type}</dd></div><div><dt>Tabelas</dt><dd>18</dd></div><div><dt>Registros estimados</dt><dd>35.482</dd></div><div><dt>Campos anonimizados</dt><dd>{anon.filter(x=>x.technique!=='Nenhuma').length}</dd></div><div><dt>Mapeamentos</dt><dd>{mappings.length}</dd></div></dl></div><div className="check-list">{checks.map(c=><div key={c[0]}><span className={c[2]==='success'?'check-success':'check-warning'}>{c[2]==='success'?'✓':'!'}</span><div><strong>{c[0]}</strong><small>{c[1]}</small></div></div>)}</div></div><div className="warning-box"><strong>⚠ Importante</strong><p>A execução deste projeto é uma simulação front-end. Para migrar bancos reais, o backend deve realizar conexão, extração, transformação e carga dos dados.</p></div></div>
}

function ExecutionStep({progress,running,stageStatus,projectName,onStart,onDownload}){
 const tables=[['CLIENTES',20],['PEDIDOS',45],['PRODUTOS',70],['ENDERECOS',90],['PAGAMENTOS',100]];const done=progress>=100
 return <div className="wizard-section"><div className="wizard-title"><span className="wizard-icon">⇄</span><div><h2>{done?'Migração concluída':'Execução da migração'}</h2><p>{done?`${projectName} foi processado com sucesso.`:'Acompanhe o progresso e os logs simulados em tempo real.'}</p></div></div>{done&&<div className="success-hero"><div className="success-hero__icon">✓</div><div><h3>Migração concluída!</h3><p>35.482 registros migrados · 18 tabelas processadas</p></div><button className="btn btn--secondary" onClick={onDownload}>Baixar relatório</button></div>}<div className="execution-grid"><div><div className="progress-header"><span>{Math.round(35482*progress/100).toLocaleString('pt-BR')} / 35.482 registros</span><strong>{progress}%</strong></div><div className="progress progress--large"><span style={{width:`${progress}%`}}/></div><div className="execution-list">{tables.map(([name,limit])=>{const status=progress>=limit?'Concluído':stageStatus===name?'Executando':'Aguardando';return <div key={name}><strong>{name}</strong><StatusBadge tone={status==='Concluído'?'success':status==='Executando'?'info':'neutral'}>{status}</StatusBadge></div>})}</div>{!running&&!done&&<button className="btn btn--primary" onClick={onStart}>{progress?'Retomar migração':'Executar migração'}</button>}</div><div className="console"><div className="console__header"><span/><span/><span/><strong>Logs em tempo real</strong></div><pre>{`${progress>0?'19:20:01  Iniciando pipeline de migração\n':''}${progress>5?'19:20:02  Conexões validadas\n':''}${progress>10?'19:20:04  Lendo tabela CLIENTES\n':''}${progress>15?'19:20:08  Aplicando anonimização\n':''}${progress>20?'19:20:19  CLIENTES concluída\n':''}${progress>45?'19:20:26  PEDIDOS concluída\n':''}${progress>70?'19:20:31  PRODUTOS concluída\n':''}${progress>90?'19:20:38  ENDERECOS concluída\n':''}${done?'19:20:44  MIGRAÇÃO CONCLUÍDA\n':''}`||'Aguardando início da execução...'}</pre></div></div></div>
}
