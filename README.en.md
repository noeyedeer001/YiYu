<div align="center">

<img src="public/icon.png" alt="YiYu · 一隅" width="84">

<h1>YiYu · 一隅</h1>

<h3>A quiet corner of your Windows desktop</h3>

<p>
  A local-first focus workbench for Windows<br>
  bringing immersive timers, tasks, bidirectional Markdown notes, mind maps, and weekly reviews into one calm offline space.
</p>

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/latest"><img src="https://img.shields.io/github/v/release/noeyedeer001/YiYu?label=Release&color=394e9a&style=flat" alt="Latest Release"></a>
  <a href="https://github.com/noeyedeer001/YiYu/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/noeyedeer001/YiYu/ci.yml?branch=main&label=CI&style=flat" alt="CI Status"></a>
  <img src="https://img.shields.io/badge/Windows-x64%20Portable-475569?style=flat" alt="Windows x64 Portable">
  <img src="https://img.shields.io/badge/Local--First-Markdown%20%2B%20SQLite-0f766e?style=flat" alt="Local-First">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/noeyedeer001/YiYu?label=License&color=475569&style=flat" alt="MIT License"></a>
</p>

<p>
  <a href="https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip"><strong>Download Windows x64 Portable (v1.4.0)</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="README.md">简体中文</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="docs/GUIDE.md">User Guide (ZH)</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="PLUGIN-DEVELOPMENT.md">Plugin SDK</a>
</p>

<p><sub>Free &amp; open source · No account · No tracking · 100% offline</sub></p>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/sill-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/sill-home.png">
  <img src="docs/assets/sill-home.png" alt="YiYu workbench showing an evening study window, tasks, and recent notes" width="100%">
</picture>

<p><sub>Light &amp; dark previews adapt to your system theme · The application UI is currently in Simplified Chinese.</sub></p>

</div>

<br>

## Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Calm, distraction-free focus</strong><br>
      Enter a full-bleed study window in one click with taskbar progress, tray badges, an always-on-top mini timer, and optional Windows per-app audio DND. Window titles and tray tooltips never expose your task title while screen-sharing.
    </td>
    <td width="50%" valign="top">
      <strong>100% local-first data</strong><br>
      No account required for the core workflow. Notes are plain <code>.md</code> files, diagrams are readable <code>.json</code>, and session stats live in local SQLite (<code>sql.js</code>). Export a full ZIP backup anytime or sync via Git.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Customizable desk &amp; day/night scenes</strong><br>
      Reorder, pair side-by-side, or hide any of the 7 dashboard cards, or pick from <em>Balanced</em>, <em>Focus</em>, and <em>Writing</em> presets. Scenes switch automatically at 07:00 and 19:00 local time (fully customizable).
    </td>
    <td width="50%" valign="top">
      <strong>Zero-dependency open audio &amp; plugins</strong><br>
      Ships with 6 curated 4K study wallpapers plus 7 ambient loops and 6 soundscapes synthesized deterministically at build time. Extend your desk with sandboxed offline plugins and the built-in AI prompt studio.
    </td>
  </tr>
</table>

<br>

## Visual Tour

### Immersive Focus & Floating Mini Timer

Pick a task right above the clock and start focusing. Press <kbd>Esc</kbd> anytime to return to your desk while the monotonic clock keeps ticking accurately in the background, or keep the compact floating timer pinned above other apps:

<p>
  <img src="docs/assets/sill-focus.jpg" alt="Full-screen study room focus mode with cherry blossom courtyard scene" width="100%">
</p>

<div align="center">
  <img src="docs/assets/sill-mini.png" width="300" alt="YiYu floating mini timer showing 24:57">
</div>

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

<br>

## Getting Started

1. **Download**: [YiYu-1.4.0-windows-x64.zip](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/YiYu-1.4.0-windows-x64.zip) (~100 MB, portable) and optional [SHA256SUMS.txt](https://github.com/noeyedeer001/YiYu/releases/download/v1.4.0/SHA256SUMS.txt) from [Releases](https://github.com/noeyedeer001/YiYu/releases).
2. **Extract & launch**: Extract the archive to a writable folder and run `一隅.exe`. This open-source build is unsigned; if Windows SmartScreen prompts, choose **More info → Run anyway**.
3. **Portable storage**: Workspace files live in `SillData/` and preferences in `SillProfile/` next to the executable. Quit from the system tray before moving or upgrading.

## Development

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
