import { createBrowserRouter } from 'react-router'
import { ROUTE_ROLES } from '@/auth/roles'
import MainLayout from '@/layouts/MainLayout'
import {
  AboutPage,
  AdminPage,
  HomePage,
  LoginPage,
  NotFoundPage,
  OrdersPage,
} from './pages'
import RequireRole from './RequireRole'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      // Công khai
      { index: true, element: <HomePage /> },
      { path: 'gioi-thieu', element: <AboutPage /> },
      { path: 'dang-nhap', element: <LoginPage /> },

      // Theo role: bọc route trong <RequireRole>, quyền khai báo ở src/auth/roles.ts
      {
        element: <RequireRole roles={ROUTE_ROLES['/don-hang']} />,
        children: [{ path: 'don-hang', element: <OrdersPage /> }],
      },
      {
        element: <RequireRole roles={ROUTE_ROLES['/quan-tri']} />,
        children: [{ path: 'quan-tri', element: <AdminPage /> }],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
