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
