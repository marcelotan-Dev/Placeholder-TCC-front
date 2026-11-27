import { createContext, useContext, useMemo, useState } from 'react'
import { keys, read, seedData, uid, write } from '../services/storage'

const AppDataContext = createContext(null)

export function AppDataProvider({ children }) {
  seedData()
  const [projects, setProjects] = useState(() => read(keys.projects, []))
  const [connections, setConnections] = useState(() => read(keys.connections, []))
  const [reports, setReports] = useState(() => read(keys.reports, []))
  const [audit, setAudit] = useState(() => read(keys.audit, []))
  const [profile, setProfileState] = useState(() => read(keys.profile, {}))
  const [settings, setSettingsState] = useState(() => read(keys.settings, {}))

  const sync = (key, setter, next) => { write(key, next); setter(next); return next }

  const addAudit = (action, detail, actor = `${read(keys.profile, {}).firstName || 'Usuário'} ${read(keys.profile, {}).lastName || ''}`.trim()) => {
    const current = read(keys.audit, [])
    const item = { id:uid('audit'), at:new Date().toISOString(), actor, action, detail }
    sync(keys.audit, setAudit, [item, ...current].slice(0, 100))
    return item
  }

  const addProject = (project) => {
    const current = read(keys.projects, [])
    const item = { id:uid('project'), updatedAt:new Date().toISOString(), ...project }
    sync(keys.projects, setProjects, [item, ...current])
    addAudit('Projeto criado', item.name)
    return item
  }
  const updateProject = (id, changes) => {
    const current = read(keys.projects, [])
    return sync(keys.projects, setProjects, current.map(p => p.id === id ? { ...p, ...changes, updatedAt:new Date().toISOString() } : p))
  }
  const deleteProject = (id) => {
    const current = read(keys.projects, [])
    const p = current.find(x => x.id === id)
    sync(keys.projects, setProjects, current.filter(x => x.id !== id))
    if (p) addAudit('Projeto removido', p.name)
  }

  const addConnection = (connection) => {
    const current = read(keys.connections, [])
    const item = { id:uid('connection'), status:'Não testada', lastTest:'—', ...connection }
    sync(keys.connections, setConnections, [item, ...current]); addAudit('Conexão cadastrada', item.name); return item
  }
  const updateConnection = (id, changes) => {
    const current = read(keys.connections, [])
    return sync(keys.connections, setConnections, current.map(c => c.id === id ? { ...c, ...changes } : c))
  }
  const deleteConnection = (id) => {
    const current = read(keys.connections, [])
    const c = current.find(x => x.id === id)
    sync(keys.connections, setConnections, current.filter(x => x.id !== id))
    if (c) addAudit('Conexão removida', c.name)
  }

  const addReport = (report) => {
    const current = read(keys.reports, [])
    const item = { id:uid('report'), createdAt:new Date().toISOString(), ...report }
    sync(keys.reports, setReports, [item, ...current]); return item
  }

  const saveProfile = (next) => { setProfileState(next); write(keys.profile, next); addAudit('Perfil atualizado', `${next.firstName} ${next.lastName}`) }
  const saveSettings = (next) => { setSettingsState(next); write(keys.settings, next); addAudit('Configurações atualizadas', next.workspace) }

  const value = useMemo(() => ({ projects, connections, reports, audit, profile, settings, addProject, updateProject, deleteProject, addConnection, updateConnection, deleteConnection, addReport, addAudit, saveProfile, saveSettings }), [projects, connections, reports, audit, profile, settings])
  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export const useAppData = () => useContext(AppDataContext)
