---
title: VS Code 使用体验优化：我的设置与插件清单
published: 2026-08-10
description: 整理一份自己在用的 VS Code 配置与插件，附上每一项的取舍理由。
image: ""
tags:
  - VSCode
  - 工具链
  - 效率
category: VSCode
slug: vscode-settings-and-extensions
updated: 2026-12-11
---

众所周知，VS Code是一个非常好用的文本编辑器，通过各式各样的插件几乎是万能的，也可以作为好用的IDE，但VS Code有很多默认不开启的、个人认为非常好用的一些设置，因此，在这里与大家分享，同时也推荐一些好用的插件。
## 设置

打开方式：`Ctrl + Shift + P` → 输入 `Preferences: Open User Settings (JSON)`。

### 文件与保存

```json
{
  "files.autoSave": "afterDelay",
  "files.autoSaveDelay": 1000,
  "files.autoGuessEncoding": true,
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true
}
```

| 配置                                   | 作用        | 实际效果                   |
| ------------------------------------ | --------- | ---------------------- |
| `files.autoSave: "afterDelay"`       | 延迟自动保存    | 编辑内容后，等待一段时间自动保存       |
| `files.autoSaveDelay: 1000`          | 自动保存延迟时间  | 停止编辑 1000 毫秒（1 秒）后自动保存 |
| `files.autoGuessEncoding: true`      | 自动猜测文件编码  | 打开文件时尝试识别文件编码          |
| `files.trimTrailingWhitespace: true` | 删除行尾空格    | 保存时自动清除每一行末尾多余的空格和制表符  |
| `files.insertFinalNewline: true`     | 文件末尾添加换行符 | 保存时确保文件最后有一个换行符        |

`autoSave` 配合热更新（HMR）非常顺手，改完抬手就能看到浏览器刷新。但有个坑要提前说：**开了自动保存后，`editor.formatOnSave` 会跟着频繁触发**。如果格式化工具配置有问题，光标会在你打字过程中被格式化打乱。所以这两项要么一起配好，要么都别开。

`autoGuessEncoding` 会在打开文件的时候自动判断编码类型，然后再打开，对中文用户实用——接手别人的 GBK 文件时不至于开出一屏乱码。

后两项是提交礼仪层面的：去掉行尾空格、文件末尾留一个换行，能省掉大量无意义的 diff 噪音。

### 编辑器

```json
{
  "editor.formatOnSave": true,
  "editor.formatOnPaste": true,
  "editor.wordWrap": "on",
  "editor.guides.bracketPairs": true,
  "editor.stickyScroll.enabled": true,
  "editor.linkedEditing": true,
  "editor.suggestSelection": "recentlyUsed",
  "editor.acceptSuggestionOnEnter": "smart"
}
```

|配置|作用|实际效果|
|---|---|---|
|`editor.formatOnSave: true`|保存时自动格式化|保存文件时自动整理代码格式|
|`editor.formatOnPaste: true`|粘贴时自动格式化|粘贴代码后自动调整缩进和格式|
|`editor.wordWrap: "on"`|自动换行|超出编辑器宽度的代码自动折行显示|
|`editor.guides.bracketPairs: true`|括号层级辅助线|显示不同括号层级的垂直参考线|
|`editor.stickyScroll.enabled: true`|编辑器粘性滚动|向下滚动代码时，顶部保留当前函数、类等结构的上下文|
|`editor.linkedEditing: true`|联动编辑|修改 HTML 标签的起始标签时，自动同步修改结束标签|
|`editor.suggestSelection: "recentlyUsed"`|记忆最近使用的补全项|自动补全时优先选择之前使用过的建议|
|`editor.acceptSuggestionOnEnter: "smart"`|智能回车接受补全|只有接受建议确实能改变当前文本时，才用 Enter 接受建议|

`stickyScroll` 是我觉得最被低估的一个。往下滚长文件时，当前所在的函数名、类名会钉在编辑器顶部，不用再反复往上翻找"我现在在哪个函数里"。

`linkedEditing` 写 HTML/JSX 时改开标签，闭标签自动同步，不用再手动改两遍。

