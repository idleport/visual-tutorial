import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {courseGroups, catalogCourses} from './src/data/course';

// 这是一个本地教学站点，不依赖远程服务。
const config: Config = {
  title: '可视化教程 · 数学与计算机',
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
      content: '数学与计算机两大类、十三套教程：已上线的可立刻动手，规划中的先看大纲 👉',
      backgroundColor: '#eef2ff',
      textColor: '#3f3f9e',
      isCloseable: true,
    },
    navbar: {
      title: '可视化教程',
      logo: {
        alt: '可视化教程 · 数学与计算机',
        src: 'img/logo.svg',
        srcDark: 'img/logo.svg',
      },
      items: [
        // 按用途场景分组的下拉：每组的教程都在里面，和首页、侧边栏口径一致
        ...courseGroups.map((group) => ({
          type: 'dropdown' as const,
          label: group.title,
          position: 'left' as const,
          items: catalogCourses
            .filter((course) => course.group === group.key)
            .map((course) => ({
              label: course.title,
              to: course.href,
            })),
        })),
        {to: '/docs/slice', label: '实验台', position: 'left'},
        {
          to: '/',
          label: '教程首页',
          position: 'right',
          className: 'navbar-start-button',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        // 页脚按用途分组生成，与导航、首页、侧边栏同源
        ...courseGroups.map((group) => ({
          title: group.title,
          items: catalogCourses
            .filter((course) => course.group === group.key)
            .map((course) => ({
              label: course.title,
              to: course.href,
            })),
        })),
        {
          title: '关于',
          items: [
            {label: '实验台', to: '/docs/slice'},
            {label: '纸笔速查表', to: '/docs/pitfalls'},
            {label: 'GeoGebra 官网', href: 'https://www.geogebra.org/'},
            {label: 'KaTeX 官网', href: 'https://katex.org/'},
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} 可视化教程 · 数学与计算机 &nbsp;|&nbsp; 用实验的方式理解原理`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
