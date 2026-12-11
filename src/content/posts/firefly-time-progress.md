---
title: Firefly 魔改：用北京时间显示时间进度与节假日倒计时
published: 2026-09-06
updated: 2026-12-11
description: 将北京时间的年度、本月进度和节日倒计时整合到 Firefly 右侧日历，保留轻量、安全和无外部请求的实现。
image: ""
tags: [Firefly, Astro, Svelte, 时间进度]
category: Firefly
slug: firefly-time-progress
---

时间进度适合与日历放在一起：用户看日期时，也能同时看到本月和年度进度，以及最近节日和春节倒计时。本文将原本左栏独立卡片改为右侧日历内的紧凑信息区，日期计算固定使用北京时间，并让所有倒计时在数据缺失时安全降级。

这次调整是对原有 Firefly 时间进度魔改的完善，不改变日历切月和文章列表。为了避免右侧信息重复，年度文章热力图现在默认关闭；实现仍保留，之后可在日历专属配置中显式开启。

## 实施步骤

先备份项目或新建分支。依赖未安装时，在项目根目录执行 `pnpm install`。本功能不需要节日 API，也不需要在浏览器保存密钥。

1. 打开 `src/config/sidebarConfig.ts`，确认右侧 `calendar` 的 `specificConfig.calendar.showHeatmap` 为 `false`；
2. 保留 `src/components/widget/Calendar.astro`、`src/components/widget/TimeProgress.astro` 和 `src/utils/time-progress.ts` 的整体结构，不要只复制某一段 HTML；
3. 日常无需填写年度表。只有需要订正或补充某一年的日期时，才在 `src/config/timeProgressConfig.ts` 中添加来源和覆盖年份；
4. 运行时间进度专项测试，再运行 `pnpm check`、`pnpm type-check` 和 `pnpm build`；
5. 用 `pnpm dev` 打开首页，在 1280px 和 1279px 两个宽度分别检查下面的结果。

这里倒数的是节日本日的北京时间零点。例如放假从周六开始，清明在周一，倒计时仍指向周一。春节单列，指农历正月初一。

## 代码入口

`src/utils/time-progress.ts` 提供可注入 `Date` 的纯函数：`getBeijingYearProgress`、`getBeijingMonthProgress`、`getBeijingWeekProgress`、`getNextHolidayCountdown` 和 `getNextSpringFestivalCountdown`。它们通过 UTC 时间戳加八小时计算北京时间，因此服务器和访客时区不同也不会改变结果。

三个进度函数返回的 `currentDay` 含义与周期一致：年度和月度表示对应周期内的日期编号，周进度表示周内第几天（周一为 1、周日为 7）。当前页面只展示百分比，但这个约定能避免后续调用者把周进度误当成当月日期。

### 为什么跨年不需要再补表