`formatOnType` 我**没有**开。它会在你还没写完一行时就介入调整，反而打断思路，`formatOnSave` 已经够用。

### 视觉与动效

```json
{
  "editor.smoothScrolling": true,
  "editor.cursorSmoothCaretAnimation": "on",
  "editor.cursorBlinking": "smooth",
  "workbench.list.smoothScrolling": true,
  "editor.mouseWheelZoom": true
}
```

| 配置                                  | 作用        | 实际效果                          |
| ----------------------------------- | --------- | ----------------------------- |
| `editor.smoothScrolling`            | 编辑器平滑滚动   | 滚动代码时不再突然跳动，而是平滑过渡            |
| `editor.cursorSmoothCaretAnimation` | 光标平滑移动动画  | 光标从一个位置移动到另一个位置时带有过渡动画        |
| `editor.cursorBlinking`             | 光标闪烁样式    | 设置为 `smooth` 后，光标会平滑地渐隐渐现     |
| `workbench.list.smoothScrolling`    | 工作台列表平滑滚动 | 文件资源管理器、搜索结果、扩展列表等滚动更平滑       |
| `editor.mouseWheelZoom`             | 鼠标滚轮缩放编辑器 | 按住 `Ctrl` 并滚动鼠标滚轮，可以放大或缩小代码字体 |

纯体感项，不影响功能。`mouseWheelZoom` 是 `Ctrl + 滚轮` 缩放字号，演示或投屏时很方便。

> [!TIP] 关于动效
> 这些平滑动画在低配机器或远程开发（Remote SSH）场景下会让人感觉"发飘"甚至掉帧。如果你的 VS Code 本来就不快，第一个该关的就是这几项。

### 终端与其他

```json
{
  "terminal.integrated.defaultProfile.windows": "Git Bash",
  "terminal.integrated.cursorBlinking": true,
  "window.dialogStyle": "custom",
  "debug.showBreakpointsInOverviewRuler": true,
}
```

| 配置                                           | 作用       | 实际效果                         |
| -------------------------------------------- | -------- | ---------------------------- |
| `terminal.integrated.defaultProfile.windows` | 默认终端配置文件 | 新建终端时默认使用 Git Bash           |
| `terminal.integrated.cursorBlinking`         | 终端光标闪烁   | 终端中的光标持续闪烁                   |
| `window.dialogStyle`                         | 窗口对话框样式  | 使用 VS Code 自定义的文件选择、打开和保存对话框 |
| `debug.showBreakpointsInOverviewRuler`       | 调试断点概览标记 | 在编辑器右侧的缩略滚动条区域显示断点位置         |

`explorer.compactFolders: false` 值得单独说。VS Code 默认会把只有一个子目录的层级压缩成 `a / b / c` 一行显示，看着简洁，但点击时容易点错层级。关掉之后目录树回归常规展开方式。

Windows 上我把默认终端设成 Git Bash，因为大部分构建脚本和 Unix 命令都能直接用，不必在 PowerShell 语法和 POSIX 语法之间来回切换。

## 插件

插件不是越多越好——每个插件都要吃启动时间和内存。下面按"我是否真的每天在用"来分类。

### 基础必备

| 插件 | 作用 | 备注 |
|---|---|---|
| Chinese (Simplified) | 官方简体中文语言包 | 装完需重启 |
| Error Lens | 把报错内联显示在出错那一行右侧 | 见下方说明 |
| Path Intellisense | 输入路径时自动补全 | 支持项目里的路径别名 |
| Image Preview | 悬停预览引用的图片 | 排查图片路径写错很快 |
| GitLens | 行级 Git 责任人与历史 | 功能多，建议关掉部分侧栏视图 |

**Error Lens** 是这批里最改变习惯的一个。它把原本要悬停才看到的错误信息直接贴在代码行末尾，红色高亮，无法忽略。副作用是屏幕会变得很吵——如果你在改一个类型错误很多的老项目，满屏红字会让人焦虑。它支持配置只显示 error 级别、忽略 warning：

```json
{
  "errorLens.enabledDiagnosticLevels": ["error"]
}
```
#### 基础功能类

