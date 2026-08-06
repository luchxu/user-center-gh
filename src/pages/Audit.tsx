import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button, DatePicker, Input, Select, Table, Tag } from 'antd'
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons'
import { api } from '../services/api'

export default function AuditPage() {
  const [keyword, setKeyword] = useState('')
  const { data = [], isLoading } = useQuery({ queryKey: ['audits'], queryFn: api.getAudits })
  const filtered = data.filter((item) => `${item.operator}${item.action}${item.target}`.includes(keyword))
  return <><div className="toolbar"><div className="toolbar-left"><Input className="search-input" prefix={<SearchOutlined />} placeholder="搜索操作人、动作或对象" value={keyword} onChange={(e) => setKeyword(e.target.value)} /><Select defaultValue="all" options={[{ value: 'all', label: '全部操作' }, { value: 'account', label: '账户操作' }, { value: 'security', label: '安全事件' }]} /><DatePicker.RangePicker /></div><Button icon={<DownloadOutlined />}>导出日志</Button></div><section className="surface data-card"><Table rowKey="id" loading={isLoading} dataSource={filtered} scroll={{ x: 900 }} pagination={{ pageSize: 6 }} columns={[{ title: '时间', dataIndex: 'time', width: 160 }, { title: '操作人', dataIndex: 'operator', width: 105 }, { title: '操作类型', dataIndex: 'action', width: 110, render: (value) => <Tag bordered={false} color="green">{value}</Tag> }, { title: '操作对象', dataIndex: 'target' }, { title: '来源 IP', dataIndex: 'ip', width: 120 }, { title: '结果', dataIndex: 'result', width: 75, render: (value) => <span className={`status-dot audit-result ${value === '成功' ? 'status-active' : 'status-disabled'}`}>{value}</span> }]} /></section></>
}
