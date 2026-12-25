import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntdApp, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { ThemeProvider } from 'antd-style'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'
import App from '@/App'
import { appTheme } from '@/theme'
import { GlobalStyle } from '@/theme/GlobalStyle'

dayjs.locale('vi')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider locale={viVN}>
      <ThemeProvider theme={appTheme}>
        <GlobalStyle />
        <AntdApp>
          <App />
        </AntdApp>
      </ThemeProvider>
    </ConfigProvider>
  </StrictMode>,
)
