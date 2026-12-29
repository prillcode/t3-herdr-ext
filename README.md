# T3 Herdr Extended

[herdr-t3](https://github.com/JinJieBeWater/herdr-t3) with **Git** and **OpenSpec** surfaces in the right panel.

## What differs from herdr-t3

- **Git surface:** right panel, `+`, **Git** (or `G`). It shows the `git-panel` mod.
- **OpenSpec surface:** right panel, `+`, **OpenSpec** (or `O`). It lists the changes (active and archived) and specs
  of the folder the tab works in. Picking one opens its `proposal.md` or `spec.md`, rendered, in an editor pane.
  On another machine it needs OpenSpec 2 there.
- **Machine login links:** when a remote machine needs login, its Spaces heading, the New space machine picker and
  its offline project rows show a clickable **needs login** link. It runs `hc machine login <name>` in a visible
  local shell, or opens a local split, tab or space for it.
- **Shortcuts by system:** see [Shortcuts](#shortcuts).
- **Names:** shown as **T3 Herdr Extended**; the files, repository and `layout.switch` name are `t3-herdr-ext`.

## Install

Needs Herdr 0.1.19 or newer. Start Herdr once before installing.

### Windows

Also needs PowerShell 7 and Git for Windows.

```powershell
pwsh -File install.ps1
```

### Linux and macOS

Also needs `bash`, `python3` and Git, with `herdr-app` on your `PATH`.

```bash
bash install.sh
```

### Either way

This repo is the source. The script copies `layouts/` and `mods/` over the copies in the Herdr home
(`~/.config/herdr-app`, or `$HERDR_APP_HOME`), so make changes here and run it again. It only adds missing
keys to `keys.json`, and keeps the previous file as `keys.json.bak-t3-herdr-ext`.

## Shortcuts

`keys.json` writes `cmd` for Command on macOS, the Windows key on Windows and Super on Linux.

| System | What the script adds |
|---|---|
| Windows, Linux | All of `keys.json`: the `cmd` shortcuts and `Ctrl+Alt` versions of them, since the system usually keeps the Windows or Super key. `Ctrl+Alt+Shift+1-9` switches space; `Ctrl+1-9` and `Ctrl+Tab` are left alone. |
| macOS | The `cmd` shortcuts, `Ctrl+1-9` to switch space and `Ctrl+Tab` / `Ctrl+Shift+Tab` to switch tab. No `Ctrl+Alt` ones. |

Some Linux desktops keep `Ctrl+Alt` combinations for themselves (often `Ctrl+Alt+L` to lock the screen). Rebind
those in `keys.json` if one doesn't reach Herdr.

See [RECIPE.md](RECIPE.md) for what the layout looks like and does, and how to build it.

## Credits

Apache-2.0 (`LICENSE`).

- Layout and `t3-*` mods: [JinJieBeWater/herdr-t3](https://github.com/JinJieBeWater/herdr-t3), commit c329f3a, modified.
- `git-panel`, `git-diff`, `file-editor`: [stefanoginella/herdr-powertools](https://github.com/stefanoginella/herdr-powertools) (`NOTICE.herdr-powertools`).
- `openspec-panel`: ported from the `openspec-changes` mod of the rotom layout.
