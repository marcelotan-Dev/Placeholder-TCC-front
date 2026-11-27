const PREFIX = 'placeholder_v2_'

export const keys = {
  users: `${PREFIX}users`,
  session: `${PREFIX}session`,
  reset: `${PREFIX}reset`,
  projects: `${PREFIX}projects`,
  connections: `${PREFIX}connections`,
  reports: `${PREFIX}reports`,
  audit: `${PREFIX}audit`,
  profile: `${PREFIX}profile`,
  settings: `${PREFIX}settings`,
}

export const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))

export const uid = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

export const seedData = () => {
  if (!localStorage.getItem(keys.users)) {
    write(keys.users, [{
      id: 'user_demo',
      firstName: 'Marcelo',
      lastName: 'Tan',
      email: 'demo@placeholder.com',
      company: 'Placeholder Lab',
      passwordHash: 'c1b388f2d8f828deec9ebcc135ccb324dd6bd124227d613453d5958f6d50173e',
      role: 'Administrador',
      createdAt: new Date().toISOString(),
    }])
  }

  if (!localStorage.getItem(keys.projects)) {
    write(keys.projects, [
      { id:'p1', name:'Migração CRM', source:'Oracle', target:'PostgreSQL', status:'Concluído', progress:100, records:35482, sensitive:12, updatedAt:'2026-11-24T16:20:00.000Z' },
      { id:'p2', name:'Financeiro 2026', source:'MySQL', target:'Oracle', status:'Executando', progress:72, records:52101, sensitive:18, updatedAt:'2026-11-25T18:10:00.000Z' },
      { id:'p3', name:'Legado RH', source:'SQL Server', target:'PostgreSQL', status:'Falhou', progress:46, records:12448, sensitive:7, updatedAt:'2026-11-23T13:05:00.000Z' },
      { id:'p4', name:'Comercial', source:'PostgreSQL', target:'Oracle', status:'Em preparação', progress:28, records:18020, sensitive:9, updatedAt:'2026-11-26T12:40:00.000Z' },
    ])
  }

  if (!localStorage.getItem(keys.connections)) {
    write(keys.connections, [
      { id:'c1', name:'Oracle ERP', type:'Oracle', host:'10.0.0.12', port:'1521', database:'ORCL', user:'admin', status:'Ativa', lastTest:'26/11/2026 18:32' },
      { id:'c2', name:'PostgreSQL Analytics', type:'PostgreSQL', host:'10.0.0.21', port:'5432', database:'analytics', user:'postgres', status:'Ativa', lastTest:'26/11/2026 18:34' },
      { id:'c3', name:'MySQL Legacy', type:'MySQL', host:'10.0.0.34', port:'3306', database:'legacy', user:'migration', status:'Atenção', lastTest:'24/11/2026 09:11' },
    ])
  }

  if (!localStorage.getItem(keys.reports)) {
    write(keys.reports, [
      { id:'r1', project:'Migração CRM', records:35482, tables:18, anonymized:12, duration:'04:32', status:'Concluído', createdAt:'2026-11-24T16:20:00.000Z' },
      { id:'r2', project:'Financeiro 2026', records:52101, tables:24, anonymized:18, duration:'07:18', status:'Concluído', createdAt:'2026-11-22T14:40:00.000Z' },
    ])
  }

  if (!localStorage.getItem(keys.audit)) {
    write(keys.audit, [
      { id:'a1', at:'2026-11-26T18:44:00.000Z', actor:'Marcelo Tan', action:'Migração iniciada', detail:'Financeiro 2026' },
      { id:'a2', at:'2026-11-26T18:42:00.000Z', actor:'Placeholder IA', action:'Regra sugerida', detail:'CPF → mascaramento parcial' },
      { id:'a3', at:'2026-11-26T18:38:00.000Z', actor:'Placeholder IA', action:'Análise concluída', detail:'12 campos sensíveis identificados' },
    ])
  }

  if (!localStorage.getItem(keys.profile)) {
    write(keys.profile, { firstName:'Marcelo', lastName:'Tan', email:'demo@placeholder.com', company:'Placeholder Lab', role:'Administrador' })
  }

  if (!localStorage.getItem(keys.settings)) {
    write(keys.settings, { workspace:'Placeholder Lab', language:'pt-BR', timezone:'America/Sao_Paulo', twoFactor:false, hideCredentials:true, auditLogs:true })
  }
}

export async function sha256(value) {
  const data = new TextEncoder().encode(value)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('')
}
