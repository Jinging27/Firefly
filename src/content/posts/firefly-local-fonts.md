---
title: Firefly 魔改：把在线字体固定为项目本地资源
published: 2026-11-08
description: 在 Astro 7 的 Firefly 中保留原有字体外观，将 Fontsource 字体保存进项目，解决迁移电脑、缓存失效或字体 CDN 不可达时的启动问题。
image: ""
tags: [Firefly, Astro, 字体, 本地开发]
category: Firefly
draft: false
---

## 为什么迁移电脑后，开发服务器会卡在字体下载

Firefly 是基于 Astro 的博客主题。Astro 负责开发服务器、内容处理和静态构建，Firefly 在它之上提供页面、组件和配置。文章编辑器负责修改 Markdown 文件；字体下载由项目的 Astro Font API 配置触发。

本仓库使用 Firefly 6.15.6、Astro 7.1.3。原来的三个字体定义使用 `provider: "fontsource"`，Astro 需要先取得字体清单，再下载实际文件。浏览器能打开字体 CDN，并不一定意味着终端中的 Node.js 也能通过同样的网络路径访问它。

曾经能启动，可能是因为当时的网络可用，也可能是已有缓存。仅凭过去一次成功的启动，无法判断当时是哪一种情况。

在这个版本中，开发使用 `.astro/fonts`，构建使用 `node_modules/.astro/fonts`。这些目录不随 Git 提交，换电脑后不会自动恢复。Fontsource 字体清单缓存还设有一周有效期；字体二进制并非每次启动都重新下载，但下载地址变化可能导致缓存不命中。例如，`@latest` 和明确版本地址可以对应相同内容，同时生成不同的缓存键。

因此，这次把实际使用的字体文件保存为项目资源，让字体随代码一起迁移。

## 保留哪些字体和效果

| 字体 | 当前用途 | 文件版本 | 实际保留的字重 | 子集 |
| --- | --- | --- | --- | --- |
| Zen Maru Gothic | 首页横幅标题 | Fontsource 5.3.1 | 300、400、500、700 | latin、cyrillic |
| Inter | 首页横幅副标题 | Fontsource 5.3.0 | 300、400、500、600、700 | latin、cyrillic |
| JetBrains Mono | 代码 | Fontsource 5.3.0 | 400、700 | latin、cyrillic |

共 22 个未修改的 WOFF2 文件，合计 280,672 字节，约 274 KiB。每个文件都与原有构建缓存、对应固定版本的 CDN 文件进行 SHA-256 校验。各字体目录附带原始 SIL Open Font License。

Zen Maru Gothic 的旧配置请求了 600 字重，但原提供商实际返回的变体没有 600。这次继续保留原配置和浏览器原来的字重匹配行为，没有人为生成新的字重。

这些是原来就使用的字符子集，不是完整的中文或日文字库。未覆盖的字符继续使用原有回退字体。

## 实际代码入口

```text
src/
├── assets/fonts/
│   ├── inter/              # WOFF2 与 OFL.txt
│   ├── zen-maru-gothic/    # WOFF2 与 OFL.txt
│   ├── jetbrains-mono/     # WOFF2 与 OFL.txt
│   └── README.md           # 固定来源、版本、字节数和文件哈希
├── config/
│   ├── fontConfig.ts       # 提供商、区域选择、回退字体
│   └── localFontConfig.ts  # 22 个本地文件的显式定义
└── types/fontConfig.ts     # 本地变体类型
```

字体放在 `src/assets/fonts/`，由 Astro 输出到构建目录，避免再通过 `public/` 复制一套相同资源。原来的 GreatVibes 本地字体示例和它的子集化配置继续保留。

### 1. 为本地变体声明字符范围

`src/types/fontConfig.ts` 增加：

```ts
/** 本地字体变体，字符范围用于保留原有子集的加载规则。 */
export type LocalFontVariant = {
	src: string[];
	weight?: string | number;
	style?: string;
	unicodeRange?: string[];
};
```

`FontDefinition.options.variants` 使用 `LocalFontVariant[]`。`unicodeRange` 必须与原提供商输出一致，否则两个子集之间的匹配和加载行为可能发生变化。

### 2. 显式列出本地文件

`src/config/localFontConfig.ts` 按字体家族保存完整变体。下面展示其中一个西里尔子集变体的结构：

```ts
{
	src: ["./src/assets/fonts/inter/cyrillic-400-normal.woff2"],
	weight: "400",
	style: "normal",
	unicodeRange: [
		"U+0301",
		"U+0400-045F",
		"U+0490-0491",
		"U+04B0-04B1",
		"U+2116",
	],
}
```

路径相对于项目根目录。拉丁子集使用它自己的完整字符范围，不能直接照抄上面的西里尔范围。完整配置以本仓库文件为准。

### 3. 在统一配置中选择本地提供商

`src/config/fontConfig.ts` 引入本地变体：

```ts
import { localFontVariants } from "./localFontConfig";
```

以 Inter 为例，字体定义改为：

