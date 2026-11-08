---
title: Firefly 魔改：修复 Markdown 保存时的开发热重载报错
published: 2026-11-08
description: 定位 Astro 7 与 Vite 8 的开发入口解析差异，用一个只在开发模式运行的兼容插件处理完整重载，保留原有文章与构建流程。
image: ""
tags: [Firefly, Astro, Vite, Markdown, 本地开发]
category: Firefly
draft: false
---

## 保存文章后，为什么终端会报找不到模块

在 Firefly 的本地预览中，保存 Markdown 可能出现下面的日志：

```text
[vite] An error happened during full reload
Failed to load url astro:server-app.js (resolved id: astro:server-app.js). Does the file exist?
```

本仓库复现时，页面仍能返回 200，浏览器有时也能显示更新后的内容，但服务端的一次完整重载已经失败。因此，验收需要同时检查页面实际更新和终端日志。

这次定位的版本是 Firefly 6.15.6、Astro 7.1.3、Vite 8.1.5。问题来自开发模块入口的解析，与使用 VS Code 还是 Obsidian 编辑文章无关。

## 根因：同一个入口出现了两种名字

Astro 注册的开发入口是：

```text
astro:server-app
```

它会被解析到 Astro 内部的 `createAstroServerApp.js`。Vite 在构建开发模块图时，发现实际文件以 `.js` 结尾，于是将对应模块 URL 规范化成：

```text
astro:server-app.js
```

保存文章触发完整重载后，Vite 的 module runner 清空已求值模块，再根据模块图中保存的 URL 导入入口。此时它使用带 `.js` 的名字，而当前 Astro 解析器只匹配不带扩展名的名字，于是报错。

实际模块图也确认了这个差异：

| 请求 | 修复前 | 修复后 |
| --- | --- | --- |
| `astro:server-app` | 解析到 Astro 原入口文件 | 解析到同一入口文件 |
| `astro:server-app.js` | 保持原字符串，无法加载文件 | 委托 Astro 原解析器，得到同一入口文件 |

源码排查入口分别是 Astro 的 `vite-plugin-app` 和 Vite 的开发模块图、module runner。它们是安装依赖中的实现，仅用于定位，不直接修改。

## 添加一个精确的开发兼容插件

新增 `src/plugins/vite-astro-server-hmr.mjs`：

```js
// Vite 会给 Astro 开发入口的模块 URL 补上 .js，完整重载时需交回原解析器。
export function astroServerHmr() {
	return {
		name: "firefly:astro-server-hmr",
		apply: "serve",
		async resolveId(id, importer, options) {
			if (id !== "astro:server-app.js") return;
			return this.resolve("astro:server-app", importer, {
				...options,
				skipSelf: true,
			});
		},
	};
}
```

这个插件只接收一个精确 ID，继续使用 Astro 自己的解析器。`skipSelf: true` 防止委托时再次经过自身；原来的导入来源和解析选项也会继续传递。

在 `astro.config.mjs` 中导入：

```js
import { astroServerHmr } from "./src/plugins/vite-astro-server-hmr.mjs";
```

将现有的 `vite.plugins` 更新为：

```js
vite: {
	plugins: [astroServerHmr(), tailwindcss()],
	// 继续保留项目现有的其他 Vite 配置。
},
```

没有新增依赖，也没有修改锁文件、文章 frontmatter、编辑器设置或线上页面脚本。

## 日常写作怎么用

修改开发配置后先停止旧服务，再启动：

```sh
pnpm dev
```

打开终端显示的本地网址，在 Obsidian 或 VS Code 中修改项目里的 Markdown 并保存。浏览器预览应自动显示新内容。内容集合更新可能触发整页刷新，这是当前框架的正常更新方式。

日常写文章仍使用 `src/content/posts/`，本次修复不改变目录、图片路径、分类或封面字段。

## 怎样确认修复有效

本次在真实浏览器中完成了以下页面检查：

- 修改 Markdown 正文：自动显示新正文。
- 修改标题：文章标题与浏览器标题自动更新。
- 新增普通 Markdown：首页自动出现新卡片，文章可打开。
- 删除普通 Markdown：首页卡片自动消失，首页内容仍正常且没有错误覆盖层。
- 修改 MDX 表达式：文章显示新表达式结果。
- 修改 `.astro` 页面：页面自动显示保存后的内容。
- 检查重载后的主题切换、搜索面板和本地字体：可以正常初始化。开发搜索仍使用项目原有的演示结果，真实搜索索引由生产构建生成。

这些操作后，日志中的 `astro:server-app.js` 完整重载错误消失。验证删除时不能只检查文章标题不见了，还应确认首页正常内容依然存在、没有错误覆盖层，防止将错误页误判为删除成功。

修改完成后，停止开发服务，再依次执行仓库诊断与构建：

```sh
pnpm check
pnpm type-check
pnpm build
```

开发服务与构建顺序运行，可以避免同时改写开发缓存。

### 本次还观察到的 MDX 删除边界

本轮删除临时 MDX 文件时，曾出现内容模块导入表仍引用已删除文件的错误。重新启动开发服务后恢复正常。该现象涉及延迟渲染内容的索引清理，具体日志与这里处理的 `astro:server-app.js` 入口报错不同；普通 Markdown 的新增、删除已单独验证通过。

因此，本补丁不宣称解决了所有 MDX 删除场景。使用 MDX 删除或重命名文件后，如果遇到指向旧文件的 `astroPropagatedAssets` 或 `content-modules.mjs` 报错，可先重启开发服务恢复，再独立排查内容索引。文章源文件仍以项目中的实际文件为准。

## 安全与性能边界

插件不发送网络请求，不访问文章正文或账号数据。它仅对一个开发模块 ID 做精确判断，没有轮询、额外浏览器脚本或字体下载。

`apply: "serve"` 使其不参与 Vite 的生产打包解析。Astro 构建前的内容同步也可能创建临时开发环境，因此不能将这一点理解为整个构建命令绝不会载入插件。实现没有初始化副作用，生产页面不需要此兼容逻辑。

## 升级与回滚

这是针对已确认版本行为的兼容处理。未来升级 Astro 或 Vite 后，应临时移除插件重新进行保存验收；确认上游已经兼容带扩展名的入口后，再正式删除它。

手动回滚只涉及两处：从 `astro.config.mjs` 移除导入与 `astroServerHmr()` 注册，再删除插件文件。也可以通过版本控制撤销本次修复提交。回滚后，当前版本原有的开发重载错误可能再次出现。

字体资源本地化是独立改造，详见[把在线字体固定为项目本地资源](/posts/firefly-local-fonts/)。
