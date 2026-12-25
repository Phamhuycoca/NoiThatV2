import type { Role, User } from './roles'

/**
 * HÀM GIẢ — chưa có backend.
 * Khi có API thật, chỉ cần thay phần thân của `loginApi` bằng lời gọi API
 * (vd: POST /auth/login) và trả về đúng kiểu `User`. Các chỗ khác giữ nguyên.
 * Xoá DEMO_ACCOUNTS khi đó: mật khẩu không bao giờ được nằm trong code frontend.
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

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Đăng nhập: role do "server" quyết định theo tài khoản, người dùng không tự chọn. */
export async function loginApi(username: string, password: string): Promise<User> {
  await wait(500) // giả lập độ trễ mạng

  const account = DEMO_ACCOUNTS.find(
    (item) => item.username === username.trim().toLowerCase() && item.password === password,
  )
  if (!account) {
    throw new Error('Sai tài khoản hoặc mật khẩu')
  }
  return { name: account.name, role: account.role }
}
