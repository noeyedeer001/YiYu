<div align="center">

<img src="public/icon.png" width="84" alt="一隅 · 霜白折页图标">

<h1>一隅 · YiYu</h1>

<h3>给自己留一方安静的桌面</h3>

写下一条待办，给自己留出 25 分钟。<br>
读到有趣的地方，顺手记下。周末再看看这一周，时间去了哪里。

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip"><strong>下载 Windows x64 便携版 ↓</strong></a> &nbsp; · &nbsp; <a href="https://noeyedeer001.github.io/YiYu/"><strong>在线体验 ↗</strong></a> &nbsp; · &nbsp; <a href="docs/GUIDE.md">使用指南</a> &nbsp; · &nbsp; <a href="README.en.md">English</a>
</p>

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/latest"><img src="https://img.shields.io/github/v/release/noeyedeer001/YiYu?label=Release&color=394e9a&style=flat" alt="Latest Release"></a>
  <a href="https://github.com/noeyedeer001/YiYu/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/noeyedeer001/YiYu/ci.yml?branch=main&label=CI&style=flat" alt="CI Status"></a>
  <img src="https://img.shields.io/badge/Windows-x64%20Portable-475569?style=flat" alt="Windows x64 Portable">
  <img src="https://img.shields.io/badge/Local--First-Markdown%20%2B%20SQLite-0f766e?style=flat" alt="Local-First">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/noeyedeer001/YiYu?label=License&color=475569&style=flat" alt="MIT License"></a>
</p>

<sub>Windows 10 / 11 · 中文界面 · 免费开源 · 无需账号 · 核心功能可离线使用</sub>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sill-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/sill-home.png">
  <img src="docs/assets/sill-home.png" alt="一隅工作台：星夜阁楼场景、待办清单与最近笔记" width="100%">
</picture>

<p><sub>预览随系统浅色 / 深色主题自动切换 · 也可单独查看 <a href="docs/assets/sill-home.png">浅色工作台</a> / <a href="docs/assets/sill-dark.png">深色工作台</a></sub></p>

</div>

