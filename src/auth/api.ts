import type { Role, User } from './roles'

/**
 * HÀM GIẢ — chưa có backend.
 * Khi có API thật, chỉ cần thay phần thân của `loginApi` bằng lời gọi API
 * (vd: POST /auth/login) và trả về đúng kiểu `LoginResult`. Các chỗ khác giữ nguyên.
 * Xoá DEMO_ACCOUNTS và ROLE_PATHS khi đó: mật khẩu và bảng quyền thuộc về server,
 * không bao giờ được nằm trong code frontend.
 */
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

/** Giả lập bảng quyền phía server: role nào được vào những đường dẫn nào. */
const ROLE_PATHS: Record<Role, string[]> = {
  admin: ['/don-hang', '/quan-tri'],
  staff: ['/don-hang'],
  customer: [],
}

export interface LoginResult {
  user: User
  /** Các đường dẫn cần quyền mà tài khoản này được vào. */
  paths: string[]
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Đăng nhập: role và đường dẫn được phép do "server" trả về theo tài khoản. */
export async function loginApi(username: string, password: string): Promise<LoginResult> {
  await wait(500) // giả lập độ trễ mạng

  const account = DEMO_ACCOUNTS.find(
    (item) => item.username === username.trim().toLowerCase() && item.password === password,
  )
  if (!account) {
    throw new Error('Sai tài khoản hoặc mật khẩu')
  }
  return {
    user: { name: account.name, role: account.role },
    paths: ROLE_PATHS[account.role],
  }
}
