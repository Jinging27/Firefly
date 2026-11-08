# 本地字体资源

这三个字体家族固定为项目资源，由 Astro local provider 处理和输出。正常启动与构建无需访问 Fontsource API 或字体 CDN。文件保留原有拉丁、西里尔子集、字重和字符范围，不引入完整中日韩字体。

| 字体 | 固定来源版本 | 变体数量 | 许可证 |
| --- | --- | --- | --- |
| Zen Maru Gothic | @fontsource/zen-maru-gothic@5.3.1 | 8 | [SIL OFL 1.1](./zen-maru-gothic/OFL.txt) |
| Inter | @fontsource/inter@5.3.0 | 10 | [SIL OFL 1.1](./inter/OFL.txt) |
| JetBrains Mono | @fontsource/jetbrains-mono@5.3.0 | 4 | [SIL OFL 1.1](./jetbrains-mono/OFL.txt) |

原始授权文件按原文保留。所有字体文件均为未修改的 WOFF2，已与原有构建缓存及固定版本 CDN 文件逐字节校验。

变体、字重和 unicodeRange 定义于 `src/config/localFontConfig.ts`，区域选择仍在 `src/config/fontConfig.ts`。源文件位于 src，避免 public 与 Astro 产物重复复制。

## 文件校验与来源

| 文件 | 字节数 | SHA-256 | 固定下载地址 |
| --- | ---: | --- | --- |
| zen-maru-gothic/latin-300-normal.woff2 | 11028 | `5013ed183a66882baec8f0ffc74ffa077f25c51d74a1431fcd3bc90ee3b58df0` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/latin-300-normal.woff2) |
| zen-maru-gothic/latin-400-normal.woff2 | 11552 | `d652b5eddc2b877784592d1bb40e1713f97623ec7638801021519c1ea88b0b43` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/latin-400-normal.woff2) |
| zen-maru-gothic/latin-500-normal.woff2 | 11576 | `2c5953da616e5e6dcad34ae8b744f7e759f1647c041389681fa2360908508d55` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/latin-500-normal.woff2) |
| zen-maru-gothic/latin-700-normal.woff2 | 11608 | `9d65f92a3e11edcef9d73694b5b73cb6888243aee54e8034b162eb368c6ff3ed` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/latin-700-normal.woff2) |
| zen-maru-gothic/cyrillic-300-normal.woff2 | 5160 | `952b7c0d45c2b3ec4afdfe1a7a92d4fc7759c11305ba3b0077085d0ff8dcdac0` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/cyrillic-300-normal.woff2) |
| zen-maru-gothic/cyrillic-400-normal.woff2 | 5340 | `89d8b5356229f4e4146256768622b5be22acde21f912c2a8fb3d68ee8e859438` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/cyrillic-400-normal.woff2) |
| zen-maru-gothic/cyrillic-500-normal.woff2 | 5312 | `c2fadc0f543b3a4fc40de7fc63b8a9328b9507402f3ae12ffd10800501574ed9` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/cyrillic-500-normal.woff2) |
| zen-maru-gothic/cyrillic-700-normal.woff2 | 5396 | `7cd3dc941619c8d044c26be569a380637cd903b217e53a4f7626135427bbb12d` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/zen-maru-gothic@5.3.1/cyrillic-700-normal.woff2) |
| inter/latin-300-normal.woff2 | 23916 | `be0276550393a72b94d673505567dceba801511d5e1ca5a87793190dc5d5a6ca` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/latin-300-normal.woff2) |
| inter/latin-400-normal.woff2 | 23664 | `8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/latin-400-normal.woff2) |
| inter/latin-500-normal.woff2 | 24272 | `f3779f1efccc4bdcdf9c0a02ab95bf6bd092ed09c48c08cedc725889edd1d19f` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/latin-500-normal.woff2) |
| inter/latin-600-normal.woff2 | 24452 | `f9a06e79cd3a2a20951c0f0e28f66dd0e6d3fda73911d640a2125c8fcb78f21a` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/latin-600-normal.woff2) |
| inter/latin-700-normal.woff2 | 24356 | `6f56409fd3d64bb85f7d070bce20749db2d66b6d63cec586cc22d1c761be2491` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/latin-700-normal.woff2) |
| inter/cyrillic-300-normal.woff2 | 7812 | `2f4d3f2e59e0dd665765f7e6d52f0cd8173a1ec1732b544622e3a4780ad3877c` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/cyrillic-300-normal.woff2) |
| inter/cyrillic-400-normal.woff2 | 7712 | `f0bb586459ce8f09b238285040f17e3e9e9538b2c5a7aae0775194e33c36c3c3` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/cyrillic-400-normal.woff2) |
| inter/cyrillic-500-normal.woff2 | 7900 | `b77a86ec16aadc157f4a99e8898d71cd75ea264753d9bdf13f962f8c3988cbb0` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/cyrillic-500-normal.woff2) |
| inter/cyrillic-600-normal.woff2 | 7972 | `6c2a37f82a676bcd441b735e4e2cda4edb8873a059ab9c362a84f0711f257041` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/cyrillic-600-normal.woff2) |
| inter/cyrillic-700-normal.woff2 | 7904 | `5917871d3cc970d8ce195101cbf65c1f68ec948022eb6070030342bb7edfb3bb` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/inter@5.3.0/cyrillic-700-normal.woff2) |
| jetbrains-mono/latin-400-normal.woff2 | 21168 | `14425ba9c695763c1547f48a206b7aa60350a33ae23de09f0407877f3fcd89eb` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono@5.3.0/latin-400-normal.woff2) |
| jetbrains-mono/latin-700-normal.woff2 | 21908 | `d0d4e818808f2a0ba39b2b09d1989366f63494e295f003c7ef436697378507e8` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono@5.3.0/latin-700-normal.woff2) |
| jetbrains-mono/cyrillic-400-normal.woff2 | 5328 | `522f5827308102a9c0ea7860b5a11306043610ecf03d150ba32056a06e8c56e2` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono@5.3.0/cyrillic-400-normal.woff2) |
| jetbrains-mono/cyrillic-700-normal.woff2 | 5336 | `6251ef44d6390a4f0622432eb852864af90dd1b8310d153c3c6d235e0c412570` | [来源](https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono@5.3.0/cyrillic-700-normal.woff2) |

## 维护

只在主动升级字体时替换资源，并同时更新固定版本、许可证、文件哈希和本地变体配置。保留原来的 CSS 变量、字重、字符范围及回退字体。正常运行不会根据 latest 自动升级。

新增其他字符子集时须同时添加对应文件与 unicodeRange；更换 WOFF2 文件后重新启动开发服务器。不要把本机缓存路径、代理设置或凭据写入资源说明。
