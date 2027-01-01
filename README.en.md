<div align="center">
<img src="public/icon.png" alt="YiYu" width="80">

# YiYu · 一隅

A quiet corner of your Windows desktop for focused work, Markdown notes and weekly reviews.

[Windows x64 download](https://github.com/noeyedeer001/YiYu/releases/latest) · [简体中文](README.md)

</div>

![YiYu dashboard with a reading task and evening scene](docs/assets/sill-home.png)

YiYu is a local-first desktop app. The interface is in Simplified Chinese. No account is needed for the core workflow.

## Try one session

1. Download `YiYu-1.4.0-windows-x64.zip` from Releases. Extract the archive to a writable folder and run `一隅.exe`. This build is unsigned.
2. Add a task and press Enter. Pick it from the selector above the clock, then click **开始专注**. Press Esc to return to the dashboard while the clock keeps running.
3. Open **周报** to compare saved sessions with the same days last week. Choose **存为笔记** to save a Markdown review.

![Focus mode with a quiet garden scene](docs/assets/sill-focus.png)

Use **布局** to rearrange cards, or switch between balanced, focus and writing presets. The scene changes at 07:00 and 19:00 local time by default. Manual changes last until the next scheduled transition.

## Storage and development

Portable builds store the workspace in `SillData` and preferences in `SillProfile` alongside the executable. Quit from the system tray before moving both folders. A custom workspace must be copied separately.

On Windows x64 with Node.js 24 and npm, run `npm ci`, then `npm run dev`. Run `npm run typecheck` and `npm test` before building with `npm run dist:portable`. The build synthesizes its own audio locally.

Derived from [DeskSill 1.2.0](https://github.com/mmmmiss/DeskSill/tree/e91baf50637e7614e2cfc307593bb86017b75341). Thanks to the DeskSill Contributors. See the [MIT license](LICENSE) and [asset notes](ASSETS-LICENSE.md).
