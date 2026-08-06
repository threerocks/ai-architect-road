import { defineConfig } from "vitepress";

const repositoryUrl = "https://github.com/threerocks/ai-architect-road";

export default defineConfig({
  lang: "zh-CN",
  title: "AI 架构师之路",
  description: "从会调用工具，到能设计、治理并验收 Agent 系统。",
  base: "/ai-architect-road/",
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ["link", { rel: "icon", href: "/ai-architect-road/favicon.svg", type: "image/svg+xml" }],
    ["meta", { name: "theme-color", content: "#f3eee2" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:title", content: "AI 架构师之路｜连载试读" }],
    [
      "meta",
      {
        property: "og:description",
        content: "用真实代码、事故、数字和制度，讲清 Agent 系统为什么这样设计。"
      }
    ]
  ],
  themeConfig: {
    logo: false,
    nav: [
      { text: "开始阅读", link: "/chapters/07" },
      { text: "全书目录", link: "/contents" },
      { text: "试读说明", link: "/about" },
      { text: "GitHub", link: repositoryUrl }
    ],
    sidebar: [
      {
        text: "模块二 · 解剖",
        collapsed: false,
        items: [
          { text: "07 · Harness 全景", link: "/chapters/07" },
          { text: "08 · Skill 的装载边界", link: "/chapters/08" },
          { text: "09 · Skill 的团队资产化", link: "/chapters/09" }
        ]
      }
    ],
    outline: {
      label: "本讲目录",
      level: [2, 3]
    },
    docFooter: {
      prev: "上一篇",
      next: "下一篇"
    },
    lastUpdated: {
      text: "最近更新",
      formatOptions: {
        dateStyle: "medium"
      }
    },
    search: {
      provider: "local",
      options: {
        translations: {
          button: {
            buttonText: "搜索",
            buttonAriaLabel: "搜索电子书"
          },
          modal: {
            noResultsText: "没有找到相关内容",
            resetButtonTitle: "清除查询",
            footer: {
              selectText: "选择",
              navigateText: "切换",
              closeText: "关闭"
            }
          }
        }
      }
    },
    socialLinks: [{ icon: "github", link: repositoryUrl }],
    editLink: {
      pattern: `${repositoryUrl}/edit/main/docs/:path`,
      text: "在 GitHub 上提出修订"
    },
    footer: {
      message: "连载试读 · 持续更新",
      copyright: "文章内容保留所有权利"
    }
  }
});
