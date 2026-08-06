import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Button, Descriptions, Dropdown, Form, Input, message, Modal, Select, Table } from 'antd'
import type { TableColumnsType } from 'antd'
import { EllipsisOutlined, ExclamationCircleOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { api } from '../services/api'
import type { User, UserStatus } from '../types'

const statusText: Record<UserStatus, string> = { active: '正常', pending: '待激活', disabled: '已停用' }

export default function UsersPage() {
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>('all')
  const [open, setOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [userModal, setUserModal] = useState<'detail' | 'edit' | null>(null)
  const [form] = Form.useForm()
  const [editForm] = Form.useForm()
  const [modal, modalContext] = Modal.useModal()
  const client = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['users'], queryFn: api.getUsers })
  const createMutation = useMutation({ mutationFn: api.createUser, onSuccess: () => { client.invalidateQueries({ queryKey: ['users'] }); setOpen(false); form.resetFields(); message.success('邀请已发送，新成员将收到激活邮件') }, onError: () => message.error('邀请发送失败，请稍后重试') })
  const statusMutation = useMutation({ mutationFn: ({ id, status }: { id: string; status: UserStatus }) => api.updateUserStatus(id, status), onSuccess: () => { client.invalidateQueries({ queryKey: ['users'] }); message.success('成员状态已更新') }, onError: () => message.error('状态更新失败，请稍后重试') })
  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Pick<User, 'name' | 'email' | 'phone' | 'department' | 'role'> }) => api.updateUser(id, input),
    onSuccess: async (updated) => {
      client.setQueryData<User[]>(['users'], (current = []) => current.map((user) => user.id === updated.id ? updated : user))
      await client.invalidateQueries({ queryKey: ['users'] })
      setUserModal(null)
      setSelectedUser(null)
      message.success('成员资料已保存')
    },
    onError: () => message.error('保存失败，请检查填写内容后重试'),
  })
  const deleteMutation = useMutation({
    mutationFn: api.deleteUser,
    onSuccess: async (_, deletedId) => {
      client.setQueryData<User[]>(['users'], (current = []) => current.filter((user) => user.id !== deletedId))
      await client.invalidateQueries({ queryKey: ['users'] })
      message.success('成员已从组织中删除')
    },
    onError: () => message.error('删除失败，请刷新页面后重试'),
  })

  const showDetail = (user: User) => {
    setSelectedUser(user)
    setUserModal('detail')
  }

  const showEdit = (user: User) => {
    setSelectedUser(user)
    editForm.setFieldsValue({ name: user.name, email: user.email, phone: user.phone, department: user.department, role: user.role })
    setUserModal('edit')
  }

  const confirmDelete = (user: User) => {
    modal.confirm({
      title: `删除成员 ${user.name}？`,
      icon: <ExclamationCircleOutlined />,
      content: '删除后，该成员将无法访问组织资源，此操作不可撤销。',
      okText: '确认删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => deleteMutation.mutateAsync(user.id),
    })
  }

  const filtered = useMemo(() => data.filter((user) => {
    const matchesKeyword = `${user.name}${user.email}${user.department}`.toLowerCase().includes(keyword.toLowerCase())
    return matchesKeyword && (status === 'all' || user.status === status)
  }), [data, keyword, status])

  const columns: TableColumnsType<User> = [
    { title: '成员', dataIndex: 'name', width: 230, render: (_, user) => <div className="person-cell"><Avatar style={{ background: user.avatarColor }}>{user.name.slice(0, 1)}</Avatar><div><strong>{user.name}</strong><small>{user.email}</small></div></div> },
    { title: '部门', dataIndex: 'department', width: 135 },
    { title: '角色', dataIndex: 'role', width: 125 },
    { title: '状态', dataIndex: 'status', width: 95, render: (value: UserStatus) => <span className={`status-dot status-${value}`}>{statusText[value]}</span> },
    { title: '最近活跃', dataIndex: 'lastActive', width: 110 },
    { title: '加入时间', dataIndex: 'joinedAt', width: 110 },
    { title: '', key: 'action', width: 54, align: 'center', render: (_, user) => <Dropdown trigger={['click']} menu={{ items: [
      { key: 'detail', label: '查看详情', onClick: () => showDetail(user) },
      { key: 'edit', label: '编辑成员', onClick: () => showEdit(user) },
      { type: 'divider' },
      user.status === 'disabled' ? { key: 'enable', label: '恢复账户', onClick: () => statusMutation.mutate({ id: user.id, status: 'active' }) } : { key: 'disable', label: '停用账户', danger: true, onClick: () => statusMutation.mutate({ id: user.id, status: 'disabled' }) },
      { type: 'divider' },
      { key: 'delete', label: '删除成员', danger: true, onClick: () => confirmDelete(user) },
    ] }}><Button type="text" icon={<EllipsisOutlined />} /></Dropdown> },
  ]

  return <>
    {modalContext}
    <div className="toolbar"><div className="toolbar-left"><Input className="search-input" prefix={<SearchOutlined />} placeholder="搜索姓名、邮箱或部门" allowClear value={keyword} onChange={(e) => setKeyword(e.target.value)} /><Select className="status-filter" popupMatchSelectWidth value={status} onChange={setStatus} options={[{ value: 'all', label: '全部状态' }, { value: 'active', label: '正常' }, { value: 'pending', label: '待激活' }, { value: 'disabled', label: '已停用' }]} /></div><div className="toolbar-right"><Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>邀请成员</Button></div></div>
    <section className="surface data-card"><Table rowKey="id" columns={columns} dataSource={filtered} loading={isLoading} scroll={{ x: 980 }} pagination={{ pageSize: 6, showTotal: (total) => `共 ${total} 位成员` }} /></section>
    <Modal title="邀请新成员" open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()} confirmLoading={createMutation.isPending} okText="发送邀请" cancelText="取消">
      <Form form={form} layout="vertical" style={{ marginTop: 22 }} onFinish={(values) => createMutation.mutate(values)}>
        <Form.Item name="name" label="成员姓名" rules={[{ required: true, message: '请输入姓名' }]}><Input placeholder="例如：江川" /></Form.Item>
        <Form.Item name="email" label="工作邮箱" rules={[{ required: true }, { type: 'email', message: '邮箱格式不正确' }]}><Input placeholder="name@company.com" /></Form.Item>
        <Form.Item name="department" label="所属部门" rules={[{ required: true }]}><Select placeholder="选择部门" options={['研发中心','产品设计部','市场增长部','数据平台部','人力资源部'].map((value) => ({ value, label: value }))} /></Form.Item>
        <Form.Item name="role" label="成员角色" initialValue="普通成员"><Select options={['普通成员','研发成员','数据分析师','组织管理员'].map((value) => ({ value, label: value }))} /></Form.Item>
      </Form>
    </Modal>
    <Modal title="成员详情" open={userModal === 'detail'} onCancel={() => setUserModal(null)} footer={[<Button key="close" onClick={() => setUserModal(null)}>关闭</Button>, <Button key="edit" type="primary" onClick={() => selectedUser && showEdit(selectedUser)}>编辑成员</Button>]}>
      {selectedUser && <div className="member-detail"><div className="member-detail__header"><Avatar size={56} style={{ background: selectedUser.avatarColor }}>{selectedUser.name.slice(0, 1)}</Avatar><div><h3>{selectedUser.name}</h3><p>{selectedUser.email}</p><span className={`status-dot status-${selectedUser.status}`}>{statusText[selectedUser.status]}</span></div></div><Descriptions column={1} size="small" items={[{ key: 'id', label: '成员编号', children: selectedUser.id }, { key: 'phone', label: '手机号码', children: selectedUser.phone }, { key: 'department', label: '所属部门', children: selectedUser.department }, { key: 'role', label: '成员角色', children: selectedUser.role }, { key: 'joinedAt', label: '加入时间', children: selectedUser.joinedAt }, { key: 'lastActive', label: '最近活跃', children: selectedUser.lastActive }]} /></div>}
    </Modal>
    <Modal title="编辑成员" open={userModal === 'edit'} onCancel={() => setUserModal(null)} onOk={async () => {
      if (!selectedUser) return
      const input = await editForm.validateFields()
      await updateMutation.mutateAsync({ id: selectedUser.id, input })
    }} confirmLoading={updateMutation.isPending} okText="保存修改" cancelText="取消">
      <Form form={editForm} layout="vertical" style={{ marginTop: 22 }}>
        <Form.Item name="name" label="成员姓名" rules={[{ required: true, message: '请输入姓名' }]}><Input /></Form.Item>
        <Form.Item name="email" label="工作邮箱" rules={[{ required: true }, { type: 'email', message: '邮箱格式不正确' }]}><Input /></Form.Item>
        <Form.Item name="phone" label="手机号码" rules={[{ required: true, message: '请输入手机号码' }]}><Input /></Form.Item>
        <Form.Item name="department" label="所属部门" rules={[{ required: true }]}><Select options={['研发中心','产品设计部','市场增长部','数据平台部','人力资源部','安全合规部'].map((value) => ({ value, label: value }))} /></Form.Item>
        <Form.Item name="role" label="成员角色" rules={[{ required: true }]}><Select options={['普通成员','研发成员','设计师','数据分析师','组织管理员','HR 管理员','审计员'].map((value) => ({ value, label: value }))} /></Form.Item>
      </Form>
    </Modal>
  </>
}
