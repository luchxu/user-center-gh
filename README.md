# Nexus IAM

一个面向企业团队的身份与访问管理前端项目，聚焦成员生命周期、组织架构、RBAC 权限和安全审计。

## 在线体验

```bash
npm install
npm run dev
```

打开 `http://localhost:5173`。密码输入任意 6 位以上字符即可。

| 演示账号 | 角色 | 可访问模块 |
| --- | --- | --- |
| `admin@nexus.cn` | 超级管理员 | 全部模块 |
| `manager@nexus.cn` | 组织管理员 | 工作台、成员、组织架构 |
| `auditor@nexus.cn` | 安全审计员 | 工作台、审计日志 |

也可以登录后通过右上角用户菜单快速切换角色。

## 主要能力

- 基于角色的菜单过滤、路由守卫和 403 兜底
- 成员查询、状态筛选、邀请与停用，数据持久化到浏览器
- 部门树、角色权限、安全评分和活跃趋势可视化
- 审计日志查询、个人资料与账户安全设置
- MSW 拦截真实 Fetch 请求，模拟延迟、REST 状态码和持久数据
- TanStack Query 负责服务端状态缓存、失效与重新请求
- Zustand 持久化身份状态，刷新页面后恢复会话
- 路由级懒加载、响应式导航和移动端布局
- Vitest 覆盖身份状态和核心权限判断

## 技术栈

React 19、TypeScript、Vite、React Router、Ant Design、TanStack Query、Zustand、MSW、Recharts、Vitest。

## 架构

```mermaid
flowchart LR
    UI[页面与业务组件] --> Query[TanStack Query]
    UI --> Auth[Zustand 身份状态]
    Query --> API[Fetch 请求层]
    API --> MSW[MSW 请求拦截]
    MSW --> Storage[LocalStorage 持久数据]
    Auth --> Guard[菜单过滤与路由守卫]
```

```text
src/
├── components/      通用组件与应用布局
├── data/            初始演示数据
├── mocks/           MSW handlers 与 worker
├── pages/           路由页面
├── services/        统一请求层
├── store/           全局身份状态
├── styles/          设计系统与响应式样式
├── test/            测试环境配置
└── types/           领域类型
```

## 工程命令

```bash
npm run dev       # 开发环境
npm run build     # 类型检查与生产构建
npm run lint      # 静态代码检查
npm test          # 单元测试
npm run test:e2e  # 端到端测试（需先安装 Playwright Chromium）
npm run preview   # 预览生产构建
```

## 权限模型

权限控制分为三层：

1. 登录守卫：未登录用户只能访问登录页。
2. 导航过滤：根据当前用户的权限集合生成可见菜单。
3. 路由守卫：即使手动输入地址，也会再次校验权限并跳转到 403 页面。

前端权限控制用于改善体验，并不能代替后端鉴权。真实生产环境中，服务端仍需对每个资源请求执行授权校验。

## 数据重置

成员操作存储在 `localStorage` 的 `nexus-users` 字段中。清除该字段并刷新页面即可恢复初始数据。