**先试一小段时间**　[切换窗景，试用 1 分钟计时器](https://noeyedeer001.github.io/YiYu/)，或[点选一周的记录，下载示例周报](https://noeyedeer001.github.io/YiYu/#review)。网页版不读取电脑中的工作区，示例数据与真实记录分开。

<details>
<summary>看 11 秒实机画面轮播 · 待办、计时、双链笔记和周报</summary>

![从计划到复盘](docs/assets/tour.gif)

</details>

## 一隅做了哪些改变

一隅基于 [DeskSill 1.2.0](https://github.com/mmmmiss/DeskSill/tree/e91baf50637e7614e2cfc307593bb86017b75341) 的工作台、编辑器与插件架构开发。围绕从开始专注到复盘的一天，主要做了三处改进。

- **自己布置桌面。** 保存常用的卡片顺序和宽度，按时间切换白天与夜晚的窗景。
- **带着计时去工作。** 改造系统计时交互，通过任务栏、托盘和置顶小窗查看进度。氛围曲与环境音由本地脚本合成。
- **把时间写回笔记。** 比较本周与上周同期的投入，按天查看主题，将周报保存成带下周计划的 Markdown 笔记。迁移旧工作区时可按引导保留原数据。

## 从一条待办开始专注

晚上，给自己留 25 分钟写完第一章的读书札记。在待办栏输入任务并回车，在计时上方选中它，点击「开始专注」——侧栏与清单暂时退场，只留下窗景、光影与时间。

<p>
  <img src="docs/assets/sill-focus.jpg" alt="京都樱庭沉浸全屏专注界面，左下角显示倒计时与当前读书任务" width="100%">
</p>

想记下一个灵感，随时按 <kbd>Esc</kbd> 回到工作台，计时仍在后台继续。切到浏览器或文档查资料时，可以把置顶计时小窗留在视线边缘。

<div align="center">
  <img src="docs/assets/sill-mini.png" width="300" alt="一隅置顶迷你计时小窗，显示 24:57 与写完第一章的读书札记">
  <p><sub>置顶计时小窗 · 切屏工作时也能安静掌握剩余时间</sub></p>
</div>


> **投屏前请留意**　v1.4.0 的窗口标题与托盘提示隐藏任务名，主界面、专注画面和小窗仍会显示。分享前请收起小窗，并检查共享范围。
>
> **主分支新功能，尚未包含在 v1.4.0 下载包中**　点击顶栏的眼睛图标，或在主窗口按 Ctrl + Shift + H，可切换到仅显示计时的隐私界面。详见[使用指南](docs/GUIDE.md#投屏隐私模式)。

## 周末，看看时间花在了哪里

点开「周报」，按日回看自己的专注时长与主要主题。周三打开时会自动截取上周一至周三做公平的同期对比；点选任意一天可对比上周同日，点击「存为笔记」即可生成带有下周计划清单的 Markdown 复盘文档。

<p>
  <img src="docs/assets/sill-report.png" alt="专注周报示例，显示本周累计时长、每日柱状图与上周同期对比及主题分布" width="100%">
</p>

<p align="center"><sub>周报按本机结束日期汇总已保存的专注与正计时记录，休息时间不计入 · 以上截图均来自独立演示工作区</sub></p>


## 把资料留在本地

日常计时、待办、笔记、导图和周报可以断网使用。笔记保存为 Markdown，导图和流程图为 JSON，专注记录使用本地 SQLite。可通过设置导出工作区，迁移偏好请另看[备份说明](docs/GUIDE.md#备份与迁移)。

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
<summary>按习惯调整布局、昼夜窗景与声音</summary>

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

</details>

### 插件工坊如何使用 AI

工坊在本地整理需求并生成提示词。你可以复制提示词，交给自己选择的 AI 工具，将生成结果粘贴回一隅，检查后再安装。工坊不内置大模型，是否联网取决于所选工具。请勿在提示词中放入私人笔记或未公开资料。

<details>
<summary><strong>了解流程图、插件中心与深度勿扰</strong></summary>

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
      <p>所有内置模块均可按需开关与排序；扩展插件运行在无 <code>allow-same-origin</code> 的隔离沙箱中，可使用自选 AI 工具辅助编写扩展。</p>
    </td>
  </tr>
</table>

Windows 深度勿扰可以在专注期间调整其他进程的音量。启用前请确认哪些应用需要保留声音。

</details>

## 下载与快速上手

1. **直接下载**：[YiYu-1.4.0-windows-x64.zip](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip)（Windows 10 / 11 x64 免安装便携版，约 100 MB），附带 [SHA256SUMS.txt](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/SHA256SUMS.txt) 校验值，也可前往 [Releases](https://github.com/noeyedeer001/YiYu/releases) 查看完整发布记录。
2. **解压运行**：将压缩包完整解压到可写的独立目录，双击 `一隅.exe` 启动（首次启动可能需要几秒）。
3. **常用快捷键**：<kbd>Ctrl</kbd> + <kbd>K</kbd> 全局搜索 · <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>空格</kbd> 控制计时 · <kbd>Esc</kbd> 退出全屏 · 笔记内输入 `[[` 插入双链。

> 当前便携版未签名。下载前请确认来源，解压前可对照发布页的 SHA-256 校验文件。校验值不一致时请勿运行。

<details>
<summary>数据目录、迁移与升级</summary>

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


</details>

<details>
<summary>开发环境、技术栈与构建命令</summary>

[插件开发文档](PLUGIN-DEVELOPMENT.md) · [更新记录](CHANGELOG.md) · [网页体验源码](docs/site/index.html)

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


</details>

## 来源与许可

- 一隅基于 [DeskSill 1.2.0](https://github.com/mmmmiss/DeskSill/tree/e91baf50637e7614e2cfc307593bb86017b75341) 二次开发，感谢 DeskSill Contributors 提供的工作台、编辑器与插件基础架构。一隅在此基础上重新设计了首页与系统计时交互，加入可保存的自定义布局、昼夜自动换景、专注周报、安全引导迁移与零依赖本地音频合成。
- 代码遵循 [MIT 许可](LICENSE)；壁纸、音频与图标的完整来源及许可见 [ASSETS-LICENSE.md](ASSETS-LICENSE.md)。

如果「一隅」帮你留住了一方安静的桌面，欢迎点一颗 **Star**，或在 [Issues](https://github.com/noeyedeer001/YiYu/issues) 分享你的建议。
