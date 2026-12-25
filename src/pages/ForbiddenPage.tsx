import { Button, Result } from 'antd'
import { Link } from 'react-router'

export default function ForbiddenPage() {
  return (
    <Result
      status="403"
      title="403"
      subTitle="Tài khoản của bạn không có quyền xem trang này."
      extra={
        <Link to="/">
          <Button type="primary">Về trang chủ</Button>
        </Link>
      }
    />
  )
}
