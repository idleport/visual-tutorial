import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {courseGroups, catalogCourses} from './src/data/course';

// 项目站点部署在子路径下；抽成常量，导航项的 active 判定要用同一个值。
const SITE_BASE_URL = '/visual-tutorial/';

// 这是一个本地教学站点，不依赖远程服务。
const config: Config = {
  title: '可视化教程',
  tagline: '把抽象概念变成能动手的实验：从偏导数到梯度下降',
  favicon: 'img/favicon.svg',

  future: {
    v4: true,
  },

  url: 'https://idleport.github.io',
  baseUrl: SITE_BASE_URL,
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
    navbar: {
      title: '可视化教程',
      logo: {
        alt: '可视化教程',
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
              // 高等数学的导览挂在 /docs 根上，Docusaurus 默认按前缀判定 active，
              // 会让它在任何讲义页都跟着高亮（2026-12-12 用户发现的「亮两个」）。
              // 这里只把「恰好停在 /docs 根」算作激活。
              ...(course.href === '/docs/' ? {activeBaseRegex: '/docs/?$'} : {}),
            })),
        })),
        {to: '/labs', label: '实验台', position: 'left'},
        {
          to: '/',
          label: '教程首页',
          position: 'right',
          className: 'navbar-start-button',
          // 同上的前缀匹配问题：'/' 会让这个按钮在每个页面都带 navbar__link--active
          // 与 aria-current="page"。只在真正停在站点根时算激活。
          activeBaseRegex: `^${SITE_BASE_URL}$`,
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
            {label: '实验台', to: '/labs'},
            {label: 'Logisim 动手项目', to: '/logisim'},
            {label: '纸笔速查表', to: '/docs/pitfalls'},
            {label: 'GeoGebra 官网', href: 'https://www.geogebra.org/'},
            {label: 'KaTeX 官网', href: 'https://katex.org/'},
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} 可视化教程 &nbsp;|&nbsp; 用实验的方式理解原理`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
