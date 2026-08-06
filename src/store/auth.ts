import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppRole, SessionUser } from '../types'

const roleProfiles: Record<AppRole, SessionUser> = {
  super_admin: { name: '林知夏', email: 'admin@nexus.cn', role: 'super_admin', roleName: '超级管理员', permissions: ['dashboard', 'users', 'departments', 'roles', 'audit'] },
  org_admin: { name: '沈星遥', email: 'manager@nexus.cn', role: 'org_admin', roleName: '组织管理员', permissions: ['dashboard', 'users', 'departments'] },
  auditor: { name: '陆珩', email: 'auditor@nexus.cn', role: 'auditor', roleName: '安全审计员', permissions: ['dashboard', 'audit'] },
}

interface AuthState {
  user: SessionUser | null
  login: (email: string) => void
  logout: () => void
  switchRole: (role: AppRole) => void
  hasPermission: (permission: string) => boolean
}

export const useAuthStore = create<AuthState>()(persist((set, get) => ({
  user: null,
  login: (email) => {
    const role: AppRole = email.includes('auditor') ? 'auditor' : email.includes('manager') ? 'org_admin' : 'super_admin'
    set({ user: { ...roleProfiles[role], email } })
  },
  logout: () => set({ user: null }),
  switchRole: (role) => set({ user: roleProfiles[role] }),
  hasPermission: (permission) => Boolean(get().user?.permissions.includes(permission)),
}), { name: 'nexus-auth' }))
