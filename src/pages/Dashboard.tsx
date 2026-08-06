import { Button } from 'antd'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRightOutlined, AuditOutlined, CheckCircleOutlined, ClockCircleOutlined, SafetyCertificateOutlined, TeamOutlined, UserAddOutlined } from '@ant-design/icons'
import { trendData } from '../data/mock'

const stats = [
  { label: '组织成员', value: '248', foot: '+12.5%', note: '较上月', icon: <TeamOutlined /> },
  { label: '今日活跃', value: '208', foot: '83.9%', note: '活跃率', icon: <CheckCircleOutlined /> },
  { label: '待处理邀请', value: '12', foot: '4', note: '即将过期', icon: <UserAddOutlined /> },
  { label: '安全事件', value: '3', foot: '-40%', note: '较上周', icon: <SafetyCertificateOutlined /> },
]

const activities = [
  { icon: <UserAddOutlined />, title: '林知夏邀请宋简加入组织', desc: '市场增长部 · 普通成员', time: '8 分钟前' },
  { icon: <SafetyCertificateOutlined />, title: '角色权限配置已更新', desc: '安全审计员 · 新增日志导出权限', time: '1 小时前' },
  { icon: <AuditOutlined />, title: '检测到一次异常登录尝试', desc: '已根据安全策略自动阻止', time: '6 小时前' },
  { icon: <TeamOutlined />, title: '顾川的账户状态已停用', desc: '操作人：沈星遥', time: '昨天' },
]

export default function DashboardPage() {
  return <>
    <div className="stat-grid">{stats.map((stat) => <article className="surface stat-card" key={stat.label}><div className="stat-card__top"><span>{stat.label}</span><i className="stat-icon">{stat.icon}</i></div><div className="stat-value">{stat.value}</div><div className="stat-foot"><b>{stat.foot}</b>{stat.note}</div></article>)}</div>
    <div className="dashboard-grid">
      <section className="surface panel">
        <div className="panel-header"><div><h2>成员活跃趋势</h2><p>近 7 天组织成员活跃与登录次数</p></div><div className="chart-legend"><span>活跃成员</span><span>登录次数</span></div></div>
        <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData} margin={{ left: -25, right: 8 }}><defs><linearGradient id="activeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4a8768" stopOpacity={0.26}/><stop offset="100%" stopColor="#4a8768" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0ea" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#89958f', fontSize: 10 }} dy={8}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#89958f', fontSize: 10 }}/><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e1e7df', boxShadow: '0 8px 20px rgba(30,60,45,.1)', fontSize: 11 }}/><Area isAnimationActive={false} type="monotone" dataKey="login" stroke="#c0b78e" fill="transparent" strokeWidth={2}/><Area isAnimationActive={false} type="monotone" dataKey="active" stroke="#3f8161" fill="url(#activeFill)" strokeWidth={2.5}/></AreaChart></ResponsiveContainer></div>
      </section>
      <section className="surface panel">
        <div className="panel-header"><div><h2>组织安全健康度</h2><p>基于身份与访问策略综合评估</p></div><Button type="text" icon={<ArrowRightOutlined />} /></div>
        <div className="health-score"><div className="score-ring"><span>92</span></div><div><h3>状态良好</h3><p>超过 86% 的同规模组织<br />仍有 2 项建议可优化</p></div></div>
        <div className="health-list"><div className="health-item"><i />多因素认证覆盖率<b>96%</b></div><div className="health-item"><i />高危权限已完成复核<b>100%</b></div><div className="health-item"><i className="warn" />长期未登录账户<b>4 个</b></div></div>
      </section>
    </div>
    <section className="surface panel"><div className="panel-header"><div><h2>最近动态</h2><p>组织内发生的关键操作与安全事件</p></div><Button type="link">查看全部 <ArrowRightOutlined /></Button></div><div className="activity-list">{activities.map((item) => <div className="activity-item" key={item.title}><span className="activity-icon">{item.icon}</span><div><strong>{item.title}</strong><small>{item.desc}</small></div><time><ClockCircleOutlined /> {item.time}</time></div>)}</div></section>
  </>
}
