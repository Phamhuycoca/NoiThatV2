import { Navigate, Outlet, useLocation } from 'react-router'
import { selectCanAccess, selectUser } from '@/store/authSlice'
import { useAppSelector } from '@/store/hooks'

/**
 * Chặn các route con theo quyền lấy từ store:
 * - chưa đăng nhập                       -> chuyển sang trang đăng nhập, nhớ lại trang đang muốn vào
 * - đường dẫn không nằm trong auth.paths -> đẩy sang /403, không ở lại link đó
 * - được phép                            -> hiện route con
 */
export default function RequireAccess() {
  const { pathname } = useLocation()
  const user = useAppSelector(selectUser)
  const allowed = useAppSelector(selectCanAccess(pathname))

  if (!user) {
    return <Navigate to="/dang-nhap" replace state={{ from: pathname }} />
  }
  if (!allowed) {
    // replace: link bị chặn không nằm lại trong lịch sử, bấm Back không quay lại nó
    return <Navigate to="/403" replace />
  }
  return <Outlet />
}
