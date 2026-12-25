import { Table, Tag, Typography } from 'antd'

const orders = [
  { id: 'DH001', customer: 'Trần Thị B', total: 12_900_000, status: 'Đang giao' },
  { id: 'DH002', customer: 'Lê Văn C', total: 3_350_000, status: 'Chờ xác nhận' },
]

const formatPrice = (value: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

export default function OrdersPage() {
  return (
    <>
      <Typography.Title level={2}>Đơn hàng</Typography.Title>
      <Typography.Paragraph type="secondary">
        Chỉ quản trị viên và nhân viên xem được trang này. Dữ liệu mẫu.
      </Typography.Paragraph>
      <Table
        rowKey="id"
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
