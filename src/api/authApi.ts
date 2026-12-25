import { catchError, finalize, of, tap, type Observable } from 'rxjs'
import type { User } from '@/auth/roles'
import { request } from './http'
import { clearTokens, getRefreshToken, setAccessToken, setRefreshToken } from './tokens'

/** Thông tin người dùng và các đường dẫn cần quyền mà họ được vào. */
export interface Profile {
  user: User
  paths: string[]
}

interface LoginResponse extends Profile {
  access_token: string
  /** Có nếu API trả refresh token trong body; nếu server tự đặt cookie thì không cần. */
  refresh_token?: string
}

/** POST /auth/login — đăng nhập, lưu access token (bộ nhớ) và refresh token (cookie). */
export function login$(username: string, password: string): Observable<Profile> {
  return request<LoginResponse>({
    method: 'POST',
    url: '/auth/login',
    body: { username, password },
    auth: false,
  }).pipe(
    tap((response) => {
      setAccessToken(response.access_token)
      if (response.refresh_token) setRefreshToken(response.refresh_token)
    }),
  )
}

/** GET /auth/me — lấy lại người dùng và quyền của phiên hiện tại. */
export function me$(): Observable<Profile> {
  return request<Profile>({ url: '/auth/me' })
}

/** POST /auth/logout — báo server huỷ refresh token; luôn xoá token ở trình duyệt. */
export function logout$(): Observable<unknown> {
  const refreshToken = getRefreshToken()
  return request<unknown>({
    method: 'POST',
    url: '/auth/logout',
    body: refreshToken ? { refresh_token: refreshToken } : {},
    auth: false,
  }).pipe(
    catchError(() => of(null)), // server lỗi thì vẫn đăng xuất ở phía trình duyệt
    finalize(clearTokens),
  )
}
