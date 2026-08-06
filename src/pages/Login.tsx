import { useEffect } from 'react'
import { Button, Checkbox, Form, Input, message } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import Brand from '../components/Brand'
import { useAuthStore } from '../store/auth'

export default function LoginPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const login = useAuthStore((state) => state.login)
  const [form] = Form.useForm()

  useEffect(() => { if (user) navigate('/dashboard', { replace: true }) }, [user, navigate])

  const submit = async ({ email }: { email: string; password: string }) => {
    await new Promise((resolve) => setTimeout(resolve, 650))
    login(email)
    message.success('欢迎回来，已安全登录')
    navigate('/dashboard')
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <Brand />
        <div className="login-form-wrap">
          <h1>欢迎回来</h1>
          <p>登录 Nexus，安全地管理组织成员与访问权限</p>
          <Form form={form} layout="vertical" initialValues={{ email: 'admin@nexus.cn', password: 'Nexus@2026', remember: true }} onFinish={submit}>
            <Form.Item label="工作邮箱" name="email" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入有效邮箱' }]}>
              <Input prefix={<MailOutlined />} placeholder="name@company.com" />
            </Form.Item>
            <Form.Item label="登录密码" name="password" rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少 6 位' }]}>
              <Input.Password prefix={<LockOutlined />} placeholder="输入登录密码" />
            </Form.Item>
            <div className="login-form-foot"><Form.Item name="remember" valuePropName="checked" noStyle><Checkbox>保持登录</Checkbox></Form.Item><a>忘记密码？</a></div>
            <Form.Item><Button type="primary" htmlType="submit" block>安全登录</Button></Form.Item>
          </Form>
          <div className="demo-tip"><b>演示提示</b><br />使用 admin@nexus.cn 登录超级管理员；将前缀改为 manager 或 auditor 可体验不同权限。</div>
        </div>
        <span className="login-copyright">© 2026 Nexus Identity Cloud · 安全守护每一次访问</span>
      </section>
      <section className="login-visual">
        <div className="visual-grid" />
        <div className="visual-content">
          <span className="visual-pill"><i />身份安全服务运行正常</span>
          <h2>让每一次访问，<br />都清晰且可信。</h2>
          <p>统一管理组织身份、权限与安全策略，在简洁的工作空间里获得企业级访问控制能力。</p>
          <div className="visual-metrics"><div><strong>99.99%</strong><span>服务可用性</span></div><div><strong>256-bit</strong><span>端到端加密</span></div><div><strong>24 / 7</strong><span>安全监测</span></div></div>
        </div>
      </section>
    </main>
  )
}
