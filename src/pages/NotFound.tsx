import { Button } from 'antd'
import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return <div className="error-page"><div><div className="error-code">404</div><h2>页面似乎走远了</h2><p>你访问的页面不存在或已被移动，请检查地址后重试。</p><Button type="primary" onClick={() => navigate('/dashboard')}>返回工作台</Button></div></div>
}
