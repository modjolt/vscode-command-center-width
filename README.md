# VS Code, with a width setting for the Command Center

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by Microsoft or the VS Code project.

![Two VS Code title bars with the same long window title. Above, the default command launcher is too narrow and the title is cut at both ends. Below, with window.commandCenterWidth set to 800, the launcher is wider and the whole title shows](images/command-center-width.png)

In [VS Code](https://github.com/microsoft/vscode) **1.151.0** the command launcher in the title bar (the Command Center) is at most 600 pixels wide, so a long window title, such as a full path, is cut. One setting sets its width:

```json
"window.commandCenterWidth": 800
```

[69 people asked for this](https://github.com/microsoft/vscode/issues/174616), in a request open since February 2023 (counted on 2026-12-20).

**Get it.** Code - OSS 1.151.0 with this mod, next to your VS Code (your settings and extensions are not touched). On Linux x64:

```bash
curl -fsSL https://github.com/modjolt/vscode-command-center-width/releases/download/v1/code-oss-command-center-width-linux-x64.tar.gz | tar xz && ./VSCode-linux-x64/code-oss
```

[All downloads](https://github.com/modjolt/vscode-command-center-width/releases/latest): Linux x64, macOS (Intel; on Apple silicon it runs through Rosetta 2) and Windows x64. It is Code - OSS, not Microsoft's build: no Microsoft branding, telemetry or extension marketplace.

**Asked for in** [vscode #174616](https://github.com/microsoft/vscode/issues/174616).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me microsoft/vscode with this exact mod: https://github.com/modjolt/vscode-command-center-width/tree/58d4a61d51299e35b2a9f1896af8e6af4fadc3fb/command-center-width and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the VS Code version the mod names. VS Code needs Node.js 24.22.3 and pnpm (corepack enable) on PATH before the install. After the install and before the import, run pnpm run build-fast once in that copy: it builds plain VS Code with VS Code's own command, outside ModJolt's isolation, and without it the import fails, because a first build writes files the isolation refuses. Then set the build command with modjolt config build 'mkdir -p .build/bin && corepack enable --install-directory .build/bin pnpm && PATH="$PWD/.build/bin:$PATH" node build/next/build-fast.ts'. Ask me to approve in a terminal where node -v prints v24.22.3. If the approval says the build folder could not be brought up to date, run pnpm run build-fast once more, with that Node.js, before the import. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `58d4a61d51299e35b2a9f1896af8e6af4fadc3fb`.

## What it does and does not do

**The setting.** `window.commandCenterWidth` is the launcher's width in pixels. A larger value shows more of a long window title (set with `window.title`); a smaller one leaves more room for the rest of the title bar. `0`, the default, keeps VS Code's width: 38% of the window, at most 600 pixels. It takes effect at once.

**Limits.** The launcher stays inside the middle part of the title bar, which VS Code gives at most 60% of the title bar's width, so on a narrow window a large value is capped there. The checks run VS Code in a browser; the desktop app uses the same title bar code, and its build is only started by the release workflow, not measured. It is a change to the source, so it works in a VS Code you build yourself (Code - OSS), not in the one downloaded from Microsoft. Code - OSS does not come set up for Microsoft's extension marketplace.

**Without ModJolt.** It is an ordinary patch. With Node.js 24.22.3 and pnpm:

```bash
git clone --depth 1 -b 1.151.0 https://github.com/microsoft/vscode.git vscode-command-center-app
cd vscode-command-center-app
curl -fsSL https://raw.githubusercontent.com/modjolt/vscode-command-center-width/main/command-center-width/patch.diff | git apply
pnpm install --frozen-lockfile
pnpm run build-fast
./scripts/code.sh
```

**Tests.** The checks start VS Code's own server and open a folder in Chrome, in a window 1600 pixels wide, with a long window title of fixed length. They measure the launcher and whether the title shows in full or is cut at its edges. Without the setting the launcher is 600 pixels wide, as before (a guard; the title is cut). With `860` it is 860 pixels wide and the whole title shows. With `300` it is 300 pixels wide. Changed while the window is open, to `820` and back to `0`, the width follows each time. VS Code's type check and its linter (oxlint) pass, and the sixteen other VS Code mods' checks still pass with this one.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-19, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-19. Code: VS Code 1.151.0, mod tree `58d4a61d51299e35b2a9f1896af8e6af4fadc3fb`. Evidence: `command-center-width/images/command-center-width.png` in that tree. Checks: `wide`, `narrow`, `live` and `stock`. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 24. Node.js 24.22.3 and pnpm. VS Code is large: about 5 GB on disk, and about 5 minutes to install and build on the Mac it was tested on. The download at the top needs neither Node.js nor ModJolt.

## Licence

Independent mod, not endorsed by Microsoft or the VS Code project; the code change follows VS Code's MIT licence ([UPSTREAM-LICENSE](command-center-width/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
