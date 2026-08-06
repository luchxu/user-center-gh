import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Button, Form, Input, message, Modal, Select, Skeleton, Table } from 'antd'
import { ApartmentOutlined, EditOutlined, PlusOutlined, UserOutlined } from '@ant-design/icons'
import { departments as seedDepartments } from '../data/mock'
import { api } from '../services/api'
import type { Department, User } from '../types'

export default function DepartmentsPage() {
  const [selectedName, setSelectedName] = useState(seedDepartments[0].name)
  const [rootExpanded, setRootExpanded] = useState(true)
  const [expandedDepartment, setExpandedDepartment] = useState<string | null>(seedDepartments[0].name)
  const [editOpen, setEditOpen] = useState(false)
  const [memberOpen, setMemberOpen] = useState(false)
  const [editForm] = Form.useForm<Pick<Department, 'name' | 'lead'>>()
  const [memberForm] = Form.useForm<{ userId: string }>()
  const client = useQueryClient()
  const { data: departmentData = [], isLoading: departmentsLoading } = useQuery({ queryKey: ['departments'], queryFn: api.getDepartments })
  const { data: users = [], isLoading: usersLoading } = useQuery({ queryKey: ['users'], queryFn: api.getUsers })
  const selected = departmentData.find((department) => department.name === selectedName) ?? departmentData[0]
  const members = selected ? users.filter((user) => user.department === selected.name) : []
  const availableMembers = selected ? users.filter((user) => user.department !== selected.name) : []

  const editMutation = useMutation({
    mutationFn: ({ originalName, input }: { originalName: string; input: Pick<Department, 'name' | 'lead'> }) => api.updateDepartment(originalName, input),
    onSuccess: async (updated, variables) => {
      client.setQueryData<Department[]>(['departments'], (current = []) => current.map((department) => department.name === variables.originalName ? updated : department))
      if (updated.name !== variables.originalName) {
        client.setQueryData<User[]>(['users'], (current = []) => current.map((user) => user.department === variables.originalName ? { ...user, department: updated.name } : user))
        setSelectedName(updated.name)
        setExpandedDepartment(updated.name)
      }
      await Promise.all([client.invalidateQueries({ queryKey: ['departments'] }), client.invalidateQueries({ queryKey: ['users'] })])
      setEditOpen(false)
      message.success('部门信息已更新')
    },
    onError: () => message.error('部门更新失败，请检查名称是否重复'),
  })

  const memberMutation = useMutation({
    mutationFn: ({ userId, department }: { userId: string; department: string }) => api.assignUserDepartment(userId, department),
    onSuccess: async (updated) => {
      client.setQueryData<User[]>(['users'], (current = []) => current.map((user) => user.id === updated.id ? updated : user))
      await client.invalidateQueries({ queryKey: ['users'] })
      setMemberOpen(false)
      memberForm.resetFields()
      message.success(`${updated.name} 已加入当前部门`)
    },
    onError: () => message.error('添加成员失败，请稍后重试'),
  })

  const selectDepartment = (department: Department) => {
    setSelectedName(department.name)
    setExpandedDepartment((current) => current === department.name ? null : department.name)
  }

  const openEdit = () => {
    if (!selected) return
    editForm.setFieldsValue({ name: selected.name, lead: selected.lead })
    setEditOpen(true)
  }

  if (departmentsLoading || !selected) return <Skeleton active />

  return <>
    <div className="department-layout">
      <aside className="surface department-tree">
        <div className="tree-title"><strong>组织架构</strong></div>
        <div className="dept-tree-item active" onClick={() => setRootExpanded((expanded) => !expanded)}><span><ApartmentOutlined /> Nexus 科技</span><span>{rootExpanded ? '收起' : '展开'}</span></div>
        {rootExpanded && departmentData.map((department) => <div key={department.name}>
          <div className={`dept-tree-item ${selected.name === department.name ? 'active' : ''}`} onClick={() => selectDepartment(department)}><span>{department.name}</span><span>{department.count}</span></div>
          {expandedDepartment === department.name && department.children.map((child) => <div className="dept-tree-item dept-tree-child" key={child}>{child}</div>)}
        </div>)}
      </aside>
      <section className="surface department-detail">
        <div className="department-hero"><div><h2>{selected.name}</h2><p>负责人：{selected.lead} · 更新于今天 10:32</p></div><Button icon={<EditOutlined />} onClick={openEdit}>编辑部门</Button></div>
        <div className="mini-stats"><div className="mini-stat"><span>部门成员</span><strong>{selected.count}</strong></div><div className="mini-stat"><span>下级部门</span><strong>{selected.children.length}</strong></div><div className="mini-stat"><span>本月新成员</span><strong>+{Math.max(2, selected.children.length * 2)}</strong></div></div>
        <div className="panel-header"><div><h2>部门成员</h2><p>当前部门的直属成员</p></div><Button type="primary" icon={<PlusOutlined />} disabled={!availableMembers.length} onClick={() => setMemberOpen(true)}>添加成员</Button></div>
        <Table rowKey="id" size="small" loading={usersLoading} pagination={false} dataSource={members} columns={[{ title: '成员', render: (_, user) => <div className="person-cell"><Avatar style={{ background: user.avatarColor }} icon={<UserOutlined />} /><div><strong>{user.name}</strong><small>{user.email}</small></div></div> }, { title: '角色', dataIndex: 'role' }, { title: '最近活跃', dataIndex: 'lastActive' }]} />
      </section>
    </div>
    <Modal title="编辑部门" open={editOpen} onCancel={() => setEditOpen(false)} onOk={async () => {
      const input = await editForm.validateFields()
      await editMutation.mutateAsync({ originalName: selected.name, input })
    }} confirmLoading={editMutation.isPending} okText="保存修改" cancelText="取消">
      <Form form={editForm} layout="vertical" style={{ marginTop: 22 }}><Form.Item name="name" label="部门名称" rules={[{ required: true, message: '请输入部门名称' }]}><Input /></Form.Item><Form.Item name="lead" label="部门负责人" rules={[{ required: true, message: '请输入负责人' }]}><Input /></Form.Item></Form>
    </Modal>
    <Modal title={`添加成员到${selected.name}`} open={memberOpen} onCancel={() => setMemberOpen(false)} onOk={async () => {
      const { userId } = await memberForm.validateFields()
      await memberMutation.mutateAsync({ userId, department: selected.name })
    }} confirmLoading={memberMutation.isPending} okText="确认添加" cancelText="取消">
      <Form form={memberForm} layout="vertical" style={{ marginTop: 22 }}><Form.Item name="userId" label="选择成员" rules={[{ required: true, message: '请选择成员' }]}><Select showSearch optionFilterProp="label" placeholder="搜索并选择其他部门成员" options={availableMembers.map((user) => ({ value: user.id, label: `${user.name} · ${user.department}` }))} /></Form.Item></Form>
    </Modal>
  </>
}
