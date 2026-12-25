import { useMemo, useState, type ReactNode } from 'react'
import { loginApi } from './api'
import { AuthContext, type AuthContextValue } from './context'
import { ROLES, type Role, type User } from './roles'

const STORAGE_KEY = 'noithat.user'

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data: unknown = JSON.parse(raw)
    if (
      typeof data === 'object' &&
      data !== null &&
      'name' in data &&
      'role' in data &&
      typeof data.name === 'string' &&
      ROLES.includes(data.role as Role)
    ) {
      return { name: data.name, role: data.role as Role }
    }
  } catch {
    // dữ liệu hỏng thì coi như chưa đăng nhập
  }
  return null
}

/**
 * Bản DEMO: đăng nhập qua hàm giả ở ./api.ts, phiên được lưu ở localStorage.
 * Khi nối API thật: thay loginApi, và ở đây lưu token thay vì lưu cả user
 * (lấy lại user từ API khi tải trang) — các chỗ khác giữ nguyên.
 */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser)

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: async (username, password) => {
        const next = await loginApi(username, password)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        setUser(next)
      },
      logout: () => {
        localStorage.removeItem(STORAGE_KEY)
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
