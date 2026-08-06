import type { AuditRecord, Department, Role, User } from '../types'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.status === 204 ? undefined as T : response.json()
}

export const api = {
  getUsers: () => request<User[]>('/api/users'),
  createUser: (input: Pick<User, 'name' | 'email' | 'department' | 'role'>) => request<User>('/api/users', { method: 'POST', body: JSON.stringify(input) }),
  updateUser: (id: string, input: Pick<User, 'name' | 'email' | 'phone' | 'department' | 'role'>) => request<User>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  updateUserStatus: (id: string, status: User['status']) => request<void>(`/api/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteUser: (id: string) => request<void>(`/api/users/${id}`, { method: 'DELETE' }),
  assignUserDepartment: (id: string, department: string) => request<User>(`/api/users/${id}/department`, { method: 'PATCH', body: JSON.stringify({ department }) }),
  getDepartments: () => request<Department[]>('/api/departments'),
  updateDepartment: (name: string, input: Pick<Department, 'name' | 'lead'>) => request<Department>(`/api/departments/${encodeURIComponent(name)}`, { method: 'PUT', body: JSON.stringify(input) }),
  getRoles: () => request<Role[]>('/api/roles'),
  createRole: (input: Pick<Role, 'name' | 'description' | 'permissions'>) => request<Role>('/api/roles', { method: 'POST', body: JSON.stringify(input) }),
  getAudits: () => request<AuditRecord[]>('/api/audits'),
}
