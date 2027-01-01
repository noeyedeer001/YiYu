# 参与一隅开发

建议使用 Windows x64、Node.js 24 和 npm。请在独立的测试工作区验证改动，避免使用个人笔记做测试数据。

```powershell
npm ci
npm run dev
```

启动开发环境与完整构建前会自动合成声音。修改合成逻辑后可执行 `npm run generate-audio`。修改 `scripts/mark.mjs` 后执行 `npm run generate-icons` 更新图标。

## 目录

| 路径 | 职责 |
| --- | --- |
| `electron/` | 窗口、托盘、本地数据库、工作区与进程通信 |
| `src/core/` | 卡片布局、昼夜时间与周报计算 |
| `src/modules/` | 工作台、专注、笔记和其他界面 |
| `src/store/` | 状态、计时与声音控制 |
| `tests/` | 逻辑、数据迁移与回归测试 |

## 提交前验证

```powershell
npm run typecheck
npm test
npm run dist:portable
```

成品位于 `release/`。如需验证打包后的界面，可在仓库根目录按顺序运行以下命令。测试会在 `release/smoke/` 新建独立工作区，第二次启动验证布局和换景设置。

```powershell
.\node_modules\electron\dist\electron.exe scripts/smoke.cjs --packed | Out-String
.\node_modules\electron\dist\electron.exe scripts/smoke.cjs --packed --verify | Out-String
Get-Content (Join-Path (Get-Content release/smoke/latest.txt) smoke.log)
```

测试使用隐藏窗口，不执行系统级全屏、置顶和勿扰操作。首次运行会把打包媒体复制到开发版 Electron 的 resources/media，替换媒体后应同步更新这份副本。

请在 PR 中说明改动、验证方式和已知限制。界面改动请附脱敏截图，涉及时间边界或数据迁移时请补充测试。提交前确认未包含个人工作区和未获授权的素材。

插件接口与示例见[插件开发指南](PLUGIN-DEVELOPMENT.md)。
