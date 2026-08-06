import { Button } from 'antd'
import { useNavigate } from 'react-router-dom'

export default function ForbiddenPage() {
  const navigate = useNavigate()
  return <div className="error-page"><div><div className="error-code">403</div><h2>当前角色无权访问</h2><p>此页面需要更高等级的组织管理权限，你可以切换演示角色后重试。</p><Button type="primary" onClick={() => navigate('/dashboard')}>返回工作台</Button></div></div>
}
