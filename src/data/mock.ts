import type { AuditRecord, Department, Role, User } from '../types'

export const users: User[] = [
  { id: 'U-1001', name: '林知夏', email: 'zhixia.lin@nexus.cn', phone: '138 **** 2048', department: '产品设计部', role: '组织管理员', status: 'active', lastActive: '刚刚', joinedAt: '2025-02-18', avatarColor: '#5a9c7d' },
  { id: 'U-1002', name: '周屿', email: 'yu.zhou@nexus.cn', phone: '186 **** 9271', department: '研发中心', role: '研发成员', status: 'active', lastActive: '5 分钟前', joinedAt: '2025-03-06', avatarColor: '#728f86' },
  { id: 'U-1003', name: '陈默', email: 'mo.chen@nexus.cn', phone: '159 **** 6103', department: '数据平台部', role: '数据分析师', status: 'active', lastActive: '28 分钟前', joinedAt: '2025-05-21', avatarColor: '#6c8e7e' },
  { id: 'U-1004', name: '宋简', email: 'jian.song@nexus.cn', phone: '133 **** 5519', department: '市场增长部', role: '普通成员', status: 'pending', lastActive: '尚未登录', joinedAt: '2026-07-27', avatarColor: '#94a99f' },
  { id: 'U-1005', name: '许棠', email: 'tang.xu@nexus.cn', phone: '177 **** 0385', department: '产品设计部', role: '设计师', status: 'active', lastActive: '2 小时前', joinedAt: '2025-08-12', avatarColor: '#798f86' },
  { id: 'U-1006', name: '顾川', email: 'chuan.gu@nexus.cn', phone: '189 **** 4722', department: '研发中心', role: '研发成员', status: 'disabled', lastActive: '14 天前', joinedAt: '2024-11-03', avatarColor: '#a1aaa5' },
  { id: 'U-1007', name: '沈星遥', email: 'xingyao.shen@nexus.cn', phone: '136 **** 8650', department: '人力资源部', role: 'HR 管理员', status: 'active', lastActive: '昨天 18:32', joinedAt: '2025-01-16', avatarColor: '#648a78' },
  { id: 'U-1008', name: '陆珩', email: 'heng.lu@nexus.cn', phone: '151 **** 3307', department: '安全合规部', role: '审计员', status: 'active', lastActive: '昨天 16:45', joinedAt: '2024-09-28', avatarColor: '#718980' },
]

export const roles: Role[] = [
  { id: 'R-01', name: '超级管理员', description: '拥有组织内全部管理权限', memberCount: 2, permissions: ['全部权限'], color: '#407d62', builtin: true },
  { id: 'R-02', name: '组织管理员', description: '管理成员、部门及基础配置', memberCount: 6, permissions: ['成员管理', '部门管理', '邀请成员'], color: '#5d8e78', builtin: true },
  { id: 'R-03', name: '安全审计员', description: '查看审计记录与安全策略', memberCount: 3, permissions: ['审计日志', '登录记录', '安全策略'], color: '#6f857c' },
  { id: 'R-04', name: '研发成员', description: '访问研发空间及内部应用', memberCount: 86, permissions: ['应用访问', '个人设置'], color: '#82958d' },
  { id: 'R-05', name: '普通成员', description: '使用企业基础应用与服务', memberCount: 148, permissions: ['基础应用', '个人设置'], color: '#9aaa9f' },
]

export const audits: AuditRecord[] = [
  { id: 'LOG-8821', operator: '林知夏', action: '邀请成员', target: '宋简 · 市场增长部', ip: '10.24.8.16', time: '2026-07-28 10:42:18', result: '成功' },
  { id: 'LOG-8820', operator: '系统策略', action: '强制下线', target: '异常会话 SE-1092', ip: '系统任务', time: '2026-07-28 09:18:07', result: '成功' },
  { id: 'LOG-8819', operator: '周屿', action: '修改密码', target: '个人账户', ip: '10.24.12.33', time: '2026-07-28 08:56:42', result: '成功' },
  { id: 'LOG-8818', operator: '未知用户', action: '登录账户', target: 'admin@nexus.cn', ip: '45.77.18.90', time: '2026-07-28 03:22:16', result: '失败' },
  { id: 'LOG-8817', operator: '林知夏', action: '更新角色', target: '安全审计员', ip: '10.24.8.16', time: '2026-07-27 17:36:09', result: '成功' },
  { id: 'LOG-8816', operator: '沈星遥', action: '禁用成员', target: '顾川 · 研发中心', ip: '10.24.6.22', time: '2026-07-27 16:11:53', result: '成功' },
]

export const trendData = [
  { day: '07/22', active: 168, login: 221 },
  { day: '07/23', active: 182, login: 248 },
  { day: '07/24', active: 176, login: 238 },
  { day: '07/25', active: 196, login: 272 },
  { day: '07/26', active: 142, login: 186 },
  { day: '07/27', active: 151, login: 203 },
  { day: '07/28', active: 208, login: 294 },
]

export const departments: Department[] = [
  { name: '研发中心', count: 96, lead: '周屿', children: ['前端研发组', '服务端研发组', '质量保障组'] },
  { name: '产品设计部', count: 38, lead: '林知夏', children: ['产品策略组', '体验设计组'] },
  { name: '市场增长部', count: 42, lead: '韩清', children: ['品牌市场组', '用户增长组'] },
  { name: '数据平台部', count: 27, lead: '陈默', children: ['数据工程组', '商业分析组'] },
  { name: '职能中心', count: 31, lead: '沈星遥', children: ['人力资源部', '财务与法务部'] },
]
