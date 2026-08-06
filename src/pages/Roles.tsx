import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Checkbox, Descriptions, Form, Input, message, Modal, Skeleton } from 'antd'
import { PlusOutlined, SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons'
import { api } from '../services/api'
import type { Role } from '../types'

const permissionOptions = [
  { label: '成员管理', value: '成员管理' },
  { label: '部门管理', value: '部门管理' },
  { label: '角色管理', value: '角色管理' },
  { label: '审计日志', value: '审计日志' },
  { label: '安全策略', value: '安全策略' },
  { label: '应用访问', value: '应用访问' },
  { label: '个人设置', value: '个人设置' },
]

export default function RolesPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [form] = Form.useForm<Pick<Role, 'name' | 'description' | 'permissions'>>()
  const client = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['roles'], queryFn: api.getRoles })
  const createMutation = useMutation({
    mutationFn: api.createRole,
    onSuccess: async (created) => {
      client.setQueryData<Role[]>(['roles'], (current = []) => [...current, created])
      await client.invalidateQueries({ queryKey: ['roles'] })
      setCreateOpen(false)
      form.resetFields()
      message.success('角色已创建')
    },
    onError: () => message.error('创建失败，请检查角色名称是否重复'),
  })

  const openRole = (role: Role) => setSelectedRole(role)

  return <>
    <div className="toolbar"><div /><Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>创建角色</Button></div>
    {isLoading ? <Skeleton active /> : <div className="role-grid">{data.map((role) => <article className="surface role-card role-card--interactive" role="button" tabIndex={0} aria-label={`查看${role.name}详情`} key={role.id} onClick={() => openRole(role)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') openRole(role) }}>
      <div className="role-card__top"><span className="role-symbol" style={{ background: role.color }}><SafetyCertificateOutlined /></span><div><h3>{role.name}</h3>{role.builtin && <span style={{ fontSize: 9, color: '#829088' }}>系统内置角色</span>}</div></div>
      <p>{role.description}</p><div className="role-card__meta"><span><TeamOutlined /> {role.memberCount} 位成员</span><span>{role.permissions.length} 组权限</span></div><div className="permission-tags">{role.permissions.map((item) => <span key={item}>{item}</span>)}</div>
    </article>)}</div>}

    <Modal title="创建角色" open={createOpen} onCancel={() => setCreateOpen(false)} onOk={async () => {
      const input = await form.validateFields()
      await createMutation.mutateAsync(input)
    }} confirmLoading={createMutation.isPending} okText="确认创建" cancelText="取消">
      <Form form={form} layout="vertical" style={{ marginTop: 22 }} initialValues={{ permissions: ['应用访问', '个人设置'] }}>
        <Form.Item name="name" label="角色名称" rules={[{ required: true, message: '请输入角色名称' }, { max: 20, message: '角色名称不能超过 20 个字符' }]}><Input placeholder="例如：项目管理员" /></Form.Item>
        <Form.Item name="description" label="角色说明" rules={[{ required: true, message: '请输入角色说明' }, { max: 80, message: '角色说明不能超过 80 个字符' }]}><Input.TextArea rows={3} placeholder="说明该角色的职责和使用范围" /></Form.Item>
        <Form.Item name="permissions" label="权限配置" rules={[{ required: true, message: '请至少选择一项权限' }]}><Checkbox.Group className="role-permission-options" options={permissionOptions} /></Form.Item>
      </Form>
    </Modal>

    <Modal title="角色详情" open={Boolean(selectedRole)} onCancel={() => setSelectedRole(null)} footer={<Button type="primary" onClick={() => setSelectedRole(null)}>关闭</Button>}>
      {selectedRole && <div className="role-detail"><div className="role-detail__header"><span className="role-symbol" style={{ background: selectedRole.color }}><SafetyCertificateOutlined /></span><div><h3>{selectedRole.name}</h3><p>{selectedRole.description}</p></div></div><Descriptions column={1} size="small" items={[{ key: 'id', label: '角色编号', children: selectedRole.id }, { key: 'type', label: '角色类型', children: selectedRole.builtin ? '系统内置角色' : '自定义角色' }, { key: 'members', label: '成员数量', children: `${selectedRole.memberCount} 位` }]} /><div className="role-detail__permissions"><strong>权限清单</strong><div className="permission-tags">{selectedRole.permissions.map((permission) => <span key={permission}>{permission}</span>)}</div></div></div>}
    </Modal>
  </>
}
