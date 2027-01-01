<div align="center">

<img src="public/icon.png" alt="YiYu · 一隅" width="84">

<h1>YiYu · 一隅</h1>

<h3>A quiet corner of your Windows desktop</h3>

Pick one task. Give it 25 minutes. Save a thought as you read.<br>
At the end of the week, see where your time went.

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip"><strong>Download for Windows x64 ↓</strong></a> &nbsp; · &nbsp; <a href="https://noeyedeer001.github.io/YiYu/"><strong>Live demo (Chinese) ↗</strong></a> &nbsp; · &nbsp; <a href="docs/GUIDE.md">Guide (ZH)</a> &nbsp; · &nbsp; <a href="README.md">简体中文</a>
</p>

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/latest"><img src="https://img.shields.io/github/v/release/noeyedeer001/YiYu?label=Release&color=394e9a&style=flat" alt="Latest Release"></a>
  <a href="https://github.com/noeyedeer001/YiYu/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/noeyedeer001/YiYu/ci.yml?branch=main&label=CI&style=flat" alt="CI Status"></a>
  <img src="https://img.shields.io/badge/Windows-x64%20Portable-475569?style=flat" alt="Windows x64 Portable">
  <img src="https://img.shields.io/badge/Local--First-Markdown%20%2B%20SQLite-0f766e?style=flat" alt="Local-First">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/noeyedeer001/YiYu?label=License&color=475569&style=flat" alt="MIT License"></a>
</p>

<sub>Windows 10 / 11 · Chinese UI · Open source · No account · Core tools work offline</sub>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sill-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/sill-home.png">
  <img src="docs/assets/sill-home.png" alt="YiYu workbench showing an evening study window, tasks, and recent notes" width="100%">
</picture>

<p><sub>Light &amp; dark previews adapt to your system theme · The application UI is currently in Simplified Chinese.</sub></p>

</div>

[Try the web timer](https://noeyedeer001.github.io/YiYu/) or [explore a sample weekly review](https://noeyedeer001.github.io/YiYu/#review). The demo uses illustrative data and never opens your desktop workspace.

<details>
<summary>11-second screenshot tour · Tasks, focus, notes and review</summary>

![Planning a task through reviewing the week](docs/assets/tour.gif)

</details>

## What YiYu adds

Built on the workbench, editors and plugin system of [DeskSill 1.2.0](https://github.com/mmmmiss/DeskSill/tree/e91baf50637e7614e2cfc307593bb86017b75341), YiYu brings a customizable home desk, scheduled day and night scenes, revised desktop timer controls, locally synthesized audio, guided migration and weekly reviews you can save as Markdown notes.

## Visual Tour

### Immersive Focus & Floating Mini Timer

Pick a task right above the clock and start focusing. Press <kbd>Esc</kbd> anytime to return to your desk while the monotonic clock keeps ticking accurately in the background, or keep the compact floating timer pinned above other apps:

<p>
  <img src="docs/assets/sill-focus.jpg" alt="Full-screen study room focus mode with cherry blossom courtyard scene" width="100%">
</p>

<div align="center">
  <img src="docs/assets/sill-mini.png" width="300" alt="YiYu floating mini timer showing 24:57">
</div>


> **Screen sharing in v1.4.0** · Window titles and tray tooltips omit task names. The main view, immersive view and floating timer can still show them. Check what you are sharing and hide the mini window first.
>
> **On main, not in the v1.4.0 download** · In the main window, select the crossed-eye icon or press Ctrl + Shift + H to show only the timer and remove task details from mini-window updates. This is a display mode, not a lock.

### Weekly Review & Knowledge Workspace

Compare your current week fairly against the exact same weekdays last week, and save a Markdown review snapshot in one click.

<p>
  <img src="docs/assets/sill-report.png" alt="Weekly focus report comparing daily minutes with the previous week" width="100%">
</p>

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center"><strong>Bidirectional Markdown Notes</strong></p>
      <a href="docs/assets/yiyu-notes.png"><img src="docs/assets/yiyu-notes.png" alt="Markdown notes with backlinks" width="100%"></a>
    </td>
    <td width="50%" valign="top">
      <p align="center"><strong>Mind Map &amp; Markdown Bridge</strong></p>
      <a href="docs/assets/yiyu-mindmap.png"><img src="docs/assets/yiyu-mindmap.png" alt="Mind map canvas" width="100%"></a>
    </td>
  </tr>
</table>

<details>
<summary>Layout presets, scene scheduling and audio</summary>

### Custom Layout & Day/Night Schedule

<table>
  <tr>
    <td width="50%" valign="top">
      <p align="center"><strong>Dashboard Layout Editor</strong></p>
      <a href="docs/assets/sill-layout.png"><img src="docs/assets/sill-layout.png" alt="Layout editor" width="100%"></a>
    </td>
    <td width="50%" valign="top">
      <p align="center"><strong>Automatic Day/Night Scenes</strong></p>
      <a href="docs/assets/sill-schedule.png"><img src="docs/assets/sill-schedule.png" alt="Day/night scene schedule" width="100%"></a>
    </td>
  </tr>
</table>

Choose from six 4K study scenes, seven locally synthesized music loops and six ambient sounds.

</details>

### Local data and optional AI tools

Notes are Markdown files, diagrams are JSON and focus records are kept in SQLite. The plugin workshop creates a prompt locally. Copy it into an AI tool of your choice, then review and paste the generated plugin back into YiYu. There is no bundled language model. Connectivity depends on your chosen tool. Keep sensitive content out of prompts.

## Getting Started

1. **Download**: [YiYu-1.4.0-windows-x64.zip](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip) (~100 MB, portable) and optional [SHA256SUMS.txt](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/SHA256SUMS.txt) from [Releases](https://github.com/noeyedeer001/YiYu/releases).
2. **Extract & launch**: Extract the archive to a writable folder and run `一隅.exe`. The download is unsigned. Check its source and SHA-256 digest before use.
3. **Portable storage**: Workspace files live in `SillData/` and preferences in `SillProfile/` next to the executable. Quit from the system tray before moving or upgrading.

## Development

[Plugin SDK](PLUGIN-DEVELOPMENT.md) · [Changelog](CHANGELOG.md) · [Demo source](docs/site/index.html)

Built with Electron 34, React 19, TypeScript, Tailwind CSS, Tiptap, React Flow, `sql.js`, and Vitest. Recommended environment: **Windows x64 and Node.js 24**.

```powershell
npm ci
npm run dev            # Synthesizes audio locally and launches dev mode
npm run typecheck
npm test
npm run dist:portable
```

## Attribution & License

Derived from [DeskSill 1.2.0](https://github.com/mmmmiss/DeskSill/tree/e91baf50637e7614e2cfc307593bb86017b75341). Many thanks to the DeskSill Contributors for the workbench, editor, and plugin architecture. YiYu redesigns the home desk and system timer experience and adds customizable layouts, day/night scene scheduling, weekly focus reports, and procedural local audio synthesis.

Licensed under the [MIT License](LICENSE). See [ASSETS-LICENSE.md](ASSETS-LICENSE.md) for asset provenance and [SECURITY.md](SECURITY.md) for security reporting.
