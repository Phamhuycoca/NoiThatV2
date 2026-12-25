import { App, Col, Row, Space, Typography } from 'antd'
import ProductCard from '@/components/ProductCard'

const products = [
  { name: 'Sofa vải 3 chỗ', price: 12_900_000, icon: '🛋️', category: 'Phòng khách', highlighted: true },
  { name: 'Giường gỗ sồi 1m8', price: 9_500_000, icon: '🛏️', category: 'Phòng ngủ' },
  { name: 'Ghế ăn bọc nệm', price: 1_250_000, icon: '🪑', category: 'Phòng ăn' },
  { name: 'Đèn cây đứng', price: 2_100_000, icon: '💡', category: 'Trang trí' },
]

export default function HomePage() {
  const { message } = App.useApp()

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Typography.Title level={2}>Sản phẩm nổi bật</Typography.Title>
        <Typography.Paragraph type="secondary">
          Trang mẫu: React + Vite + Ant Design, style viết bằng TypeScript với antd-style.
        </Typography.Paragraph>
      </div>

      <Row gutter={[16, 16]}>
        {products.map((product) => (
          <Col key={product.name} xs={24} sm={12} lg={6}>
            <ProductCard
              {...product}
              onAdd={() => message.success(`Đã thêm "${product.name}" vào giỏ`)}
            />
          </Col>
        ))}
      </Row>
    </Space>
  )
}
