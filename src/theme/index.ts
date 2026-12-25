import type { ThemeConfig } from 'antd'

/**
 * Theme chung của toàn app. Đổi màu thương hiệu, bo góc, font ở đây —
 * mọi component antd và mọi style viết bằng createStyles sẽ đổi theo.
 */
export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: '#8b5e3c',
    colorInfo: '#8b5e3c',
    borderRadius: 8,
    fontFamily:
      "'Be Vietnam Pro', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif",
  },
  components: {
    Layout: {
      headerBg: '#ffffff',
      bodyBg: '#faf7f4',
    },
  },
}
