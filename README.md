<div align="center">

<img src="public/icon.png" width="88" alt="一隅 · 霜白折页图标">

# 一隅 · YiYu

**给自己留一方安静的桌面。**

把今天要做的事、正在走的计时器和随手写下的笔记，放在同一个 Windows 工作台里。

[**下载 Windows x64 便携版**](https://github.com/noeyedeer001/YiYu/releases/latest)　·　[使用指南](docs/GUIDE.md)　·　[更新记录](CHANGELOG.md)　·　[English](README.en.md)

<img src="docs/assets/sill-home.png" alt="在星夜阁楼工作台选择写完第一章的读书札记，准备开始 25 分钟专注" width="100%">

</div>

## 从一条待办开始

晚上，给自己留 25 分钟写完第一章的读书札记。在待办栏输入这件事，按回车，再点倒计时上方的「自由专注」选中它。点击「开始专注」，待办清单和侧栏会暂时收起，只留下窗景和时间。

![京都樱庭中正在计时的读书札记](docs/assets/sill-focus.png)

想记下一个想法，按 <kbd>Esc</kbd> 回到工作台，计时仍在继续。打开「知识笔记」，用 `[[笔记标题]]` 把摘录连回读书笔记。切换到其他应用时，可以把[计时小窗](docs/assets/sill-mini.png)置顶。

## 把桌面调成自己顺手的样子

| 今天要做什么 | 现在是什么时间 |
| :--- | :--- |
| [![布局编辑器](docs/assets/sill-layout.png)](docs/assets/sill-layout.png) | [![昼夜场景预览](docs/assets/sill-schedule.png)](docs/assets/sill-schedule.png) |
| **自定义布局**　从「均衡」「专注」「创作」选一个起点，拖动卡片排序，隐藏暂时用不到的模块。 | **昼夜换景**　早上 7 点是雪山书房，晚上 7 点是星夜阁楼。时间和壁纸都能改，手动选择会保留到下一时段。 |

内置六张书房壁纸、七首合成氛围曲和六种环境音。你也可以导入自己的图片、视频和音频，或切换到[深色界面](docs/assets/sill-dark.png)。

## 周末，看看时间花在了哪里

点「周报」回看每天的专注时长和主要主题。周三打开，就只和上周一到周三比较。点选某一天可以对比上周同日，点「存为笔记」会生成一篇带有下周计划的 Markdown 笔记。

![专注周报示例，显示每日时长、上周同期和阅读笔记等主题分布](docs/assets/sill-report.png)

<sub>以上截图来自独立的演示工作区。周报按本机结束日期汇总已保存的专注和正计时记录，休息时间不计入。</sub>

## 第一次使用

1. 在 [Releases](https://github.com/noeyedeer001/YiYu/releases/latest) 下载 `YiYu-1.4.0-windows-x64.zip`，解压到一个可写的独立文件夹。
2. 双击 `一隅.exe`。首次启动需要几秒钟。当前版本未做数字签名，Windows 可能提示发布者未知。
3. 试试 <kbd>Ctrl</kbd> + <kbd>K</kbd> 搜索，或在应用内按 <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>空格</kbd> 控制计时。

**数据留在本机。** 默认在程序旁的 `SillData` 保存工作区，在 `SillProfile` 保存偏好。关闭窗口默认收起到托盘。升级或迁移前，请先[备份工作区并退出应用](docs/GUIDE.md#备份与迁移)。

## 参与开发

使用 Electron、React 和 TypeScript 构建。笔记保存为 Markdown，图表保存为 JSON，专注记录和搜索索引使用 SQLite。建议使用 Windows x64、Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

[构建与测试](CONTRIBUTING.md)　·　[插件开发](PLUGIN-DEVELOPMENT.md)　·　[反馈问题](https://github.com/noeyedeer001/YiYu/issues)

## 来源与许可

一隅基于 [DeskSill 1.2.0](https://github.com/mmmmiss/DeskSill/tree/e91baf50637e7614e2cfc307593bb86017b75341) 二次开发。感谢 DeskSill Contributors 提供工作台、编辑器和插件基础。一隅重新设计了首页与系统计时交互，加入可保存的布局、昼夜换景、专注周报和本地音频合成。

代码遵循 [MIT 许可](LICENSE)。壁纸、音频与图标的来源见[素材说明](ASSETS-LICENSE.md)。
