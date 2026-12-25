import { createGlobalStyle } from 'antd-style'

/** Style toàn cục, cũng viết bằng TS và dùng được token của theme. */
export const GlobalStyle = createGlobalStyle(({ theme }) => ({
  '*, *::before, *::after': {
    boxSizing: 'border-box',
  },
  'html, body, #root': {
    height: '100%',
  },
  body: {
    margin: 0,
    fontFamily: theme.fontFamily,
    color: theme.colorText,
    background: theme.colorBgLayout,
  },
}))
