import { useEffect, useMemo, useState } from 'react'
import { Avatar, Badge, Button, Dropdown, Layout, Menu, Space, Tooltip } from 'antd'
import {
  ApartmentOutlined, AuditOutlined, BellOutlined, DashboardOutlined,
  LockOutlined, MenuFoldOutlined, MenuUnfoldOutlined, QuestionCircleOutlined,
  SafetyCertificateOutlined, SettingOutlined, TeamOutlined, UserOutlined,
} from '@ant-design/icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Brand from '../Brand'
import { useAuthStore } from '../../store/auth'
import type { AppRole } from '../../types'

const { Sider, Header, Content } = Layout

const pageMeta: Record<string, [string, string]> = {
  '/dashboard': ['工作台', '掌握组织动态与安全概况'],
  '/users': ['成员管理', '管理组织成员及其访问状态'],
  '/departments': ['组织架构', '维护部门层级与负责人'],
  '/roles': ['角色权限', '按职责配置最小访问权限'],
  '/audit': ['审计日志', '追踪组织内的关键操作'],
  '/profile': ['个人中心', '维护你的资料与账户安全'],
}

export default function AppShell() {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 991px)').matches)
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 991px)').matches)
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)!
  const logout = useAuthStore((state) => state.logout)
  const switchRole = useAuthStore((state) => state.switchRole)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 991px)')
    const handleChange = (event: MediaQueryListEvent) => {
      setMobile(event.matches)
      setCollapsed(event.matches)
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  const items = useMemo(() => [
    { key: '/dashboard', icon: <DashboardOutlined />, label: '工作台', permission: 'dashboard' },
    { type: 'group' as const, label: '组织管理', children: [
      { key: '/users', icon: <TeamOutlined />, label: '成员管理', permission: 'users' },
      { key: '/departments', icon: <ApartmentOutlined />, label: '组织架构', permission: 'departments' },
      { key: '/roles', icon: <SafetyCertificateOutlined />, label: '角色权限', permission: 'roles' },
    ] },
    { type: 'group' as const, label: '安全与合规', children: [
      { key: '/audit', icon: <AuditOutlined />, label: '审计日志', permission: 'audit' },
    ] },
  ].map((item) => item.children
    ? { ...item, children: item.children.filter((child) => user.permissions.includes(child.permission)) }
    : item
  ).filter((item) => item.type === 'group' || user.permissions.includes(item.permission!)), [user.permissions])

  const [title, subtitle] = pageMeta[location.pathname] ?? ['Nexus IAM', '企业身份与访问管理平台']

  return (
    <Layout className="app-layout">
      <Sider className="app-sider" width={252} collapsedWidth={mobile ? 0 : 76} collapsed={collapsed} trigger={null}>
        <div className="sider-brand"><Brand compact={collapsed} /></div>
        {!collapsed && <div className="workspace-switch"><span className="workspace-icon">N</span><div><small>当前工作区</small><strong>Nexus 科技</strong></div><span>⌄</span></div>}
        <Menu mode="inline" selectedKeys={[location.pathname]} items={items} onClick={({ key }) => { navigate(key); if (mobile) setCollapsed(true) }} />
        <div className="sider-footer">
          {!collapsed && <div className="security-card"><LockOutlined /><div><strong>安全评分 92</strong><small>组织安全状态良好</small></div></div>}
          <Menu mode="inline" selectedKeys={[]} items={[{ key: '/profile', icon: <SettingOutlined />, label: '账户设置' }]} onClick={({ key }) => navigate(key)} />
        </div>
      </Sider>
      <Layout>
        <Header className="app-header">
          <Button type="text" className="collapse-btn" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={() => setCollapsed(!collapsed)} />
          <Space size={10} className="header-actions">
            <Tooltip title="帮助中心"><Button type="text" shape="circle" icon={<QuestionCircleOutlined />} /></Tooltip>
            <Badge dot offset={[-5, 5]}><Button type="text" shape="circle" icon={<BellOutlined />} /></Badge>
            <div className="header-divider" />
            <Dropdown trigger={['click']} menu={{ items: [
              { key: 'profile', label: '个人中心', icon: <UserOutlined />, onClick: () => navigate('/profile') },
              { type: 'divider' },
              { key: 'switch-role', label: '切换角色', children: [
                { key: 'super_admin', label: '超级管理员', disabled: user.role === 'super_admin', onClick: () => switchRole('super_admin' as AppRole) },
                { key: 'org_admin', label: '组织管理员', disabled: user.role === 'org_admin', onClick: () => switchRole('org_admin' as AppRole) },
                { key: 'auditor', label: '安全审计员', disabled: user.role === 'auditor', onClick: () => switchRole('auditor' as AppRole) },
              ] },
              { type: 'divider' },
              { key: 'logout', label: '退出登录', danger: true, onClick: () => { logout(); navigate('/login') } },
            ] }}>
              <button className="user-trigger"><Avatar size={36} style={{ background: '#d9ebe1', color: '#2f6d50' }}>{user.name.slice(0, 1)}</Avatar><div><strong>{user.name}</strong><small>{user.roleName}</small></div><span>⌄</span></button>
            </Dropdown>
          </Space>
        </Header>
        <Content className="app-content">
          <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div></div>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
