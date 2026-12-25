import { useEffect, useState } from 'react'
import { Alert, Table, Tag, Typography } from 'antd'
import { getOrders$, type Order } from '@/api/ordersApi'

const formatPrice = (value: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Mẫu gọi API bằng RxJS trong component: subscribe khi vào trang,
  // unsubscribe khi rời trang (request đang chạy sẽ bị huỷ).
  useEffect(() => {
    const subscription = getOrders$().subscribe({
      next: (data) => {
        setOrders(data)
        setLoading(false)
      },
      error: (err: Error) => {
        setError(err.message)
        setLoading(false)
      },
    })
    return () => subscription.unsubscribe()
  }, [])

  return (
    <>
      <Typography.Title level={2}>Đơn hàng</Typography.Title>
      <Typography.Paragraph type="secondary">
        Chỉ quản trị viên và nhân viên xem được trang này.
      </Typography.Paragraph>
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}
      <Table
        rowKey="id"
        loading={loading}
        pagination={false}
        dataSource={orders}
        columns={[
          { title: 'Mã đơn', dataIndex: 'id' },
          { title: 'Khách hàng', dataIndex: 'customer' },
          { title: 'Tổng tiền', dataIndex: 'total', render: formatPrice },
          { title: 'Trạng thái', dataIndex: 'status', render: (s: string) => <Tag>{s}</Tag> },
        ]}
      />
    </>
  )
}
