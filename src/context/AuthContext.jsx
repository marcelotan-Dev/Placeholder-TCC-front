import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { keys, read, seedData, sha256, uid, write } from '../services/storage'

const AuthContext = createContext(null)

const getSession = () => {
  try {
    const persistent = localStorage.getItem(keys.session)
    const temporary = sessionStorage.getItem(keys.session)
    return persistent ? JSON.parse(persistent) : temporary ? JSON.parse(temporary) : null
  } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    seedData()
    const session = getSession()
    if (session?.userId) {
      const found = read(keys.users, []).find(u => u.id === session.userId)
      if (found) setUser(found)
    }
    setReady(true)
  }, [])

  const login = async ({ email, password, remember }) => {
    const normalized = email.trim().toLowerCase()
    const found = read(keys.users, []).find(u => u.email.toLowerCase() === normalized)
    if (!found) throw new Error('E-mail ou senha inválidos.')
    const hash = await sha256(password)
    if (hash !== found.passwordHash) throw new Error('E-mail ou senha inválidos.')
    const session = { userId: found.id, createdAt: new Date().toISOString() }
    localStorage.removeItem(keys.session)
    sessionStorage.removeItem(keys.session)
    ;(remember ? localStorage : sessionStorage).setItem(keys.session, JSON.stringify(session))
    setUser(found)
    return found
  }

  const register = async (data) => {
    const users = read(keys.users, [])
    const normalized = data.email.trim().toLowerCase()
    if (users.some(u => u.email.toLowerCase() === normalized)) throw new Error('Já existe uma conta com este e-mail.')
    const newUser = {
      id: uid('user'), firstName:data.firstName.trim(), lastName:data.lastName.trim(), email:normalized,
      company:data.company.trim(), passwordHash:await sha256(data.password), role:'Administrador', createdAt:new Date().toISOString(),
    }
    write(keys.users, [...users, newUser])
    write(keys.profile, { firstName:newUser.firstName, lastName:newUser.lastName, email:newUser.email, company:newUser.company, role:newUser.role })
    localStorage.setItem(keys.session, JSON.stringify({ userId:newUser.id, createdAt:new Date().toISOString() }))
    setUser(newUser)
    return newUser
  }

  const logout = () => {
    localStorage.removeItem(keys.session)
    sessionStorage.removeItem(keys.session)
    setUser(null)
  }

  const requestReset = (email) => {
    const normalized = email.trim().toLowerCase()
    const found = read(keys.users, []).find(u => u.email.toLowerCase() === normalized)
    if (!found) throw new Error('Nenhuma conta foi encontrada com este e-mail.')
    const code = String(Math.floor(100000 + Math.random() * 900000))
    write(keys.reset, { email:normalized, code, expiresAt:Date.now() + 10 * 60 * 1000 })
    return code
  }

  const verifyResetCode = (email, code) => {
    const reset = read(keys.reset, null)
    if (!reset || reset.email !== email.trim().toLowerCase() || reset.code !== code.trim()) throw new Error('Código inválido.')
    if (Date.now() > reset.expiresAt) throw new Error('O código expirou. Solicite um novo.')
    return true
  }

  const resetPassword = async (email, password) => {
    const users = read(keys.users, [])
    const normalized = email.trim().toLowerCase()
    const next = await Promise.all(users.map(async u => u.email.toLowerCase() === normalized ? { ...u, passwordHash:await sha256(password) } : u))
    write(keys.users, next)
    localStorage.removeItem(keys.reset)
  }

  const updateCurrentUser = (profile) => {
    if (!user) return
    const users = read(keys.users, [])
    const nextUser = { ...user, ...profile }
    write(keys.users, users.map(u => u.id === user.id ? nextUser : u))
    setUser(nextUser)
  }

  const value = useMemo(() => ({ user, ready, login, register, logout, requestReset, verifyResetCode, resetPassword, updateCurrentUser }), [user, ready])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
