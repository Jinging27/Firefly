---
title: Obsidian 插件配置：我在用的 7 个社区插件
published: 2026-12-11
updated: 2026-12-11
description: 目前装着的 7 个 Obsidian 社区插件，逐个说清它解决什么问题、关键配置是什么、代价在哪儿。以及怎么使用其中某些插件写文章上传到博客。
image: ""
tags:
  - Obsidian
  - 工具链
  - 效率
category: Obsidian
slug: obsidian-plugins
draft: false
author: 无效
---

刚装好的 Obsidian 只有一个空插件列表，本质是个能写 Markdown 的文件夹。所有"把笔记变成能发布的文章"的能力，都得自己装。

这篇只讲插件。现在一共 7 个，日常写作里真正干活的 4 个，剩下 3 个是配件。每个都按同一个顺序说：解决什么问题、关键配置是什么、代价在哪儿。

先摆七个：

| 插件 | 版本 | 干什么用的 | 状态 |
| --- | --- | --- | --- |
| Astro Composer | 0.14.0 | 把笔记接进 Astro 博客 | 主力 |
| Git | 2.44.0 | 侧栏提交与推送 | 主力 |
| Quiet Outline | 0.5.22 | 替代自带大纲 | 主力 |
| I18N | 2.0.27 | 社区插件界面汉化 | 后台 |
| File Explorer Note Count | 1.2.4 | 文件夹后显示笔记数 | 提示 |
| BRAT | 2.2.0 | 从 GitHub 装非市场插件 | 通道 |
| Legacy vault switcher | 1.0.0 | 恢复旧版仓库切换器 | 闲置 |

## 四个主力

### Astro Composer：把笔记变成文章

Firefly 是 Astro 博客的源码，`src/content/posts/` 下分了 `blog/`（目前 3 篇）、`mima/`（密码文章，还没启用）和一批根级示例文章。Astro 的内容集合带 zod schema：`title` 和 `published` 必填，其余有默认值，但类型写错或者 YAML 结构坏了，构建会直接报错。

靠人肉维护 `title`、`published`、`updated`、`description`、`image`、`tags`、`category`、`draft`、`author` 这九个字段，迟早翻车，所以干脆让插件在创建时就填好。它用 content type 区分文章归宿：「示例文章1」指向 `src/content/posts/blog`，自动带标准 frontmatter 且 `draft: false`；「密码文章」指向 `src/content/posts/mima`，额外生成 `password` 和 `passwordHint`——这个目录我还没建，等真要加密文章时才用得上。

真正改变手感的是这几个开关：

- `fileNameFormat: kebab-case` 配合 `renameOnTitleClick`：点标题改名，文件名同步转成短横线命名。代价是想只改标题不动 URL 时，手得慢一点。
- `draftDetectionMode: property` 加 `draftLogic: true-is-draft`：草稿只认 frontmatter 里的 `draft: true`。`syncDraftDate` 会在切状态时顺手同步日期。
- `enableCopyHeadingLink` 配合 `copyHeadingLinkFormat: astro` 和 `addTrailingSlashToLinks`：复制任意标题直接拿到 `/posts/<slug>/#锚点`，写站内交叉引用不用手拼。这里的 slug 不在 frontmatter 里，由文件名推导。
- `enableOpenTerminalCommand`：把 `terminalProjectRootPath` 指到仓库根目录，侧栏点一下就在项目根目录拉起终端。
- `helpButtonReplacement`：把左侧最底下那个"帮助"问号换成"新建文章"（图标 `album`）。问号我一年点不到一次，换成入口顺手得多。

代价是整套配置和 Firefly 的目录结构强绑定，换个静态博客框架就得推倒重配。

### Git：一个被误解的插件

它的 `data.json` 根本不存在，全部跑在默认值上。

而默认值里最关键的一条是 `autoSaveInterval: 0`，也就是自动提交默认是关的。换句话说，装了 Git 插件不等于有了自动备份，它只是把 commit 和 push 按钮搬到了右侧栏。我见过不少人装完就以为万事大吉，其实自动提交一直是关着的。

我没改这个默认值，是因为不想每隔几分钟就往博客仓库里塞一条半成品的 `vault backup: {{date}}`，把 git log 搞脏。其余默认项——`syncMethod: "merge"`、`pullBeforePush: true`、`showStatusBar: true`——刚好够用，先拉后推能挡掉大部分冲突。代价是必须自己记着手动提交，忘了推就只能留在本地。

