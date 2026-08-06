import { delay, http, HttpResponse } from 'msw'
import { audits, departments as seedDepartments, roles as seedRoles, users as seedUsers } from '../data/mock'
import type { Department, Role, User } from '../types'

function readUsers(): User[] {
  const stored = localStorage.getItem('nexus-users')
  return stored ? JSON.parse(stored) : seedUsers
}

function readDepartments(): Department[] {
  const stored = localStorage.getItem('nexus-departments')
  return stored ? JSON.parse(stored) : seedDepartments
}

function readRoles(): Role[] {
  const stored = localStorage.getItem('nexus-roles')
  return stored ? JSON.parse(stored) : seedRoles
}

export const handlers = [
  http.get('/api/users', async () => {
    await delay(420)
    return HttpResponse.json(readUsers())
  }),
  http.post('/api/users', async ({ request }) => {
    await delay(600)
    const input = await request.json() as Pick<User, 'name' | 'email' | 'department' | 'role'>
    const current = readUsers()
    const user: User = {
      ...input,
      id: `U-${1001 + current.length}`,
      phone: '待补充',
      status: 'pending',
      lastActive: '尚未登录',
      joinedAt: new Date().toISOString().slice(0, 10),
      avatarColor: '#6e9885',
    }
    localStorage.setItem('nexus-users', JSON.stringify([user, ...current]))
    return HttpResponse.json(user, { status: 201 })
  }),
  http.patch('/api/users/:id/status', async ({ params, request }) => {
    await delay(350)
    const { status } = await request.json() as Pick<User, 'status'>
    localStorage.setItem('nexus-users', JSON.stringify(readUsers().map((user) => user.id === params.id ? { ...user, status } : user)))
    return new HttpResponse(null, { status: 204 })
  }),
  http.put('/api/users/:id', async ({ params, request }) => {
    await delay(500)
    const input = await request.json() as Pick<User, 'name' | 'email' | 'phone' | 'department' | 'role'>
    const current = readUsers()
    const target = current.find((user) => user.id === params.id)
    if (!target) return HttpResponse.json({ message: '成员不存在' }, { status: 404 })
    const updated = { ...target, ...input }
    localStorage.setItem('nexus-users', JSON.stringify(current.map((user) => user.id === params.id ? updated : user)))
    return HttpResponse.json(updated)
  }),
  http.delete('/api/users/:id', async ({ params }) => {
    await delay(450)
    const current = readUsers()
    if (!current.some((user) => user.id === params.id)) return HttpResponse.json({ message: '成员不存在' }, { status: 404 })
    localStorage.setItem('nexus-users', JSON.stringify(current.filter((user) => user.id !== params.id)))
    return new HttpResponse(null, { status: 204 })
  }),
  http.patch('/api/users/:id/department', async ({ params, request }) => {
    await delay(420)
    const { department } = await request.json() as Pick<User, 'department'>
    const current = readUsers()
    const target = current.find((user) => user.id === params.id)
    if (!target) return HttpResponse.json({ message: '成员不存在' }, { status: 404 })
    const updated = { ...target, department }
    localStorage.setItem('nexus-users', JSON.stringify(current.map((user) => user.id === params.id ? updated : user)))
    return HttpResponse.json(updated)
  }),
  http.get('/api/departments', async () => {
    await delay(360)
    return HttpResponse.json(readDepartments())
  }),
  http.put('/api/departments/:name', async ({ params, request }) => {
    await delay(500)
    const input = await request.json() as Pick<Department, 'name' | 'lead'>
    const current = readDepartments()
    const oldName = String(params.name)
    const target = current.find((department) => department.name === oldName)
    if (!target) return HttpResponse.json({ message: '部门不存在' }, { status: 404 })
    if (input.name !== oldName && current.some((department) => department.name === input.name)) return HttpResponse.json({ message: '部门名称已存在' }, { status: 409 })
    const updated = { ...target, ...input }
    localStorage.setItem('nexus-departments', JSON.stringify(current.map((department) => department.name === oldName ? updated : department)))
    if (input.name !== oldName) localStorage.setItem('nexus-users', JSON.stringify(readUsers().map((user) => user.department === oldName ? { ...user, department: input.name } : user)))
    return HttpResponse.json(updated)
  }),
  http.get('/api/roles', async () => {
    await delay(360)
    return HttpResponse.json(readRoles())
  }),
  http.post('/api/roles', async ({ request }) => {
    await delay(520)
    const input = await request.json() as Pick<Role, 'name' | 'description' | 'permissions'>
    const current = readRoles()
    if (current.some((role) => role.name === input.name)) return HttpResponse.json({ message: '角色名称已存在' }, { status: 409 })
    const colors = ['#4f846a', '#668d7a', '#758f84', '#839b90']
    const role: Role = {
      ...input,
      id: `R-${String(current.length + 1).padStart(2, '0')}`,
      memberCount: 0,
      color: colors[current.length % colors.length],
    }
    localStorage.setItem('nexus-roles', JSON.stringify([...current, role]))
    return HttpResponse.json(role, { status: 201 })
  }),
  http.get('/api/audits', async () => {
    await delay(380)
    return HttpResponse.json(audits)
  }),
]
