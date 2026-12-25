import { Navigate, Outlet, useLocation } from 'react-router'
import { canAccess, useAuthStore } from '@/store/authStore'
import { ForbiddenPage } from './pages'

/**
 * Chặn các route con theo quyền lấy từ store:
 * - chưa đăng nhập                        -> chuyển sang trang đăng nhập, nhớ lại trang đang muốn vào
 * - đường dẫn không nằm trong store.paths -> hiện trang 403 (giữ nguyên URL)
 * - được phép                             -> hiện route con
 */
export default function RequireAccess() {
  const { pathname } = useLocation()
  const user = useAuthStore((s) => s.user)
  const allowed = useAuthStore((s) => canAccess(s.paths, pathname))

  if (!user) {
    return <Navigate to="/dang-nhap" replace state={{ from: pathname }} />
  }
  if (!allowed) {
    return <ForbiddenPage />
  }
  return <Outlet />
}