### Quiet Outline：让长文有结构

自带的大纲太素，文章一长就不好定位。Quiet Outline 我调得比较细：

- `search_support` 加 `hide_unsearched` 和 `level_switch`：标题多的时候直接搜关键词，或者一键切展开层级（默认 `expand_level: "2"`，只展开到二级标题）。
- `markdown`：标题里写了行内代码或加粗，大纲里也能正常渲染，而不是显示原始符号。
- `persist_md_states` 加 `persist_md_expanded_keys`：切走再切回来还记得折叠状态。配合 `locate_by_cursor` 和 `auto_scroll_into_view`，光标写到哪，大纲就滚到哪。
- `show_popover_key: "ctrlKey"`：按住 Ctrl 点标题直接弹预览，不用跳过去看一眼再滚回来。
- `rainbow_line` 加 `patch_color`：五级标题用五种颜色的竖线分层（`#FD8B1F`、`#FFDF00`、`#07EB23`、`#2D8FF0`、`#BC01E2`），主色亮色 `#18a058`、暗色 `#63e2b7`。

彩虹线这一项我一开始以为是花架子，四五级标题层层缩进的时候才发现，靠颜色分层比数缩进快得多。代价是配置项比自带大纲多不少，第一次用要花点时间摸清每个开关干什么。

### I18N：中文界面

给社区插件打中文补丁。`language: zh-cn`、`checkUpdates: true`、`automaticUpdate: true`，装完基本不用管，插件更新后译文也会跟着拉。它还有个 LLM 翻译通道，能填 OpenAI 兼容接口去补翻译库缺的条目，但我从没用过——缺一两句英文，直接看原文比配 API 快。

代价是译文由社区维护，冷门插件可能长期只有半套中文，跟着插件更新时还会短暂退回英文。

## 三个配件

**File Explorer Note Count** 只干一件事：在目录名后面标出笔记数。`showAllNumbers: true`、`filterList: ["md"]`、`addRootFolder: false`，只数 `.md`。看着 `blog` 的数字慢慢往上涨，算是很轻的进度反馈，顺便提醒我该去清理积压的草稿。代价是目录树右侧多一列数字，目录名长的时候有点挤。

**BRAT** 用来装官方市场里没有的插件。目前挂着 `eondrcode/obsidian-i18n` 和 `Quorafind/Obsidian-Legacy-Vault-Switcher` 两个仓库，都锁了固定版本，同时开着 `updateAtStartup: true`。代价是把插件供应链拉长了一截，但为了 I18N 只能留着。

**Legacy vault switcher** 属于装了但基本是死的。`restoreVaultSwitcher` 是 `false`，旧版切换界面并没真的恢复，只剩 `restoreVaultActionsSettings: true` 在设置页占了个入口。当时大概是试了一下没生效，后来就忘在列表里吃灰了。

## 我不会装的

**自动生成双链的插件。** 它们扫正文关键词自动补 `[[链接]]`，结果目录里多出一堆从没打算引用的笔记，图谱也从"我的知识结构"变成词频统计图。双链的价值在于主动选择连什么，自动化之后这个价值就没了。

**要求外发正文的 AI 插件。** 仓库里有一篇 `encrypted-demo.md`，frontmatter 里直接写着明文 `password`。任何需要把正文或整个仓库发给第三方模型的插件，装之前先想清楚它会把什么带出去。

## 一次完整的写作

把这几个插件串起来，发一篇博客的动作很固定。

点左侧最底下的 `album` 图标，选「示例文章1」，输入标题。文件落进 `src/content/posts/blog`，文件名按 kebab-case 生成，九个字段按 schema 填好初始值。

写的时候盯右侧的 Quiet Outline，按住 Ctrl 扫一眼前面的段落；需要站内跳转就复制标题链接，拿到 `/posts/<slug>/#锚点` 直接贴进正文。

预览点侧栏的终端按钮，在项目根目录起终端跑构建。确认没报错、`draft` 还是 `false` 之后，切到 Git 面板手填提交信息，提交并推送——`pullBeforePush` 会先 merge 一遍远端，推完就等站点自动上线。

四个主力各管一段：创建、结构、预览、提交。这条链上没有一步是自动触发的，但每一步都省掉了切出 Obsidian 的动作。
