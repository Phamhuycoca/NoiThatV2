import { REFRESH_COOKIE } from './config'

/**
 * Access token: chỉ giữ trong bộ nhớ (mất khi tải lại trang, sẽ được cấp lại
 * bằng refresh token). Không lưu vào localStorage để tránh bị script lạ đọc.
 */
let accessToken: string | null = null

export const getAccessToken = () => accessToken

export const setAccessToken = (token: string | null) => {
  accessToken = token
}

/**
 * Refresh token: lấy từ cookie `refresh_token`.
 * Nếu server đặt cookie dạng HttpOnly thì JS không đọc được (hàm trả về null) —
 * khi đó trình duyệt vẫn tự gửi cookie kèm request vì http.ts bật withCredentials.
 */
export function getRefreshToken(): string | null {
  const prefix = `${REFRESH_COOKIE}=`
  const item = document.cookie.split('; ').find((part) => part.startsWith(prefix))
  return item ? decodeURIComponent(item.slice(prefix.length)) : null
}

const cookieAttributes = () =>
  `path=/; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`

/** Dùng khi API trả refresh token trong body thay vì tự đặt cookie. */
export function setRefreshToken(token: string, maxAgeDays = 7) {
  const maxAge = maxAgeDays * 24 * 60 * 60
  document.cookie = `${REFRESH_COOKIE}=${encodeURIComponent(token)}; max-age=${maxAge}; ${cookieAttributes()}`
}

export function clearTokens() {
  accessToken = null
  document.cookie = `${REFRESH_COOKIE}=; max-age=0; ${cookieAttributes()}`
}
