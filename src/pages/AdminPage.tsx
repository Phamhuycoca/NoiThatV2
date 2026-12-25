import { Card, Col, Row, Statistic, Typography } from 'antd'

export default function AdminPage() {
  return (
    <>
      <Typography.Title level={2}>Quản trị</Typography.Title>
      <Typography.Paragraph type="secondary">
        Chỉ quản trị viên xem được trang này. Số liệu mẫu.
      </Typography.Paragraph>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Sản phẩm" value={128} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Đơn hàng tháng này" value={42} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Nhân viên" value={7} />
          </Card>
        </Col>
      </Row>
    </>
  )
}
