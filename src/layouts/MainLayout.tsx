import { Suspense } from 'react'
import { Button, Layout, Menu, Space, Spin, Tag, Typography } from 'antd'
import { createStyles } from 'antd-style'
import { Link, Outlet, useLocation } from 'react-router'
import { ROLE_LABELS } from '@/auth/roles'
import { canAccess, useAuthStore } from '@/store/authStore'

const useStyles = createStyles(({ token, css, responsive }) => ({
  layout: css`
    min-height: 100%;
  `,
  header: css`
    display: flex;
    align-items: center;
    gap: ${token.marginLG}px;
    padding-inline: ${token.paddingLG}px;
    border-bottom: 1px solid ${token.colorBorderSecondary};
  `,
  logo: css`
    color: ${token.colorPrimary};
    font-size: ${token.fontSizeHeading4}px;
    font-weight: ${token.fontWeightStrong};
    white-space: nowrap;

    &:hover {
      color: ${token.colorPrimaryHover};
    }
  `,
  menu: css`
    flex: 1;
    min-width: 0;
    border-bottom: none;
  `,
  userName: css`
    ${responsive.mobile} {
      display: none;
    }
  `,
  content: css`
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: ${token.paddingXL}px ${token.paddingLG}px;

    ${responsive.mobile} {
      padding: ${token.padding}px;
    }
  `,
  loading: css`
    display: flex;
    justify-content: center;
    padding: ${token.paddingXL * 2}px 0;
  `,
}))

interface NavItem {
  path: string
  label: string
  /** true = chỉ hiện khi đường dẫn nằm trong danh sách được phép của store. */
  requiresAccess?: boolean
}

const navItems: NavItem[] = [
  { path: '/', label: 'Trang chủ' },
  { path: '/gioi-thieu', label: 'Giới thiệu' },
  { path: '/don-hang', label: 'Đơn hàng', requiresAccess: true },
  { path: '/quan-tri', label: 'Quản trị', requiresAccess: true },
]

export default function MainLayout() {
  const { styles } = useStyles()
  const { pathname } = useLocation()
  const user = useAuthStore((s) => s.user)
  const paths = useAuthStore((s) => s.paths)
  const logout = useAuthStore((s) => s.logout)

  // Chỉ hiện những mục menu mà người dùng hiện tại được vào
  const menuItems = navItems
    .filter((item) => !item.requiresAccess || canAccess(paths, item.path))
    .map((item) => ({ key: item.path, label: <Link to={item.path}>{item.label}</Link> }))

  return (
    <Layout className={styles.layout}>
      <Layout.Header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Nội Thất
        </Link>
        <Menu
          className={styles.menu}
          mode="horizontal"
          selectedKeys={[pathname]}
          items={menuItems}
        />
        {user ? (
          <Space>
            <Typography.Text className={styles.userName}>{user.name}</Typography.Text>
            <Tag color="gold">{ROLE_LABELS[user.role]}</Tag>
            <Button onClick={logout}>Đăng xuất</Button>
          </Space>
        ) : (
          <Link to="/dang-nhap">
            <Button type="primary">Đăng nhập</Button>
          </Link>
        )}
      </Layout.Header>

      <Layout.Content className={styles.content}>
        {/* Hiện vòng xoay trong lúc chunk của trang đang tải */}
        <Suspense
          fallback={
            <div className={styles.loading}>
              <Spin size="large" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </Layout.Content>
    </Layout>
  )
}
