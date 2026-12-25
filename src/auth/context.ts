import { createContext, useContext } from 'react'
import type { User } from './roles'

export interface AuthContextValue {
  user: User | null
  /** Ném lỗi (Error) nếu sai tài khoản hoặc mật khẩu. */
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth phải được dùng bên trong <AuthProvider>')
  return value
}
