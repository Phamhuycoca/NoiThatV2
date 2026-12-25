import type { Observable } from 'rxjs'
import { request } from './http'

export interface Order {
  id: string
  customer: string
  total: number
  status: string
}

/** GET /orders — API cần đăng nhập: tự gắn access token và tự refresh khi hết hạn. */
export function getOrders$(): Observable<Order[]> {
  return request<Order[]>({ url: '/orders' })
}
