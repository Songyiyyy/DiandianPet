# Diandian Pet · 点点桌面伙伴

**点点桌面伙伴（Diandian Pet）是一款免费开源的 Windows 10 / 11 x64 桌面宠物应用。** 一个粉色系角色住在你的桌面上，工作时喝水、思考、摸鱼、打瞌睡，还随身带着一整套工具：聊天提醒、番茄钟、便签、吃饭转盘、剪贴板存档、窗边养花、悬浮视频小窗和一个秒玩小游戏。

**Diandian Pet** brings a pink desktop companion and a pocket toolbox to Windows. [Read the English guide](README.md)

**[下载 Windows x64 安装包](https://github.com/Songyiyyy/DiandianPet/releases/download/v1.0.1/DiandianPet-1.0.1-win.exe)** · [源码仓库](https://github.com/Songyiyyy/DiandianPet) · [报告问题](https://github.com/Songyiyyy/DiandianPet/issues)

![点点桌面伙伴角色立绘，粉色系女仆形象，作为默认桌面宠物](assets/character.png)

## 点点桌面伙伴是什么？

| | |
| --- | --- |
| 类型 | 置顶桌面宠物 + 内置效率工具箱 |
| 支持系统 | Windows 10（1809 / build 17763 及以上）与 Windows 11，64 位 |
| 价格与许可 | 完全免费开源，遵循 [MIT 许可证](LICENSE) |
| 技术栈 | Electron 33、原生 JavaScript 与 CSS，无前端框架 |
| 是否离线 | 是——除悬浮视频窗外全部功能离线可用 |
| 数据位置 | 应用 `userData` 目录下的单个 `data.json`，不上传任何服务器 |

## 怎样在 Windows 桌面上养一只桌宠？

1. 从 [Releases 页面](https://github.com/Songyiyyy/DiandianPet/releases/download/v1.0.1/DiandianPet-1.0.1-win.exe) 下载安装包（或[免安装便携 ZIP](https://github.com/Songyiyyy/DiandianPet/releases/download/v1.0.1/DiandianPet-1.0.1-win.zip)）。NSIS 安装包按当前用户安装，无需管理员权限。
2. 启动 **点点桌面伙伴**，角色会出现在屏幕右下角。点一下她就算认识了。
3. 左键点击或戳一戳会有可爱反馈；右键弹出快捷菜单；双击打开完整的**工具面板**。角色顶部的粉色条是拖动把手。
4. 系统托盘图标可以重新打开面板、聊天框、视频小窗或退出应用。关闭面板不会退出桌宠。

## 角色会做什么？

角色会根据电脑空闲时长、番茄钟是否运行、视频小窗是否打开自动切换姿态，你也可以在右键菜单里手动指定。

| 姿态 | 出现时机 |
| --- | --- |
| 待机呼吸 | 你在操作电脑时的默认状态 |
| 喝水 | 工作中的随机小憩 |
| 思考 | 工作中的随机小憩 |
| 摸鱼 | 电脑空闲一段时间后 |
| 打瞌睡 | 长时间无操作后 |

戳一戳她，会冒出对话气泡、爱心、弹跳动作和一声轻音效。在工具面板的「形象与主题」里上传任意本地图片（推荐透明背景 PNG）即可替换默认形象，还能调整大小。

## 内置了哪些实用功能？

所有功能都从粉色工具面板进入。

| 功能 | 说明 |
| --- | --- |
| 聊天提醒 | 与点点对话、快捷话题、定时弹窗提醒 |
| 番茄钟 | 专注 25 分钟 / 短休 5 分钟 / 长休 15 分钟，时长可配置并自动统计 |
| 便签 | 多张彩色便签，内容自动保存在本机 |
| 吃饭转盘 | 可编辑候选清单，转盘动画随机决定今天吃什么 |
| 剪贴板存档 | 自动记录复制过的文字，支持搜索、复制、删除、清空 |
| 窗边养花 | 四株植物，每日浇水上限 3 次，成长到 3 级开花 |
| 悬浮视频 | 独立小窗，内置常用平台快捷入口、自定义网址、置顶开关与透明度调节 |
| 抓泡泡 | 30 秒计时小游戏 |
| 形象与偏好 | 角色上传、大小、音效、自动姿态开关、数据导出与清空 |

## 怎么操作它？

| 操作 | 效果 |
| --- | --- |
| 左键点击 / 戳角色 | 可爱反馈：气泡、粒子、音效 |
| 双击角色 | 打开完整工具面板 |
| 右键角色 | 快捷菜单：聊天 / 视频 / 工具 / 换个姿势 / 自定义形象 / 退出 |
| 拖动粉色条 | 把角色移到屏幕任意位置 |
| 系统托盘图标 | 显示桌宠、打开工具 / 聊天 / 视频、退出 |

## 常见问题

**点点桌面伙伴可以离线使用吗？数据存在哪里？**

可以。所有设置、便签、剪贴板存档和进度都保存在应用 `userData` 目录下的一个 `data.json` 文件里，不会上传到任何服务器。只有悬浮视频窗需要联网加载网页。

**可以把角色换成我自己的图片吗？**

可以。在工具面板的「形象与主题」里上传任意本地图片，透明背景 PNG 效果最好。你还能调整角色大小、开关音效。

**为什么角色会自己换姿势？**

姿态切换是自动的：空闲时长、番茄钟状态、视频小窗状态都会参与判断。想自己控制的话，在设置里关掉「自动姿态」，然后用右键菜单手动选。

**Windows 提示「未知发布者」，安全吗？**

因为项目没有代码签名证书，安装包未签名，SmartScreen 可能警告。选择「更多信息 → 仍要运行」即可。应用不请求敏感权限，也不联网回传数据。进阶用户可从 Releases 页面获取安装包 SHA-256 自行校验。

**需要特定浏览器或较新的 Windows 吗？**

不需要浏览器——应用通过 Electron 内置了 Chromium。需要 Windows 10 版本 1809（build 17763）或更高，64 位。部分机器还需要 VC++ 2015-2022 x64 运行库。

**旧版本里按钮点了没反应，修好了吗？**

修好了。v1.0.1 修复了一个 bug：脚本顶层的 `const api` 与 Electron `contextBridge` 注入的 `api` 标识符冲突，抛出 `SyntaxError`，导致所有按钮的事件监听都没绑上。v1.0.1 还新增了界面错误浮层，今后再有脚本异常会直接显示在应用里，不再静默失败。

## 下载与校验

安装包发布在 [Releases 页面](https://github.com/Songyiyyy/DiandianPet/releases)。构建**未签名**，Windows 可能显示未知发布者。下载后可在下载目录运行下面的命令，与发行说明里的 SHA-256 对照：

```powershell
Get-FileHash .\DiandianPet-1.0.1-win.exe -Algorithm SHA256
```

## 从源码构建

需要 Windows x64、Node.js 18 及以上和 npm。首次构建需联网下载 Electron 与打包工具。

```sh
git clone https://github.com/Songyiyyy/DiandianPet.git
cd DiandianPet
npm install
npm start        # 开发预览
npm run dist     # 在 dist/ 生成安装包与便携 ZIP
```

运行 `npm run dist` 前请先退出开发版应用。项目自带 `.npmrc` 指向更快的镜像源；如果你的网络访问不到这些镜像，删除或修改它即可。

- [主进程](src/main/) — 托盘、窗口、IPC 桥接、自动姿态切换与本地存储。
- [渲染层](src/renderer/) — 宠物、工具面板、聊天窗与悬浮视频窗。
- [资源](assets/) — 默认角色立绘与应用图标。
- [构建脚本](build/) — 图标生成与打包辅助脚本。

[报告问题](https://github.com/Songyiyyy/DiandianPet/issues) 时请附上 Windows 版本和复现步骤。如果 v1.0.1 出现了错误浮层，把上面的文字一起贴进 issue，能直接定位原因。

## 许可与鸣谢

点点桌面伙伴以 [MIT 许可证](LICENSE) 发布，基于 [Electron](https://www.electronjs.org/) 构建。默认角色形象来自用户提供的参考图，你随时可以换成自己的图片。
