export type UserStatus = 'active' | 'pending' | 'disabled'

export interface User {
  id: string
  name: string
  email: string
  phone: string
  department: string
  role: string
  status: UserStatus
  lastActive: string
  joinedAt: string
  avatarColor: string
}

export interface Role {
  id: string
  name: string
  description: string
  memberCount: number
  permissions: string[]
  color: string
  builtin?: boolean
}

export interface Department {
  name: string
  count: number
  lead: string
  children: string[]
}

export type AppRole = 'super_admin' | 'org_admin' | 'auditor'

export interface SessionUser {
  name: string
  email: string
  role: AppRole
  roleName: string
  permissions: string[]
}

export interface AuditRecord {
  id: string
  operator: string
  action: string
  target: string
  ip: string
  time: string
  result: '成功' | '失败'
}
