/**
 * Địa chỉ API, đặt trong file .env:  VITE_API_URL=https://api.example.com
 * Để trống thì app chạy với API giả (src/api/mock.ts) để phát triển khi chưa có backend.
 */
const rawUrl = import.meta.env.VITE_API_URL as string | undefined

export const API_URL = (rawUrl ?? '').trim().replace(/\/+$/, '')
export const USE_MOCK = API_URL === ''

/** Tên cookie chứa refresh token. */
export const REFRESH_COOKIE = 'refresh_token'
