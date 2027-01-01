<div align="center">

<img src="public/icon.png" width="84" alt="一隅 · 霜白折页图标">

<h1>一隅 · YiYu</h1>

<h3>给自己留一方安静的桌面</h3>

<p>
  面向 Windows 的本地优先专注工作台<br>
  把待办、沉浸计时、Markdown 双链笔记、思维导图与专注周报，安放在一处无打扰的书房里。
</p>

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/latest"><img src="https://img.shields.io/github/v/release/noeyedeer001/YiYu?label=Release&color=394e9a&style=flat" alt="Latest Release"></a>
  <a href="https://github.com/noeyedeer001/YiYu/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/noeyedeer001/YiYu/ci.yml?branch=main&label=CI&style=flat" alt="CI Status"></a>
  <img src="https://img.shields.io/badge/Windows-x64%20Portable-475569?style=flat" alt="Windows x64 Portable">
  <img src="https://img.shields.io/badge/Local--First-Markdown%20%2B%20SQLite-0f766e?style=flat" alt="Local-First">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/noeyedeer001/YiYu?label=License&color=475569&style=flat" alt="MIT License"></a>
</p>

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip"><strong>下载 Windows x64 便携版 (v1.4.0)</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="docs/GUIDE.md">使用指南</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="PLUGIN-DEVELOPMENT.md">插件开发</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="CHANGELOG.md">更新记录</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="README.en.md">English</a>
</p>

<p><sub>免费开源 · 无需注册登录 · 零云端追踪 · 100% 本地离线</sub></p>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sill-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/sill-home.png">
  <img src="docs/assets/sill-home.png" alt="一隅工作台：星夜阁楼场景、待办清单与最近笔记" width="100%">
</picture>

<p><sub>预览随系统浅色 / 深色主题自动切换 · 也可单独查看 <a href="docs/assets/sill-home.png">浅色工作台</a> / <a href="docs/assets/sill-dark.png">深色工作台</a></sub></p>

</div>

<br>

## 为什么是「一隅」

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>安静沉浸，不制造焦虑</strong><br>
      一键收起侧栏进入窗景全屏，支持任务栏进度、托盘状态、置顶小窗与 Windows 按进程静音勿扰。窗口标题与托盘始终隐藏任务名，投屏分享时不必担心隐私外露。
    </td>
    <td width="50%" valign="top">
      <strong>本地优先，数据完全归你</strong><br>
      核心流程无需登录账号，零云端绑定。笔记保存为标准 <code>.md</code>，导图与流程图保存为可读 <code>.json</code>，专注统计存于本地 SQLite，随时导出 ZIP 或用 Git 管理。
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>随习惯塑形的书桌</strong><br>
      7 张工作台卡片支持拖拽排序、半宽并排或隐藏，内置「均衡」「专注」「创作」三套预设，并可按本机时间昼夜自动换景，让桌面随清晨与夜幕变化。
    </td>
    <td width="50%" valign="top">
      <strong>克制起步，按需生长</strong><br>
      6 个内置模块可自由开关精简，关闭不丢数据；内置隔离沙箱的离线插件系统与 <strong>AI Agent 插件工坊</strong>，用自然语言即可生成自己的效率小工具。
    </td>
  </tr>
</table>

<br>

## 从一条待办开始专注

晚上，给自己留 25 分钟写完第一章的读书札记。在待办栏输入任务并回车，在计时上方选中它，点击「开始专注」——侧栏与清单暂时退场，只留下窗景、光影与时间。

<p>
  <img src="docs/assets/sill-focus.jpg" alt="京都樱庭沉浸全屏专注界面，左下角显示倒计时与当前读书任务" width="100%">
</p>

想记下一个灵感，随时按 <kbd>Esc</kbd> 回到工作台，单调时钟仍在后台准确走动。切到浏览器或文档查资料时，可以把置顶计时小窗留在视线边缘：

<div align="center">
  <img src="docs/assets/sill-mini.png" width="300" alt="一隅置顶迷你计时小窗，显示 24:57 与写完第一章的读书札记">
  <p><sub>置顶计时小窗 · 切屏工作时也能安静掌握剩余时间</sub></p>
</div>

<br>

