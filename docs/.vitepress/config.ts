import { defineConfig } from 'vitepress'

export default defineConfig({
  title: '匠造集 2.0',
  description: '非遗数字活态传承生态平台 - 项目文档',
  lang: 'zh-CN',
  themeConfig: {
    logo: '/favicon.svg',
    nav: [
      { text: '首页', link: '/' },
      { text: '开发指南', link: '/guide/' },
      { text: '技术架构', link: '/architecture/' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '开发指南',
          items: [
            { text: '快速开始', link: '/guide/' },
            { text: '项目结构', link: '/guide/structure' },
            { text: '技术栈', link: '/guide/tech-stack' },
            { text: '开发规范', link: '/guide/conventions' },
            { text: '部署指南', link: '/guide/deployment' },
          ],
        },
      ],
      '/architecture/': [
        {
          text: '技术架构',
          items: [
            { text: '架构概览', link: '/architecture/' },
            { text: '路由设计', link: '/architecture/routing' },
            { text: '状态管理', link: '/architecture/state' },
            { text: '设计系统', link: '/architecture/design-system' },
          ],
        },
      ],
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com' },
    ],
    footer: {
      message: '国家级大学生创新创业大赛项目',
      copyright: '© 2026 匠造集团队',
    },
  },
})
