import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// 这是一个本地教学站点，不依赖远程服务。
const config: Config = {
  title: '可视化教程 · 数学与机器学习',
  tagline: '把抽象概念变成能动手的实验：从偏导数到梯度下降',
  favicon: 'img/favicon.svg',

  future: {
    v4: true,
  },

  url: 'https://idleport.github.io',
  baseUrl: '/visual-tutorial/',
  organizationName: 'idleport',
  projectName: 'visual-tutorial',
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          remarkPlugins: [remarkMath],
          rehypePlugins: [
            [
              rehypeKatex,
              {
                strict: false,
                throwOnError: false,
              },
            ],
          ],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    announcementBar: {
      id: 'interactive-announcement',
      content: '数学与计算机两大类、十三门课程：已上线的可立刻动手，规划中的先看大纲 👉',
      backgroundColor: '#eef2ff',
      textColor: '#3f3f9e',
      isCloseable: true,
    },
    navbar: {
      title: '可视化课堂',
      logo: {
        alt: '数学与机器学习可视化课堂',
        src: 'img/logo.svg',
        srcDark: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'math',
          position: 'left',
          label: '高等数学',
        },
        {
          type: 'docSidebar',
          sidebarId: 'ml',
          position: 'left',
          label: '机器学习',
        },
        {
          type: 'docSidebar',
          sidebarId: 'pydata',
          position: 'left',
          label: 'Python 工具',
        },
        {
          type: 'docSidebar',
          sidebarId: 'csarch',
          position: 'left',
          label: '组成原理',
        },
        {
          type: 'docSidebar',
          sidebarId: 'courses',
          position: 'left',
          label: '更多课程',
        },
        {to: '/docs/slice', label: '实验台', position: 'left'},
        {
          to: '/',
          label: '课程首页',
          position: 'right',
          className: 'navbar-start-button',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: '高等数学',
          items: [
            {label: '课程导览', to: '/docs/'},
            {label: '切片思想', to: '/docs/slice'},
            {label: '偏导数定义', to: '/docs/definition'},
            {label: '全微分导览', to: '/docs/total-intro'},
          ],
        },
        {
          title: '机器学习',
          items: [
            {label: '导览 · 学什么', to: '/docs/ml/intro'},
            {label: '监督学习', to: '/docs/ml/supervised'},
            {label: '损失函数', to: '/docs/ml/loss'},
            {label: '梯度下降', to: '/docs/ml/gradient-descent'},
          ],
        },
        {
          title: 'Python 工具',
          items: [
            {label: 'NumPy 速查', to: '/docs/pydata/numpy-cheatsheet'},
            {label: 'Pandas 速查', to: '/docs/pydata/pandas-cheatsheet'},
            {label: 'Matplotlib 速查', to: '/docs/pydata/matplotlib-cheatsheet'},
          ],
        },
        {
          title: '组成原理',
          items: [
            {label: '课程导览', to: '/docs/csarch/intro'},
            {label: '数据表示', to: '/docs/csarch/data-representation'},
            {label: '存储层次', to: '/docs/csarch/memory-hierarchy'},
            {label: '指令执行', to: '/docs/csarch/instruction-execution'},
          ],
        },
        {
          title: '关于',
          items: [
            {label: '纸笔速查表', to: '/docs/pitfalls'},
            {label: 'GeoGebra 官网', href: 'https://www.geogebra.org/'},
            {label: 'KaTeX 官网', href: 'https://katex.org/'},
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} 可视化教程 · 数学与机器学习 &nbsp;|&nbsp; 用实验的方式理解原理`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
