<!-- modjolt:generated start -->

# microsoft/vscode: A window.commandCenterWidth setting: the width in pixels of the command…

**Author not named**

A community mod. Not reviewed by ModJolt. Not endorsed by vscode.

A window.commandCenterWidth setting: the width in pixels of the command launcher in the title bar, so a long window title fits (vscode#174616)

![Two VS Code title bars with the same long window title. Above, the default command launcher is too narrow and the title is cut at both ends. Below, with window.commandCenterWidth set to 800, the launc](evidence/command-center-width.png)

_Two VS Code title bars with the same long window title. Above, the default command launcher is too narrow and the title is cut at both ends. Below, with window.commandCenterWidth set to 800, the launc (mod content `a0050631522b`, 2026-12-19)._

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `b0a88f1ae0e7` (from tag `1.151.0`), mod content `a0050631522b`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: stock passed, wide passed, narrow passed, live passed. Date: 2026-12-19. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 24.22.3.

## What it does and does not do

It changes these files of microsoft/vscode at commit `b0a88f1ae0e7` (from tag `1.151.0`):

- `src/vs/workbench/browser/parts/titlebar/media/titlebarpart.css`
- `src/vs/workbench/browser/parts/titlebar/titlebarPart.ts`
- `src/vs/workbench/browser/workbench.contribution.ts`

| Check | What it shows | Command |
|---|---|---|
| `stock` | guard: passed with and without the mod | `node .apex/mods/command-center-width/checks/commandcenter.mjs stock` |
| `wide` | proof: failed without the mod, passed with it | `node .apex/mods/command-center-width/checks/commandcenter.mjs wide` |
| `narrow` | proof: failed without the mod, passed with it | `node .apex/mods/command-center-width/checks/commandcenter.mjs narrow` |
| `live` | proof: failed without the mod, passed with it | `node .apex/mods/command-center-width/checks/commandcenter.mjs live` |

It does not touch your existing copies of vscode or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [microsoft/vscode](https://github.com/microsoft/vscode), MIT; its licence file: [UPSTREAM-LICENSE.txt](UPSTREAM-LICENSE.txt) (`LICENSE.txt`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- Independent of the microsoft/vscode project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
