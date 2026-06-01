# 黑潮科技 - AI HR 解决方案 Demo

一个完整的 AI HR 解决方案前端 Demo，展示从智能招聘到全生命周期 HR 管理的四种解决方案形态。

## 技术栈

- **React 19** + TypeScript
- **Vite 8** 构建工具
- **Tailwind CSS 4** 样式系统
- **GSAP 3.15** 动画引擎 + @gsap/react
- **React Router 7** 路由管理
- **Zustand** 状态管理
- **Lucide React** 图标库

## 快速开始

```bash
npm install
npm run dev
```

访问 http://localhost:5173

## 项目结构

```
src/
├── components/
│   ├── ui/           # 18 个可复用 UI 组件
│   ├── layout/       # AppLayout, Sidebar, Topbar, PageHeader
│   └── landing/      # 首页子组件 (Navbar, Hero, Footer 等)
├── pages/
│   ├── Landing.tsx         # 首页
│   ├── Solutions.tsx       # 解决方案详情
│   ├── Login.tsx           # 登录/角色选择
│   └── app/                # 后台 15 个页面
│       ├── Dashboard.tsx
│       ├── Jobs.tsx
│       ├── Candidates.tsx
│       ├── Assistant.tsx
│       ├── Pipeline.tsx
│       ├── Communication.tsx
│       ├── Interviews.tsx
│       ├── InterviewCopilot.tsx
│       ├── Onboarding.tsx
│       ├── Employees.tsx
│       ├── Probation.tsx
│       ├── Policy.tsx
│       ├── Performance.tsx
│       ├── Offboarding.tsx
│       └── Settings.tsx
├── hooks/            # 8 个 GSAP 动效 Hooks
├── data/             # 8 个 Mock 数据文件
├── types/            # TypeScript 类型定义
└── store/            # Zustand 状态管理
```

## 页面路由

### 对外展示
| 路径 | 页面 |
|------|------|
| `/` | Landing 首页 |
| `/solutions` | 解决方案详情 |
| `/login` | 登录/角色选择 |

### 后台控制台
| 路径 | 页面 |
|------|------|
| `/app/dashboard` | 总览 Dashboard |
| `/app/jobs` | 岗位管理 |
| `/app/candidates` | 简历与候选人 |
| `/app/assistant` | AI 招聘助手 |
| `/app/pipeline` | 招聘流程看板 |
| `/app/communication` | 候选人沟通 |
| `/app/interviews` | 面试管理 |
| `/app/interview-copilot` | 面试 Copilot |
| `/app/onboarding` | Offer 与入职 |
| `/app/employees` | 员工档案 |
| `/app/probation` | 试用期管理 |
| `/app/policy` | 审批与制度问答 |
| `/app/performance` | 考勤与绩效 |
| `/app/offboarding` | 离职与权限 |
| `/app/settings` | 设置 |

## GSAP 动效清单

### 核心 Hooks（`src/hooks/`）
| Hook | 功能 |
|------|------|
| `useGsapPageEnter` | 页面入场 stagger 淡入上浮 |
| `useGsapStagger` | 通用 stagger 动画 |
| `useGsapCountUp` | 数字从 0 计数到目标值 |
| `useGsapModal` | Modal 弹窗 scale + autoAlpha |
| `useGsapDrawer` | Drawer 抽屉滑入滑出 |
| `useGsapScrollReveal` | ScrollTrigger.batch 滚动揭示 |
| `useGsapMagnetic` | 鼠标磁性跟随效果 |
| `usePrefersReducedMotion` | 无障碍动效降级检测 |

### 各页面 GSAP 能力展示

| 页面 | GSAP 能力 |
|------|-----------|
| **Landing** | 字符级 stagger 入场、ScrollTrigger 滚动触发、SVG 流光动画、parallax 鼠标跟随、导航栏玻璃模糊、3D tilt 卡片、gsap.matchMedia 响应式降级 |
| **Solutions** | ScrollTrigger 分段叙事、pin 固定效果、颜色渐变过渡、stagger 模块卡片 |
| **Login** | scale 入场、流光边框 hover、角色选中动效、页面转场 fade out |
| **Dashboard** | count-up 数字动画、漏斗条形图 stagger、时间线节点浮现、magnetic hover |
| **Jobs** | Modal timeline 展开、AI 流式输出模拟、Drawer 滑入、表格行 stagger |
| **Candidates** | 筛选实时过滤、进度条 width 动画、Drawer 画像 stagger、文件上传动画 |
| **Assistant** | Stepper 步骤逐步点亮、RadarChart SVG 描边、countUp 匹配分、风险卡片闪烁 |
| **Pipeline** | 看板列横向 stagger、卡片 hover 抬升、推进飞入动画、成功反馈边框闪烁 |
| **Interview Copilot** | 转写逐条进入、关键词高亮、进度环更新、AI 评估实时更新、Modal 报告 |
| **Communication** | 气泡 stagger、AI 打字机效果、一键插入飞入、呼吸提示 |
| **Onboarding** | 审批链节点点亮、勾选动效、30/60/90 天时间线展开 |
| **Employees** | 生命周期时间线绘制、组织关系节点 stagger |
| **Policy** | Chatbot 流式输出、审批状态徽章动效 |
| **Performance** | OKR 进度条、考勤异常闪烁、AI 评语流式 |
| **Settings** | Tab 切换淡入淡出、toggle 动画、横向滑块 |

### GSAP 规范
- 全部使用 `useGSAP()` hook + scope（来自 @gsap/react）
- ScrollTrigger 在组件卸载时自动 cleanup
- 优先 `transform`（x/y/scale/rotation）+ `autoAlpha`
- 避免 `width`/`height`/`top`/`left` 动画
- 全局 `prefers-reduced-motion` 检测与降级
- `gsap.matchMedia()` 处理响应式动效

## 设计规范

- 深色主题（#0a0a0f 背景）
- 蓝紫青渐变色彩系统
- 玻璃拟态卡片（backdrop-blur）
- 柔和辉光效果
- 响应式布局（1440px / MacBook / 平板）

## License

MIT