```ts
{
	name: "Inter",
	cssVariable: "--font-inter",
	provider: "local",
	options: { variants: localFontVariants.inter },
	weights: ["300", "400", "500", "600", "700"],
	styles: ["normal"],
	subsets: ["latin", "cyrillic"],
	fallbacks: ["sans-serif"],
}
```

Zen Maru Gothic 和 JetBrains Mono 同样引用各自的变体。三个 CSS 变量、区域配置、回退字体及页面组件继续沿用。

## 以后怎么使用

在项目根目录运行：

```sh
pnpm dev
```

生产构建仍然运行：

```sh
pnpm build
```

字体文件已经随代码保存，正常启动和构建不需要临时设置字体代理，也不需要打开任何文章管理扩展。换电脑时，拉取这些已提交的字体文件并安装项目依赖即可。

全局 `selected: ["system"]` 只设置默认字体。`bannerTitleFont`、`bannerSubtitleFont` 和 `codeFont` 仍能分别指定自定义字体，所以看到全局使用系统字体，并不代表所有区域都停止加载自定义字体。

更换字体时，更新资源文件、`localFontConfig.ts` 和资源说明中的版本及哈希，再重启开发服务器。若改回在线提供商，就会重新依赖对应字体服务。

## 验证方法

只在原缓存存在时打开首页，无法证明字体已经独立于网络。验收需要覆盖以下条件：

1. 备份并隔离开发、构建两处字体缓存，不删除原缓存。
2. 在验证子进程中移除代理变量，并拒绝 Fontsource API 和字体 CDN 请求。
3. 启动开发服务，检查首页、文章页、桌面和移动布局。
4. 检查全部 22 个字体 URL：HTTP 200、WOFF2 文件头、响应 SHA-256 与源文件一致。
5. 检查字重、样式和字符范围与修改前一致，并确认标题、副标题和文章代码实际使用对应字体。
6. 执行 `pnpm check`、`pnpm type-check`、`pnpm build`，构建同样从空字体缓存开始并阻断在线字体请求。

浏览器中的 `unloaded` 不一定是错误。浏览器通常只加载当前文字实际需要的子集和字重，完整验收应主动读取所有资源并检查内容。

本仓库的实际验收结果记录在本文末尾。验证时使用的网络拦截器和本机备份只用于本地验收，不进入网站代码。

## 安全与性能边界

字体来自固定版本，文件保持原样，并保留原始授权文本。以后升级字体时应主动审查来源和许可证，不要把未知字体下载器或远程脚本加入开发启动流程。

增加的约 274 KiB 是仓库中的字体资源大小，不代表每次打开页面都下载全部文件。浏览器仍按字符范围和实际字重选择资源。页面公共 JavaScript 不需要增加字体下载逻辑。

这次解决的是字体链路的网络依赖。追番页、在线音乐、评论、统计等原有功能仍可能访问外部服务，安装依赖也需要相应网络。不能据此认定整个网站已经支持完全离线构建。

## 回滚方法

通过版本控制撤销本次字体提交，可恢复原来的在线提供商和类型配置。撤销前先确认工作区中没有需要保留的其他修改。

如果手动回滚，应将三个字体定义恢复为原来的在线提供商并移除对应 `options.variants`，再检查是否还有其他配置引用本地资源，最后移除不再使用的文件。恢复在线字体后，需要重新保证字体服务可达。

本次曾用于排查的终端代理补丁单独备份、单独恢复，不属于网站代码；不要通过修改整份终端配置来回滚字体功能。

## 本仓库验收记录

- 文件内容：22/22 与原缓存及固定来源一致，原始许可证已保留。
- 字体解析：空内存缓存、拒绝在线字体请求时，三个家族及全部变体通过。
- 开发启动：隔离 `.astro/fonts`、移除代理变量并拒绝在线字体请求后成功启动。
- 页面资源：首页、文章页在开发和生产预览中均返回 200；两种环境的全部 22 个字体 URL 均返回 200，内容哈希与源文件一致。
- 浏览器：Tabbit 中全部 22 个字体变体加载成功；与修改前的字体字重、样式和字符范围一致；桌面、移动首页与文章页均无横向溢出，文章代码使用 JetBrains Mono，没有在线字体请求。
- 诊断：`pnpm check` 检查 235 个文件，0 错误、0 警告、0 提示；`pnpm type-check` 通过。
- 构建：隔离 `node_modules/.astro/fonts`、移除代理变量并拒绝在线字体请求后，`pnpm build` 通过，生成 54 个页面，Pagefind 索引 35 个页面。
- 其他日志：仍有既有的大分块、npm 配置和 Pagefind 无外层 HTML 的提示；它们没有导致本次构建失败，未为本次字体改造调整相关功能。
- 开发热重载：编辑 Markdown 时观察到 `astro:server-app.js` 完整重载错误；用修改前的在线字体配置也能复现，前后文章请求均为 200。后续已通过独立的开发入口兼容插件处理，正文、标题和普通 Markdown 新增删除均完成浏览器验收，详见[修复 Markdown 保存时的开发热重载报错](/posts/firefly-markdown-hmr/)。
