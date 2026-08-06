import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import './styles/global.css'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

async function enableMocking() {
  if (import.meta.env.MODE === 'test') return
  const { worker } = await import('./mocks/browser')
  return worker.start({ onUnhandledRequest: 'bypass' })
}

await enableMocking()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#39775b',
          colorInfo: '#39775b',
          colorSuccess: '#4d8a6c',
          colorWarning: '#b58a4b',
          colorBgLayout: '#f3f4ee',
          colorText: '#18352a',
          colorTextSecondary: '#6d7e76',
          borderRadius: 10,
          borderRadiusLG: 16,
          fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', sans-serif",
          boxShadowSecondary: '0 16px 40px rgba(32, 68, 52, .10)',
        },
        components: {
          Button: { controlHeight: 38, fontWeight: 500 },
          Input: { controlHeight: 40 },
          Select: { controlHeight: 40 },
          Table: { headerBg: '#f7f8f3', headerColor: '#66776f', rowHoverBg: '#f8faf6' },
          Menu: { itemBorderRadius: 10, itemHeight: 44, itemMarginInline: 12 },
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><App /></BrowserRouter>
      </QueryClientProvider>
    </ConfigProvider>
  </React.StrictMode>,
)
