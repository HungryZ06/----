# 个人记账本

一个简洁优雅的全栈个人记账 Web 应用，采用 Mobile-first 设计理念。前端使用 Vue 3 + Vite，后端使用 Node.js + Express，数据通过 SQLite 存储。

## 功能特性

- **概览仪表盘** - 一目了然查看总资产、总收入、总支出及最近记账记录
- **快速记账** - 支持收入/支出两种类型，自定义分类、日期与备注
- **账单明细** - 完整的记账记录列表，支持按类型和日期范围筛选
- **统计分析** - 可视化图表展示支出分类占比与月度收支趋势
- **后端存储** - 数据通过 SQLite 持久化存储，前后端分离架构
- **响应式设计** - 专为移动端优化的 UI 体验，同时兼容桌面端

## 技术栈

| 技术 | 版本 | 说明 |
| --- | --- | --- |
| Vue 3 | ^3.5.32 | 渐进式 JavaScript 框架 |
| Vite | ^8.0.9 | 下一代前端构建工具 |
| Pinia | ^3.0.4 | Vue 3 官方推荐状态管理库 |
| Vue Router | ^4.6.4 | Vue.js 官方路由管理器 |
| Element Plus | ^2.13.7 | 基于 Vue 3 的组件库 |
| ECharts | ^6.0.0 | 开源可视化图表库 |
| Node.js | 18+ | 后端运行时 |
| Express | ^4.18.2 | 后端 API 服务器 |
| SQLite3 | ^5.1.7 | 本地数据库存储 |

## 项目结构

```text
记账项目-cc版/
├── index.html              # HTML 入口文件
├── package.json            # 项目依赖配置
├── vite.config.js          # Vite 构建配置
├── README.md               # 项目说明文档
├── data.db                 # SQLite 数据库文件（运行时生成）
├── server/
│   ├── server.js           # Express 后端服务器
│   ├── db.js               # SQLite 数据库访问层
│   └── routes/
│       ├── categories.js   # 分类 API 路由
│       └── records.js      # 账单 API 路由
└── src/
    ├── main.js             # 应用初始化入口
    ├── App.vue             # 根组件（底部导航布局）
    ├── style.css           # 全局样式
    ├── assets/             # 静态资源目录
    ├── components/         # 公共组件目录
    ├── store/
    │   └── ledger.js       # Pinia 状态管理
    ├── router/
    │   └── index.js       # 路由配置
    └── views/
        ├── Overview.vue    # 概览页
        ├── Add.vue         # 记账页
        ├── Records.vue     # 账单页
        └── Stats.vue       # 统计页
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0 或 pnpm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

启动后访问 [http://localhost:5173](http://localhost:5173) 即可体验应用。

### 构建生产版本

```bash
npm run build
```

构建产物会输出到 `dist/` 目录。

### 启动后端服务器

```bash
npm start
```

或者直接运行：

```bash
node server/server.js
```

访问地址：

```
http://localhost:3000
```

## 数据存储

本项目使用 **SQLite** 作为后端数据库。

- 数据文件：`data.db`
- 存放位置：项目根目录
- 数据内容：`categories` 表、`records` 表
- 数据访问层：`server/db.js`

## 后端 API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/categories` | 获取分类列表 |
| GET | `/api/records` | 获取所有记账记录 |
| POST | `/api/records` | 新增一条记账记录 |
| PUT | `/api/records/:id` | 更新一条记录 |
| DELETE | `/api/records/:id` | 删除一条记录 |

## 页面说明

### 概览页 (`/`)

首页仪表盘展示：

- **总资产卡片** - 当前净资产余额
- **本月收入/支出** - 按当前月份统计
- **最近记录** - 展示最近 5 条记账记录

### 记账页 (`/add`)

新增记账表单：

- 收支类型
- 金额输入
- 分类选择
- 日期选择
- 备注信息

### 账单页 (`/records`)

记录管理：

- 类型筛选
- 日期范围筛选
- 删除操作
- 总记录数显示

### 统计页 (`/stats`)

图表分析：

- 支出分类占比饼图
- 月度收支趋势柱状图

## 浏览器支持

| 浏览器 | 支持版本 |
| --- | --- |
| Chrome | 最新 2 个版本 |
| Firefox | 最新 2 个版本 |
| Safari | 最新 2 个版本 |
| Edge | 最新 2 个版本 |

## 许可证

MIT License

## 作者

HungryZ06

---

**提示**: 本应用为全栈演示项目，数据通过后端 SQLite 持久化存储。`data.db` 文件保存在项目根目录，删除该文件会导致记录丢失。