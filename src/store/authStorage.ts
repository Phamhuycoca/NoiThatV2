import { ROLES, type Role } from '@/auth/roles'
import { emptyAuthState, type AuthState } from './authSlice'

/**
 * Lưu phiên đăng nhập vào localStorage (bản demo).
 * Khi nối API thật: chỉ lưu token, còn user và paths lấy lại từ API khi tải trang.
 */
const STORAGE_KEY = 'noithat.auth'

export function loadAuthState(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyAuthState
    const data = JSON.parse(raw) as Partial<AuthState> | null
    const user = data?.user
    const paths = data?.paths
    if (
      user &&
      typeof user.name === 'string' &&
      ROLES.includes(user.role as Role) &&
      Array.isArray(paths) &&
      paths.every((path) => typeof path === 'string')
    ) {
      return { user: { name: user.name, role: user.role }, paths }
    }
  } catch {
    // dữ liệu hỏng thì coi như chưa đăng nhập
  }
  return emptyAuthState
}

export function saveAuthState(state: AuthState) {
  if (state.user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}
