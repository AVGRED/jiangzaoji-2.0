# 项目结构

```
jiangzaoji-2.0/
├── docs/                    # VitePress 文档
├── public/                  # 静态资源
│   └── mockServiceWorker.js # MSW Service Worker
├── src/
│   ├── components/          # 组件
│   │   ├── home/            # 首页组件 (HeritageMap)
│   │   ├── layout/          # 布局组件 (AppHeader, AppFooter)
│   │   ├── museum/          # 博物馆组件 (Museum3DViewer)
│   │   ├── product/         # 商品组件 (Product3DViewer, ARViewer)
│   │   └── profile/         # 个人中心组件 (CertificateCard)
│   ├── composables/         # 可组合函数
│   │   ├── useAR.ts         # AR试摆
│   │   ├── useLazyImage.ts  # 图片懒加载
│   │   ├── useQuiz.ts       # 问答系统
│   │   ├── useRecommend.ts  # 智能推荐
│   │   ├── useReveal.ts     # 滚动动画
│   │   └── useThreeProduct.ts # 3D渲染
│   ├── mock/                # 模拟数据与API处理器
│   ├── router/              # 路由配置
│   ├── stores/              # Pinia 状态管理
│   ├── styles/              # 全局样式
│   ├── types/               # TypeScript 类型定义
│   ├── utils/               # 工具函数
│   └── views/               # 页面视图 (12个页面)
├── .env.development         # 开发环境变量
├── .env.test                # 测试环境变量
├── .env.production          # 生产环境变量
├── eslint.config.js         # ESLint 配置
├── uno.config.ts            # UnoCSS 配置
├── vite.config.ts           # Vite 配置
└── package.json
```
