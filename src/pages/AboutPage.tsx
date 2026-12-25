import { Typography } from 'antd'
import { createStyles } from 'antd-style'

const useStyles = createStyles(({ token, css }) => ({
  panel: css`
    padding: ${token.paddingXL}px;
    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
  `,
}))

export default function AboutPage() {
  const { styles } = useStyles()

  return (
    <div className={styles.panel}>
      <Typography.Title level={2}>Giới thiệu</Typography.Title>
      <Typography.Paragraph>
        Trang mẫu thứ hai để minh hoạ việc chuyển trang và tải trang theo nhu cầu.
      </Typography.Paragraph>
    </div>
  )
}
