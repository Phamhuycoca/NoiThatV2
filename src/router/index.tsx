import { createBrowserRouter } from 'react-router'
import MainLayout from '@/layouts/MainLayout'
import {
  AboutPage,
  AdminPage,
  ForbiddenPage,
  HomePage,
  LoginPage,
  NotFoundPage,
  OrdersPage,
} from './pages'
import RequireAccess from './RequireAccess'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      // Công khai
      { index: true, element: <HomePage /> },
      { path: 'gioi-thieu', element: <AboutPage /> },
      { path: 'dang-nhap', element: <LoginPage /> },
      { path: '403', element: <ForbiddenPage /> },

      // Cần quyền: mọi route đặt trong đây chỉ vào được khi đường dẫn
      // nằm trong danh sách `paths` của store (src/store/authSlice.ts)
      {
        element: <RequireAccess />,
        children: [
          { path: 'don-hang', element: <OrdersPage /> },
          { path: 'quan-tri', element: <AdminPage /> },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
