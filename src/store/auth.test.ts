import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from './auth'

describe('auth store', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ user: null })
  })

  it('logs in as super admin by default', () => {
    useAuthStore.getState().login('admin@nexus.cn')
    expect(useAuthStore.getState().user?.role).toBe('super_admin')
    expect(useAuthStore.getState().hasPermission('roles')).toBe(true)
  })

  it('limits auditors to dashboard and audit records', () => {
    useAuthStore.getState().login('auditor@nexus.cn')
    expect(useAuthStore.getState().hasPermission('audit')).toBe(true)
    expect(useAuthStore.getState().hasPermission('users')).toBe(false)
  })

  it('clears the active session on logout', () => {
    useAuthStore.getState().login('manager@nexus.cn')
    useAuthStore.getState().logout()
    expect(useAuthStore.getState().user).toBeNull()
  })
})
