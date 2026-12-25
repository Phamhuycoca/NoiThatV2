import {
  catchError,
  defer,
  finalize,
  map,
  shareReplay,
  switchMap,
  throwError,
  type Observable,
} from 'rxjs'
import { ajax, AjaxError } from 'rxjs/ajax'
import { API_URL, USE_MOCK } from './config'
import { ApiError } from './errors'
import { mockTransport } from './mock'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from './tokens'

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface RequestOptions {
  url: string
  method?: Method
  body?: unknown
  /** false = API công khai: không gắn access token, không tự refresh. Mặc định true. */
  auth?: boolean
}

export interface TransportRequest {
  method: Method
  url: string
  body?: unknown
  headers: Record<string, string>
}

/** Gửi request thật bằng rxjs/ajax. */
function ajaxTransport(request: TransportRequest): Observable<unknown> {
  return ajax<unknown>({
    url: `${API_URL}${request.url}`,
    method: request.method,
    body: request.body,
    headers: { 'Content-Type': 'application/json', ...request.headers },
    // Để trình duyệt gửi kèm cookie (refresh token HttpOnly) sang API
    withCredentials: true,
  }).pipe(
    map((response) => response.response),
    catchError((error: unknown) => throwError(() => toApiError(error))),
  )
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof AjaxError) {
    const data = error.response as { message?: unknown } | null
    const message =
      typeof data?.message === 'string'
        ? data.message
        : error.status === 0
          ? 'Không kết nối được tới máy chủ'
          : `Lỗi ${error.status}`
    return new ApiError(error.status, message)
  }
  return new ApiError(0, error instanceof Error ? error.message : 'Lỗi không xác định')
}

const transport = USE_MOCK ? mockTransport : ajaxTransport

/** Gửi một request, gắn access token hiện có (nếu là API cần đăng nhập). */
function send<T>(options: RequestOptions): Observable<T> {
  return defer(() => {
    const token = getAccessToken()
    const headers: Record<string, string> =
      options.auth !== false && token ? { Authorization: `Bearer ${token}` } : {}
    return transport({
      method: options.method ?? 'GET',
      url: options.url,
      body: options.body,
      headers,
    }) as Observable<T>
  })
}

// ---- Refresh token --------------------------------------------------------

interface RefreshResponse {
  access_token: string
  /** Có nếu server đổi refresh token mới sau mỗi lần refresh. */
  refresh_token?: string
}

/** Lần refresh đang chạy. Nhiều request cùng gặp 401 sẽ dùng chung một lần refresh. */
let refreshing$: Observable<string> | null = null

function refreshAccessToken(): Observable<string> {
  if (!refreshing$) {
    refreshing$ = defer(() => {
      // Lấy refresh token từ cookie. Cookie HttpOnly thì không đọc được,
      // khi đó gửi body rỗng và trình duyệt tự đính kèm cookie.
      const refreshToken = getRefreshToken()
      return transport({
        method: 'POST',
        url: '/auth/refresh',
        body: refreshToken ? { refresh_token: refreshToken } : {},
        headers: {},
      }) as Observable<RefreshResponse>
    }).pipe(
      map((response) => {
        setAccessToken(response.access_token)
        if (response.refresh_token) setRefreshToken(response.refresh_token)
        return response.access_token
      }),
      finalize(() => {
        refreshing$ = null
      }),
      shareReplay(1),
    )
  }
  return refreshing$
}

let onSessionExpired: (() => void) | null = null

/** Đăng ký việc cần làm khi refresh token cũng hết hạn (store dùng để đăng xuất). */
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler
}

const isUnauthorized = (error: unknown) => error instanceof ApiError && error.status === 401

// ---- Hàm gọi API dùng chung ----------------------------------------------

/**
 * Gọi API, trả về Observable của dữ liệu.
 *
 * Với API cần đăng nhập:
 * 1. Chưa có access token (vừa tải lại trang) -> refresh trước rồi mới gọi.
 * 2. Server trả 401 (access token hết hạn)    -> refresh rồi gọi lại đúng một lần.
 * 3. Refresh bị từ chối                       -> xoá token, báo phiên hết hạn.
 */
export function request<T>(options: RequestOptions): Observable<T> {
  if (options.auth === false) return send<T>(options)

  return defer(() =>
    getAccessToken()
      ? send<T>(options)
      : throwError(() => new ApiError(401, 'Chưa có access token')),
  ).pipe(
    catchError((error: unknown) => {
      if (!isUnauthorized(error)) return throwError(() => error)

      return refreshAccessToken().pipe(
        catchError((refreshError: unknown) => {
          // Chỉ coi là hết phiên khi server từ chối (4xx); lỗi mạng thì giữ nguyên phiên
          const rejected =
            refreshError instanceof ApiError &&
            refreshError.status >= 400 &&
            refreshError.status < 500
          if (rejected) {
            clearTokens()
            onSessionExpired?.()
          }
          return throwError(() => refreshError)
        }),
        switchMap(() => send<T>(options)),
      )
    }),
  )
}