## 把桌面调成顺手的样子

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center"><strong>自定义工作台布局</strong></p>
      <a href="docs/assets/sill-layout.png"><img src="docs/assets/sill-layout.png" alt="自定义工作台布局" width="100%"></a>
      <p>从「均衡」「专注」「创作」选一个起点，拖拽卡片排序、切换半宽并排或隐藏暂时用不到的模块，重启后自动保留。</p>
    </td>
    <td width="50%" valign="top">
      <p align="center"><strong>昼夜自动换景</strong></p>
      <a href="docs/assets/sill-schedule.png"><img src="docs/assets/sill-schedule.png" alt="昼夜自动换景设置" width="100%"></a>
      <p>默认 07:00 切到「雪山书房」、19:00 切到「星夜阁楼」。时间与场景皆可自定，手动临时切景会保留到下一时段。</p>
    </td>
  </tr>
</table>

内置 **6 张 4K 静谧书房壁纸**、**7 首零第三方依赖的程序合成氛围曲**与 **6 种自然环境音**；你也可以随时导入本地图片、视频或音频，或一键切换至[深色工作台](docs/assets/sill-dark.png)。

<br>

## 周末，看看时间花在了哪里

点开「周报」，按日回看自己的专注时长与主要主题。周三打开时会自动截取上周一至周三做公平的同期对比；点选任意一天可对比上周同日，点击「存为笔记」即可生成带有下周计划清单的 Markdown 复盘文档。

<p>
  <img src="docs/assets/sill-report.png" alt="专注周报示例，显示本周累计时长、每日柱状图与上周同期对比及主题分布" width="100%">
</p>

<p align="center"><sub>周报按本机结束日期汇总已保存的专注与正计时记录，休息时间不计入 · 以上截图均来自独立演示工作区</sub></p>

<br>

## 不止计时：本地知识与创作工作台

