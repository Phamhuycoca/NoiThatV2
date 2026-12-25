/** Lỗi trả về từ API. `status` = 0 nghĩa là không kết nối được tới server. */
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}
