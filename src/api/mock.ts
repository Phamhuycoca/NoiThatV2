import { map, timer, type Observable } from 'rxjs'
import type { Role, User } from '@/auth/roles'
import { ApiError } from './errors'
import type { TransportRequest } from './http'

/**
 * API GIẢ — chỉ chạy khi chưa đặt VITE_API_URL.
 * Giả lập một server có đăng nhập, access token ngắn hạn và refresh token,
 * để thử được toàn bộ luồng xác thực khi chưa có backend.
 * Mật khẩu và bảng quyền ở đây chỉ là dữ liệu mẫu; ở bản thật chúng nằm trên server.
 */

/** Access token giả hết hạn sau 30 giây để dễ thấy luồng refresh hoạt động. */
const ACCESS_TTL_MS = 30_000

interface DemoAccount {
  username: string
  password: string
  name: string
  role: Role
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  { username: 'admin', password: '123456', name: 'Nguyễn Quản Trị', role: 'admin' },
  { username: 'nhanvien', password: '123456', name: 'Trần Nhân Viên', role: 'staff' },
  { username: 'khach', password: '123456', name: 'Lê Khách Hàng', role: 'customer' },
]

/** Role nào được vào những đường dẫn nào. */
const ROLE_PATHS: Record<Role, string[]> = {
  admin: ['/don-hang', '/quan-tri'],
  staff: ['/don-hang'],
  customer: [],
}

const ORDERS = [
  { id: 'DH001', customer: 'Trần Thị B', total: 12_900_000, status: 'Đang giao' },
  { id: 'DH002', customer: 'Lê Văn C', total: 3_350_000, status: 'Chờ xác nhận' },
]

const ACCESS_PREFIX = 'mock-access.'
const REFRESH_PREFIX = 'mock-refresh.'

const findAccount = (username: string) =>
  DEMO_ACCOUNTS.find((account) => account.username === username)

const issueAccessToken = (username: string) =>
  `${ACCESS_PREFIX}${username}.${Date.now() + ACCESS_TTL_MS}`

const profile = (account: DemoAccount): { user: User; paths: string[] } => ({
  user: { name: account.name, role: account.role },
  paths: ROLE_PATHS[account.role],
})

/** Kiểm tra header Authorization, trả về tài khoản hoặc ném 401. */
function authenticate(request: TransportRequest): DemoAccount {
  const token = request.headers.Authorization?.replace(/^Bearer /, '') ?? ''
  if (token.startsWith(ACCESS_PREFIX)) {
    const [username, expiresAt] = token.slice(ACCESS_PREFIX.length).split('.')
    const account = findAccount(username)
    if (account && Number(expiresAt) > Date.now()) return account
  }
  throw new ApiError(401, 'Access token không hợp lệ hoặc đã hết hạn')
}

function handle(request: TransportRequest): unknown {
  const route = `${request.method} ${request.url}`
  const body = (request.body ?? {}) as Record<string, unknown>

  switch (route) {
    case 'POST /auth/login': {
      const username = String(body.username ?? '').trim().toLowerCase()
      const account = findAccount(username)
      if (!account || account.password !== body.password) {
        throw new ApiError(401, 'Sai tài khoản hoặc mật khẩu')
      }
      return {
        access_token: issueAccessToken(account.username),
        refresh_token: `${REFRESH_PREFIX}${account.username}`,
        ...profile(account),
      }
    }

    case 'POST /auth/refresh': {
      const refreshToken = String(body.refresh_token ?? '')
      const account = refreshToken.startsWith(REFRESH_PREFIX)
        ? findAccount(refreshToken.slice(REFRESH_PREFIX.length))
        : undefined
      if (!account) throw new ApiError(401, 'Phiên đăng nhập đã hết hạn')
      return { access_token: issueAccessToken(account.username) }
    }

    case 'POST /auth/logout':
      return null

    case 'GET /auth/me':
      return profile(authenticate(request))

    case 'GET /orders': {
      const account = authenticate(request)
      if (!ROLE_PATHS[account.role].includes('/don-hang')) {
        throw new ApiError(403, 'Bạn không có quyền xem đơn hàng')
      }
      return ORDERS
    }

    default:
      throw new ApiError(404, `API giả chưa có: ${route}`)
  }
}

export function mockTransport(request: TransportRequest): Observable<unknown> {
  // 300ms giả lập độ trễ mạng
  return timer(300).pipe(
    map(() => {
      try {
        const result = handle(request)
        console.info(`[API giả] ${request.method} ${request.url} -> 200`)
        return result
      } catch (error) {
        const status = error instanceof ApiError ? error.status : 500
        console.info(`[API giả] ${request.method} ${request.url} -> ${status}`)
        throw error
      }
    }),
  )
}
