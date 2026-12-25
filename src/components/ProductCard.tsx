import { ShoppingCartOutlined } from '@ant-design/icons'
import { Button, Tag, Typography } from 'antd'
import { createStyles } from 'antd-style'

interface StyleProps {
  highlighted: boolean
}

/**
 * Mẫu viết style bằng TS với antd-style:
 * - `token` là theme của antd (màu, khoảng cách, bo góc...), có gợi ý kiểu đầy đủ.
 * - Tham số thứ hai là props riêng của component để style thay đổi theo trạng thái.
 * - Dùng được cả hai cách: template `css` hoặc object.
 */
const useStyles = createStyles(({ token, css }, { highlighted }: StyleProps) => ({
  card: css`
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: ${token.colorBgContainer};
    border: 1px solid ${highlighted ? token.colorPrimary : token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    transition:
      box-shadow ${token.motionDurationMid},
      transform ${token.motionDurationMid};

    &:hover {
      box-shadow: ${token.boxShadowSecondary};
      transform: translateY(-2px);
    }
  `,
  cover: css`
    display: flex;
    align-items: center;
    justify-content: center;
    height: 160px;
    font-size: 56px;
    background: ${token.colorPrimaryBg};
  `,
  // Cách viết dạng object
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: token.marginXS,
    padding: token.padding,
  },
  price: {
    color: token.colorPrimary,
    fontSize: token.fontSizeLG,
    fontWeight: token.fontWeightStrong,
  },
}))

export interface ProductCardProps {
  name: string
  price: number
  icon: string
  category: string
  highlighted?: boolean
  onAdd?: () => void
}

const formatPrice = (value: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

export default function ProductCard({
  name,
  price,
  icon,
  category,
  highlighted = false,
  onAdd,
}: ProductCardProps) {
  const { styles } = useStyles({ highlighted })

  return (
    <div className={styles.card}>
      <div className={styles.cover}>{icon}</div>
      <div className={styles.body}>
        <div>
          <Tag color={highlighted ? 'gold' : undefined}>{category}</Tag>
        </div>
        <Typography.Text strong>{name}</Typography.Text>
        <span className={styles.price}>{formatPrice(price)}</span>
        <Button type="primary" icon={<ShoppingCartOutlined />} onClick={onAdd}>
          Thêm vào giỏ
        </Button>
      </div>
    </div>
  )
}