`src/utils/holiday-calendar.ts` 根据访问时的北京时间生成本年和下一年的节日。元旦（1 月 1 日）、劳动节（5 月 1 日）和国庆（10 月 1 日）来自[《全国年节及纪念日放假办法》第二条](https://www.gov.cn/zhengce/zhengceku/202411/content_6986381.htm)。即使把两张手工日期表都清空，年底仍然能找到下一年元旦。

春节、清明、端午、中秋优先取自[香港天文台公历与农历对照表](https://www.hko.gov.hk/tc/gts/time/conversion.htm)。站点随代码附带 2026 至 2100 年的四个节日本日，位于 `src/constants/holiday-calendar.json`；运行页面和日常构建均无需联网查询节日。比如 2028 年中秋是 **10 月 3 日**，所以 9 月底先倒数国庆，国庆之后再倒数中秋。只有天文台修订或扩展资料时，维护者才需要运行 `node scripts/update-holiday-calendar.mjs`，审查数据差异后发布。

超出已收录的历表时，浏览器用系统农历换算正月初一、非闰五月初五和非闰八月十五；清明采用[美国海军天文台的太阳视黄经算法](https://aa.usno.navy.mil/faq/sun_approx)，仅在其适用年份、且不会因接近北京午夜而混淆日期时使用。若可用资料不全，标题改为“距已知节日”，仍有固定节日可倒数。春节在没有历表、人工订正且浏览器也不支持农历时，会明确提示“农历日期待核对”。

### 如何订正个别日期

有新公告时可在 `timeProgressConfig.holidays` 加一条同年同名记录，写明 `date`、`source`、`sourceUrl`、`coverageYears` 和 `verified: true`。普通节日订正仅接受 `www.gov.cn` 的 HTTPS 地址，无自定义端口或凭据；无效记录会被跳过。春节订正放在 `springFestivals`，并标记 `kind: "springFestival"`。已核验的订正优先；过了订正日期后，原日期不会再出现一次。国家若调整节日本身的制度，再更新相应规则。

## 侧栏与刷新

Astro 外壳先输出 SSR 进度，Svelte 客户端使用 `client:visible` 在宽屏日历进入视口时才启动。时间进度不再占用左栏独立卡片，而是放在右侧日历下方；左栏顺序为音乐、每日一言、分类。日历默认只显示日期、时间进度和当月文章列表，年度文章热力图不会额外占用空间。文章页和移动端不会启动刷新。存在有效节日倒计时时，客户端用唯一每秒定时器更新；没有倒计时时，仅对齐下一分钟边界刷新，避免无意义的秒级唤醒。它通过仓库实际的 `window.swup.hooks.on("visit:start")` 在切页前停止定时器，并在卸载时注销 hook；组件隐藏、离开视口、标签页隐藏和断点变化也会停止刷新。支持 `IntersectionObserver` 时由观察器给出交叉状态；旧浏览器没有该 API 时，`setupTimeProgressLifecycle` 通过 `getBoundingClientRect()` 加 `scroll/resize` 事件检查视口，滚出视口后立即清除定时器，无法取得可信几何状态时默认不刷新。该回退路径还会在 `astro:page-load` 和组件 `class/style` 属性变化时重新计算几何位置，避免页面切换或布局变化后沿用过期的视口状态。

## 日历热力图的显示策略

右侧日历仍保留年度文章热力图代码，但当前推荐配置是关闭它：

```ts
// src/config/sidebarConfig.ts
calendar: {
	showHeatmap: false,
},
```

这样 GitHub 贡献热力图与日历文章列表不会和另一张年度文章热力图重复。需要查看年度文章发布概览时，可将 `showHeatmap` 改为 `true`；这只恢复日历内部的可选区块，不会改变时间进度的计算或刷新策略。

## 验证、安全与回滚

运行 `pnpm exec tsx --test src/utils/time-progress.test.ts` 可用站点实际配置复现跨年场景。固定为北京时间 2026 年 12 月 11 日 16:27:09 时，元旦一行应显示 **20 天 07 时 32 分 51 秒**，春节一行应显示 **56 天 07 时 32 分 51 秒**。用北京时间午夜前后一秒检查切换，可以发现日期被误按服务器时区解析的问题。

`pnpm run test:holidays` 会检查空表、过期表、临近午夜、订正优先级和资料不足时的回退，还会在没有系统农历的条件下逐日检查一个完整的 400 年公历周期。标准生产构建与仓库的构建工作流都会先运行这组检查。年历按年缓存，每秒只挑选下一项并计算剩余时长。需要恢复旧实现时，回退包含年度规则、测试与构建检查的整次修改，再重新构建并发布。

### 改完后应该看到什么

- 在 **1280px 或更宽**的首页右侧日历中，日期导航下方应同时出现本月进度、年度进度、距离最近节日和距离春节的信息；年度文章热力图默认不出现。
- 切换日历月份时，文章列表仍能切换，时间进度不会重复生成第二个独立卡片。
- 在 **1279px、移动端和文章页**，不应看到这块桌面时间信息，也不应有倒计时定时器持续刷新。
- 系统时区改成海外时，页面仍按北京时间计算；清空手工配置后仍应有倒计时。静态 HTML 是构建时的快照，启用 JavaScript 并滚动到日历后会按访问时的时钟刷新。

只想恢复年度文章热力图时，把 `showHeatmap` 改回 `true`；若要撤销整套时间进度，再按计划删除日历信息区和对应配置，不能只删除页面文字留下孤立定时器。

回滚本次日历整合时，删除 `Calendar.astro` 中的时间信息区和春节配置，恢复 `sidebarConfig.ts` 中的左栏 `timeProgress` 注册即可；如果只想恢复年度文章热力图，将同一文件中的 `showHeatmap` 改回 `true` 即可。如需完全移除时间进度功能，再按原计划删除时间组件、工具、生命周期协调器、配置、测试和本文，不影响每日一言或音乐组件。
