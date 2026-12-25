import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/auth/context'
import { hasRole, type Role } from '@/auth/roles'
import { ForbiddenPage } from './pages'

interface RequireRoleProps {
  /** Các role được phép vào những route con bên trong. */
  roles: readonly Role[]
}

/**
 * Chặn route theo role:
 * - chưa đăng nhập  -> chuyển sang trang đăng nhập, nhớ lại trang đang muốn vào
 * - sai role        -> hiện trang 403 (giữ nguyên URL)
 * - đúng role       -> hiện route con
 */
export default function RequireRole({ roles }: RequireRoleProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />
  }
  if (!hasRole(user, roles)) {
    return <ForbiddenPage />
  }
  return <Outlet />
}
