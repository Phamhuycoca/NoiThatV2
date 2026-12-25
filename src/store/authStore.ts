import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { loginApi } from '@/auth/api'
import type { User } from '@/auth/roles'

interface AuthState {
  /** Người dùng đang đăng nhập (có role), null nếu chưa đăng nhập. */
  user: User | null
  /** Các đường dẫn cần quyền mà người dùng được vào, do API đăng nhập trả về. */
  paths: string[]
  /** Ném lỗi (Error) nếu sai tài khoản hoặc mật khẩu. */
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

/**
 * Store đăng nhập: role và đường dẫn được phép đều nằm ở đây,
 * router và menu đọc từ store này. Phiên được lưu ở localStorage (bản demo).
 *
 * Dùng trong component:
 *   const user = useAuthStore((s) => s.user)
 *   const allowed = useAuthStore((s) => canAccess(s.paths, '/quan-tri'))
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      paths: [],
      login: async (username, password) => {
        const result = await loginApi(username, password)
        set({ user: result.user, paths: result.paths })
      },
      logout: () => set({ user: null, paths: [] }),
    }),
    {
      name: 'noithat.auth',
      partialize: ({ user, paths }) => ({ user, paths }),
    },
  ),
)

/** Đường dẫn `pathname` (hoặc trang con của nó) có nằm trong danh sách được phép không. */
export const canAccess = (paths: readonly string[], pathname: string) =>
  paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