1. `Chinese (Simplified) (简体中文)`
    
    【中文语言包】这应该不用多介绍，是vscode的官方中文语言包
    
    ![image-20220809185619779](https://i-blog.csdnimg.cn/blog_migrate/0ac1fd7dc399743fe26a762b58d30684.png)
    
2. `Error Lens`
    
    【错误提示】可以将原先显示的问题显示在对应行右侧并高亮
    
    ![image-20220809191036381](https://i-blog.csdnimg.cn/blog_migrate/499c77039483fc93d0e83823f78dbdfe.png)
    
3. `Path Intellisense`
    
    【路径补全】在输入路径时，有智能提示补全
    
    ![image-20220809191100911](https://i-blog.csdnimg.cn/blog_migrate/0954c4adcaf2b46dbbad0017522a1c25.png)
    
4. `Image preview`
    
    【图像预览】可以预览引入的图像
    
    ![image-20220809191127822](https://i-blog.csdnimg.cn/blog_migrate/08af67c6f02a6bea9d67903103c23afa.png)
    

#### 拓展功能类

1. `CodeSnap`
    
    【代码截图】一款非常好用的代码截图插件
    
    ![image-20220809191150203](https://i-blog.csdnimg.cn/blog_migrate/8af8ad0120ed69f6e86b6e485bfda011.png)
    
2. `Prettier - Code formatter`
    
    【代码格式化工具】支持超多语言，一键格式化，美化代码格式
    
    ![image-20220809191233857](https://i-blog.csdnimg.cn/blog_migrate/50eabd6215083c873f67c92b2f7de648.png)
    
3. `GBK to UTF8 for vscode`
    
    【文件编码转化】可以将文件在GBK与UTF8编码之间无瑕转换
    
    ![image-20220809191211803](https://i-blog.csdnimg.cn/blog_migrate/12641e062c975c66b83da01e2fe29011.png)
    
    
4. `Doxygen Documentation Generator`
    
    【文档生成器】写注释和文档时非常好用
    
    ![image-20220809191339282](https://i-blog.csdnimg.cn/blog_migrate/c3e1451a7b2bc6d7bda18af7c94bd28e.png)
    
5. `Remote - SSH`
    
    【ssh连接】连接远程服务器或虚拟机
    
    ![image-20220809191403685](https://i-blog.csdnimg.cn/blog_migrate/6b3fcbe188c5152e35d5254b040d3982.png)
    
6. `Hungry Delete`
    
    【像IDEA的退格键】删除整个空格或制表符块，并减少程序员按退格键所需的时间
    
    ![image-20230118094910785](https://i-blog.csdnimg.cn/blog_migrate/270406473608bb6f369b4e05488d2f6e.png)

### 前端相关

- **Astro** — 官方插件，`.astro` 文件的语法高亮与类型提示，写这个博客的必需品
- **Svelte for VS Code** — 同上，Svelte 组件支持
- **Tailwind CSS IntelliSense** — 类名补全和悬停展开实际 CSS，Tailwind 项目必装
- **Auto Rename Tag** — 如果你没开上面的 `editor.linkedEditing`，用这个插件替代

### 按需安装

- #### 算法练习类

1. `Code Runner`
    
    【代码运行工具】支持多种语言，语言运行环境需自己配置
    
    推荐修改配置：
    
    ```json
    {
      "code-runner.runInTerminal": true,
      "code-runner.saveAllFilesBeforeRun": true,
      "code-runner.saveFileBeforeRun": true
    }
    ```
    
    ![image-20220809191446289](https://i-blog.csdnimg.cn/blog_migrate/25b45bb5e467b00c5277698a322fb567.png)
    
2. `Competitive Programming Helper (cph)`
    
    刷算法题时很好用，可以自己设置样例，一键全部运行
    
    ![image-20220809191503170](https://i-blog.csdnimg.cn/blog_migrate/692d99799e27ae053c635fff5af9fbb9.png)

Code Runner 建议改一下默认行为，让它在集成终端里跑而不是只输出到"输出"面板（后者不能交互输入）：

```json
{
  "code-runner.runInTerminal": true,
  "code-runner.saveFileBeforeRun": true
}
```
## VS Code 个人常用扩展整理

### 一、AI 编程助手类

1. `Claude Code for VS Code`
    
    【AI 编程助手】Anthropic 官方提供的 AI 编程代理，可以在 VS Code 中使用 Claude Code，辅助理解项目、编写代码、修改文件和完成开发任务。
    
2. `Codex – OpenAI's coding agent`
    
    【AI 编程助手】OpenAI 官方提供的 AI 编程代理，可以协助分析代码库、编写代码、修改项目文件和处理开发任务。
    
3. `Codex Audio`
    
    【语音输入支持】为 Codex 提供本地麦克风支持，方便通过语音进行交互。
    
4. `opencode`
    
    【AI 编程助手】OpenCode 的 VS Code 扩展，用于在编辑器中使用 OpenCode 进行 AI 辅助编程。
    

### 二、C/C++ 与算法竞赛类

1. `C/C++`
    
    【C/C++ 语言支持】微软官方 C/C++ 扩展，提供 IntelliSense 智能补全、代码浏览、调试等功能，是进行 C/C++ 开发的基础扩展。
    
2. `C/C++ DevTools`
    
    【C/C++ 开发工具】为 C/C++ 开发提供增强型开发工具，补充日常编码和开发过程中需要的功能。
    
3. `C/C++ Extension Pack`
    
    【C/C++ 扩展合集】微软官方提供的 C/C++ 扩展集合，方便一次性安装多个常用的 C/C++ 开发工具。
    
4. `C/C++ Themes`
    
    【代码主题】为 C/C++ 开发环境提供配套的主题样式，改善编辑器的视觉体验。
    
5. `CMake Tools`
    
    【CMake 构建工具】提供对 CMake 项目的支持，可以辅助配置、构建和管理 CMake 工程。
    
6. `Doxygen Documentation Generator`
    
    【代码文档生成器】根据代码中的注释生成 Doxygen 风格的文档注释，方便编写函数说明、接口文档和项目文档。
    
7. `Competitive Programming Helper (cph)`
    
    【算法竞赛辅助】专为算法竞赛设计，可以在 VS Code 中编译、运行和判题，自动获取或管理测试用例，方便进行 Codeforces 等平台的编程练习。
    

### 三、Python 开发类

1. `Python`
    
    【Python 语言支持】微软官方 Python 扩展，提供 Python 文件支持、代码运行、调试及解释器相关功能。
    
2. `Pylance`
    
    【Python 智能语言服务】为 Python 提供智能补全、类型检查、代码导航和错误提示等功能，提高 Python 开发效率。
    
3. `Python Debugger`
    
    【Python 调试工具】提供 Python 程序调试功能，支持断点、单步执行、变量查看等操作，方便定位程序错误。
    
4. `Python Environments`
    
    【Python 环境管理】用于发现、查看和管理 Python 解释器及虚拟环境，方便在不同 Python 项目之间切换开发环境。
    

### 四、Git 版本管理与远程开发类

1. `Git Graph`
    
    【Git 可视化】以图形化方式展示 Git 仓库的提交历史、分支和合并关系，方便查看项目版本变化。
    
2. `Remote - SSH`
    
    【SSH 远程开发】微软官方扩展，可以通过 SSH 连接远程服务器，并直接在 VS Code 中打开、编辑和运行远程项目。
    
3. `Remote - SSH: Editing Configuration Files`
    
    【SSH 配置管理】用于编辑 SSH 配置文件，方便管理远程服务器的连接信息。
    
4. `Remote Explorer`
    
    【远程资源管理】用于查看和管理远程开发环境，包括 SSH 主机和相关远程连接。
    

### 五、Markdown 与文档阅读类

1. `Markdown All in One`
    
    【Markdown 编辑增强】提供 Markdown 编辑所需的常用功能，包括快捷键、列表、目录生成等，提高 Markdown 文档编写效率。
    
2. `Markdown Preview Enhanced`
    
    【Markdown 增强预览】增强 VS Code 自带的 Markdown 预览功能，支持更丰富的排版、公式和扩展内容。
    
3. `vscode-pdf`
    
    【PDF 文件预览】可以直接在 VS Code 中打开和阅读 PDF 文档，方便在编辑器内查看技术文档和资料。
    

### 六、基础编辑与编码辅助类

1. `Chinese (Simplified) (简体中文) Language Pack`
    
    【中文语言包】微软官方中文语言包，可以将 VS Code 的菜单、设置和界面切换为简体中文。
    
2. `Error Lens`
    
    【错误提示】将代码中的错误、警告等诊断信息直接显示在对应代码行的右侧，并进行高亮，方便快速发现和定位问题。
    
3. `Path Intellisense`
    
    【路径补全】在编写文件路径时提供智能提示和自动补全，减少手动输入路径的工作量。
    
4. `Hungry Delete`
    
    【智能退格】类似 IDEA 的删除体验，按退格键时可以一次性删除连续的空格或制表符，减少重复按退格键的操作。
    
5. `GBK to UTF8 for vscode`
    
    【文件编码转换】用于在 GBK 与 UTF-8 等编码之间转换文件编码，方便处理不同编码格式的文本文件。
    

### 七、代码效率与界面辅助类

1. `Prettier - Code formatter`
    
    【代码格式化工具】自动格式化代码，统一缩进、换行和排版风格，让代码保持整洁和一致。
    
2. `npm Intellisense`
    
    【npm 模块补全】在编写 JavaScript、TypeScript 等代码时，自动提示和补全 npm 模块名称，提高导入依赖时的效率。
    
3. `Live Server`
    
    【本地开发服务器】可以快速启动本地开发服务器，在浏览器中预览网页，并在文件修改后自动刷新页面。
    
4. `CodeSnap`
    
    【代码截图】可以将代码片段生成带有语法高亮和美观背景的图片，适合制作代码分享图和技术文章配图。
    
5. `Paste Image`
    
    【图片粘贴】可以直接将剪贴板中的图片粘贴到编辑器中，方便在 Markdown 文档和技术笔记中插入图片。
    
6. `Image preview`
    
    【图像预览】可以在代码编辑器中预览引用的图片，方便查看图片资源，减少频繁切换窗口的操作。
    
7. `Peacock`
    
    【工作区颜色区分】通过改变 VS Code 工作区的颜色来区分不同的编辑器窗口，尤其适合同时打开多个 VS Code 项目时快速识别当前窗口。
### 不推荐的

**背景模糊类插件**（Vibrancy Continued 等）。原理是改写 VS Code 的安装文件，会带来三个问题：VS Code 每次更新后失效需要重装、启动时会弹"安装已损坏"警告、性能开销明显。想要视觉效果，换个好看的主题成本低得多。

**各种补全插件同时装多个**。它们会同时抢占补全弹窗，结果是两家的建议交替闪现，一个都用不利索。选一个就好。

## 主题

主题这事纯个人偏好，列几个我轮换着用的：

- **One Dark Pro** — 经久耐用的暗色主题，对比度适中不刺眼
- **GitHub Theme** — GitHub 官方，亮暗都有，适合截图给别人看（观感熟悉）
- **Material Icon Theme** — 图标主题，文件类型覆盖全，目录图标会按名称变化

配色之外，字体也值得一提。开了连字（ligature）的等宽字体会把 `=>`、`!==` 渲染成单个符号，代码更紧凑：

```json
{
  "editor.fontFamily": "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
  "editor.fontLigatures": true
}
```

不过连字并非人人喜欢——它让 `!=` 和 `!==` 长得更像，有人觉得反而增加了误读风险。装好字体后自己看两天再决定。

## 一点经验

配置这件事容易走进一个误区：收集大量设置项塞进 `settings.json`，然后忘记每一项是干什么的。等某天遇到诡异行为，翻出两百行配置完全不知道该怀疑谁。

我现在的做法是**每加一项都写清理由**，并且定期删掉那些"当初觉得会用、后来一直没用"的插件。配置文件应该是能读懂的，不是攒出来的。

另外，团队项目里的格式化规则应该放进项目自己的配置文件（`.editorconfig`、`biome.json`、`.prettierrc`），而不是各人的用户设置——否则每个人保存一次，diff 里就多一堆和功能无关的改动。

