# 快速开始

## 项目简介

匠造集2.0是中国首个非遗数字活态传承全链路平台，以"让千年技艺触手可及"为使命，构建"展示-体验-消费-传承-共创"五位一体的非遗生态。

## 环境要求

- Node.js >= 18
- npm >= 9

## 安装与运行

```bash
# 克隆项目
git clone <repo-url>
cd jiangzaoji-2.0

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 环境变量

项目配置了三个环境的环境变量：

| 文件 | 用途 |
|------|------|
| `.env.development` | 开发环境 |
| `.env.test` | 测试环境 |
| `.env.production` | 生产环境 |

## 文档预览

```bash
npm run docs:dev
```
