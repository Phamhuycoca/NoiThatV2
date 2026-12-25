/** Danh sách role của hệ thống. Thêm/bớt role ở đây. */
export const ROLES = ['admin', 'staff', 'customer'] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Quản trị viên',
  staff: 'Nhân viên',
  customer: 'Khách hàng',
}

export interface User {
  name: string
  role: Role
}

/**
 * Role nào được vào đường dẫn nào. Router và menu cùng đọc từ đây,
 * nên chỉ cần sửa một chỗ. Đường dẫn không có trong bảng là công khai.
 */
export const ROUTE_ROLES = {
  '/don-hang': ['admin', 'staff'],
  '/quan-tri': ['admin'],
} as const satisfies Record<string, readonly Role[]>

export const hasRole = (user: User | null, roles: readonly Role[]) =>
  user !== null && roles.includes(user.role)
