import { useState } from 'react'
import { Alert, Button, Form, Input, Typography } from 'antd'
import { createStyles } from 'antd-style'
import { Navigate, useLocation } from 'react-router'
import { USE_MOCK } from '@/api/config'
import { DEMO_ACCOUNTS } from '@/api/mock'
import { ROLE_LABELS } from '@/auth/roles'
import { login, selectUser } from '@/store/authSlice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

const useStyles = createStyles(({ token, css }) => ({
  panel: css`
    max-width: 420px;
    margin: 0 auto;
    padding: ${token.paddingXL}px;
    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
  `,
  note: css`
    margin-bottom: ${token.marginLG}px;
  `,
  accounts: css`
    margin: ${token.marginXS}px 0 0;
    padding-left: ${token.paddingLG}px;
  `,
}))

interface LoginValues {
  username: string
  password: string
}

export default function LoginPage() {
  const { styles } = useStyles()
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectUser)
  const location = useLocation()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Trang người dùng định vào trước khi bị chuyển sang đăng nhập
  const state = location.state as { from?: string } | null
  const from = state?.from ?? '/'

  // Đăng nhập thành công -> user có giá trị -> tự chuyển về trang định vào
  if (user) return <Navigate to={from} replace />

  const handleFinish = async (values: LoginValues) => {
    setSubmitting(true)
    setError(null)
    try {
      // unwrap(): ném lỗi nếu đăng nhập thất bại
      await dispatch(login(values)).unwrap()
    } catch (err) {
      // Lỗi từ thunk là object thường { message }, không phải instance của Error
      const message = (err as { message?: string } | null)?.message
      setError(message ?? 'Đăng nhập thất bại')
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.panel}>
      <Typography.Title level={3}>Đăng nhập</Typography.Title>

      {/* Chỉ hiện khi đang chạy với API giả (chưa đặt VITE_API_URL) */}
      {USE_MOCK && (
        <Alert
          className={styles.note}
          type="info"
          title="Tài khoản mẫu (mật khẩu đều là 123456)"
          description={
            <ul className={styles.accounts}>
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.username}>
                  <Typography.Text code>{account.username}</Typography.Text> —{' '}
                  {ROLE_LABELS[account.role]}
                </li>
              ))}
            </ul>
          }
        />
      )}

      {error && <Alert className={styles.note} type="error" showIcon title={error} />}

      <Form<LoginValues> layout="vertical" onFinish={handleFinish} disabled={submitting}>
        <Form.Item
          name="username"
          label="Tài khoản"
          rules={[{ required: true, whitespace: true, message: 'Nhập tài khoản' }]}
        >
          <Input autoFocus autoComplete="username" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Mật khẩu"
          rules={[{ required: true, message: 'Nhập mật khẩu' }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={submitting}>
          Đăng nhập
        </Button>
      </Form>
    </div>
  )
}
