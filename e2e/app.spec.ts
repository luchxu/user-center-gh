import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/login')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('logs in and renders a responsive dashboard', async ({ page }, testInfo) => {
  await expect(page.getByRole('heading', { name: '欢迎回来' })).toBeVisible()
  await page.getByRole('button', { name: '安全登录' }).click()
  await expect(page).toHaveURL(/dashboard/)
  await expect(page.getByRole('heading', { name: '工作台' })).toBeVisible()
  await expect(page.getByText('组织安全健康度')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: `test-results/${testInfo.project.name}-dashboard.png`, fullPage: true })
})

test('applies auditor permissions to navigation and routes', async ({ page }) => {
  await page.getByLabel('工作邮箱').fill('auditor@nexus.cn')
  await page.getByRole('button', { name: '安全登录' }).click()
  await expect(page).toHaveURL(/dashboard/)
  await page.goto('/users')
  await expect(page).toHaveURL(/403/)
  await expect(page.getByRole('heading', { name: '当前角色无权访问' })).toBeVisible()
})

test('loads members through the mocked API', async ({ page }) => {
  await page.getByRole('button', { name: '安全登录' }).click()
  await expect(page).toHaveURL(/dashboard/)
  await page.goto('/users')
  await expect(page.getByText('zhixia.lin@nexus.cn')).toBeVisible()
  await page.getByPlaceholder('搜索姓名、邮箱或部门').fill('数据平台部')
  await expect(page.getByText('mo.chen@nexus.cn')).toBeVisible()
  await expect(page.getByText('zhixia.lin@nexus.cn')).not.toBeVisible()
})

test('views, edits and deletes a member', async ({ page }) => {
  await page.getByRole('button', { name: '安全登录' }).click()
  await expect(page).toHaveURL(/dashboard/)
  await page.goto('/users')

  let row = page.getByRole('row').filter({ hasText: 'zhixia.lin@nexus.cn' })
  await expect(row).toBeVisible()
  await row.getByRole('button').click()
  await page.getByText('查看详情', { exact: true }).click()
  const detailDialog = page.getByRole('dialog', { name: '成员详情' })
  await expect(detailDialog.getByText('U-1001')).toBeVisible()
  await detailDialog.getByRole('button', { name: '编辑成员' }).click()

  const editDialog = page.getByRole('dialog', { name: '编辑成员' })
  await editDialog.getByLabel('成员姓名').fill('林知夏（已编辑）')
  await editDialog.getByRole('button', { name: '保存修改' }).click()
  await expect(page.getByText('林知夏（已编辑）')).toBeVisible()

  row = page.getByRole('row').filter({ hasText: '林知夏（已编辑）' })
  await row.getByRole('button').click()
  await page.getByText('删除成员', { exact: true }).click()
  await page.getByRole('button', { name: '确认删除' }).click()
  await expect(row).not.toBeVisible()
})

test('collapses the organization tree and manages a department', async ({ page }) => {
  await page.getByRole('button', { name: '安全登录' }).click()
  await expect(page).toHaveURL(/dashboard/)

  await page.locator('.user-trigger').click()
  await expect(page.getByText('切换角色', { exact: true })).toHaveCount(1)
  await page.keyboard.press('Escape')

  await page.goto('/departments')
  const tree = page.locator('.department-tree')
  await expect(tree.getByText('研发中心', { exact: true })).toBeVisible()
  await page.getByText('收起', { exact: true }).click()
  await expect(tree.getByText('研发中心', { exact: true })).not.toBeVisible()
  await page.getByText('展开', { exact: true }).click()

  await page.getByRole('button', { name: '编辑部门' }).click()
  const editDialog = page.getByRole('dialog', { name: '编辑部门' })
  await editDialog.getByLabel('部门负责人').fill('周屿（代）')
  await editDialog.getByRole('button', { name: '保存修改' }).click()
  await expect(page.getByText(/负责人：周屿（代）/)).toBeVisible()

  await page.getByRole('button', { name: '添加成员' }).click()
  const memberDialog = page.getByRole('dialog', { name: /添加成员到研发中心/ })
  await memberDialog.getByLabel('选择成员').click()
  await page.getByText('林知夏 · 产品设计部', { exact: true }).click()
  await memberDialog.getByRole('button', { name: '确认添加' }).click()
  await expect(page.getByText('zhixia.lin@nexus.cn')).toBeVisible()
})