专注结束后的思考不必跳去别的软件——笔记、思维导图、流程图与扩展插件都在同一处工作区里彼此联通。

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center"><strong>知识笔记 · 双链与大纲</strong></p>
      <a href="docs/assets/yiyu-notes.png"><img src="docs/assets/yiyu-notes.png" alt="Markdown 双链笔记与反向链接" width="100%"></a>
      <p>所见即所得 Markdown、<code>/</code> 快捷块菜单、代码高亮、多级目录与标签；输入 <code>[[</code> 可双向链接笔记、导图与流程图，右侧实时呈现大纲与反向链接。</p>
    </td>
    <td width="50%" valign="top">
      <p align="center"><strong>思维导图 · Markdown 互转</strong></p>
      <a href="docs/assets/yiyu-mindmap.png"><img src="docs/assets/yiyu-mindmap.png" alt="思维导图画布" width="100%"></a>
      <p>类 XMind 快捷键交互（<code>Tab</code> 子节点、<code>Enter</code> 同级节点、<code>Space</code> 编辑），支持双向布局、主题切换、Markdown 互转与 SVG / PNG 导出。</p>
    </td>
  </tr>
</table>

<details>
<summary><strong>展开查看更多内置能力：流程图、可插拔模块、AI 插件工坊与深度勿扰</strong></summary>

<br>

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center"><strong>流程图 · 拖拽连线与自动排版</strong></p>
      <a href="docs/assets/yiyu-flowchart.png"><img src="docs/assets/yiyu-flowchart.png" alt="费曼学习闭环流程图" width="100%"></a>
      <p>基于 React Flow 与 Dagre，内置开始、判断、流程、数据库与分组等图形，支持纵横自动排版、小地图与导出，并可嵌入笔记双链。</p>
    </td>
    <td width="50%" valign="top">
      <p align="center"><strong>插件中心 · 模块化与 AI 扩展工坊</strong></p>
      <a href="docs/assets/yiyu-plugins.png"><img src="docs/assets/yiyu-plugins.png" alt="插件中心与 AI 扩展工坊" width="100%"></a>
      <p>所有内置模块均可按需开关与排序；扩展插件运行在无 <code>allow-same-origin</code> 的隔离沙箱中，可用内置 AI 工坊快速生成离线小工具。</p>
    </td>
  </tr>
</table>

在「专注自习室」中还提供 **Windows 深度勿扰模式**：专注期间自动静音微信、QQ、浏览器等外部进程音频，只保留一隅自身的氛围音与提示音，退出专注或异常关闭后自动恢复原状。

</details>

<br>

## 下载与快速上手

1. **直接下载**：[YiYu-1.4.0-windows-x64.zip](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip)（Windows 10 / 11 x64 免安装便携版，约 100 MB），附带 [SHA256SUMS.txt](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/SHA256SUMS.txt) 校验值，也可前往 [Releases](https://github.com/noeyedeer001/YiYu/releases) 查看完整发布记录。
2. **解压运行**：将压缩包完整解压到可写的独立目录，双击 `一隅.exe` 启动（首次启动可能需要几秒）。
3. **常用快捷键**：<kbd>Ctrl</kbd> + <kbd>K</kbd> 全局搜索 · <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>空格</kbd> 控制计时 · <kbd>Esc</kbd> 退出全屏 · 笔记内输入 `[[` 插入双链。

<details>
<summary>首次启动出现 Windows SmartScreen 拦截提示？点击查看说明</summary>

<br>

当前开源版本暂未购置商业代码签名证书，Windows 首次运行时可能弹出「Windows 已保护你的电脑」提示。你可以先用 [SHA256SUMS.txt](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/SHA256SUMS.txt) 核对压缩包哈希，确认无误后在弹窗中点击 **更多信息 → 仍要运行** 即可（仅需操作一次）。

</details>

### 本地数据目录

便携版默认在程序同级目录保存全部数据，关闭窗口默认收起到系统托盘；升级或迁移前请先[右键托盘退出并备份](docs/GUIDE.md#备份与迁移)：

```text
一隅/
├── 一隅.exe                     # Windows x64 便携版主程序
├── SillData/
│   ├── notes/                   # 标准 Markdown（.md）知识笔记与周报
│   ├── mindmaps/                # 可读 JSON 格式思维导图
│   ├── flowcharts/              # 可读 JSON 格式流程图
│   ├── plugins/                 # 本地安装的离线扩展插件
│   ├── wallpapers/ & sounds/    # 自定义导入的壁纸与音频
│   └── .workbench/              # 本地 SQLite 数据库与搜索索引
└── SillProfile/                 # 偏好设置、布局配置与运行缓存
```

<br>

## 技术栈与本地开发

- **桌面容器**：Electron 34 · TypeScript · SQLite（`sql.js`）· Windows WASAPI 勿扰服务
- **界面状态**：React 19 · Tailwind CSS · Zustand · Lucide Icons
- **知识画布**：Tiptap · Marked / Turndown · React Flow（`@xyflow/react`）· Dagre · Recharts
- **构建测试**：Vite 6 · esbuild · electron-builder · Vitest · 无头 Electron 冒烟测试

推荐使用 **Windows x64 + Node.js 24**，启动前将通过 [scripts/synthesize.mjs](scripts/synthesize.mjs) 自动本地合成音频：

```powershell
npm ci
npm run dev            # 启动开发环境（自动合成音频）
npm run typecheck      # TypeScript 类型检查
npm test               # 运行单元测试
npm run dist:portable  # 构建 Windows x64 便携版
```

延伸阅读：[参与开发与构建验证](CONTRIBUTING.md) · [插件开发指南](PLUGIN-DEVELOPMENT.md) · [安全政策](SECURITY.md) · [问题反馈](https://github.com/noeyedeer001/YiYu/issues)

<br>

## 来源与许可

- 一隅基于 [DeskSill 1.2.0](https://github.com/mmmmiss/DeskSill/tree/e91baf50637e7614e2cfc307593bb86017b75341) 二次开发，感谢 DeskSill Contributors 提供的工作台、编辑器与插件基础架构。一隅在此基础上重新设计了首页与系统计时交互，加入可保存的自定义布局、昼夜自动换景、专注周报、安全引导迁移与零依赖本地音频合成。
- 代码遵循 [MIT 许可](LICENSE)；壁纸、音频与图标的完整来源及许可见 [ASSETS-LICENSE.md](ASSETS-LICENSE.md)。

如果「一隅」帮你留住了一方安静的桌面，欢迎点一颗 **Star**，或在 [Issues](https://github.com/noeyedeer001/YiYu/issues) 分享你的建议。
