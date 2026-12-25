import { lazy } from 'react'

// Mỗi trang là một chunk riêng, chỉ tải khi người dùng vào trang đó.
// Thêm trang mới: khai báo ở đây rồi gắn vào danh sách route trong ./index.tsx.
export const HomePage = lazy(() => import('@/pages/HomePage'))
export const AboutPage = lazy(() => import('@/pages/AboutPage'))
export const LoginPage = lazy(() => import('@/pages/LoginPage'))
export const OrdersPage = lazy(() => import('@/pages/OrdersPage'))
export const AdminPage = lazy(() => import('@/pages/AdminPage'))
export const ForbiddenPage = lazy(() => import('@/pages/ForbiddenPage'))
export const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
