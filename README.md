# T3 Herdr Plus

[herdr-t3](https://github.com/JinJieBeWater/herdr-t3) with **Git** and **OpenSpec** surfaces in the right panel.

## What differs from herdr-t3

- **Git surface:** right panel, `+`, **Git** (or `G`). It shows the `git-panel` mod.
- **OpenSpec surface:** right panel, `+`, **OpenSpec** (or `O`). It lists the changes (active and archived) and specs
  of the folder the tab works in. Picking one opens its `proposal.md` or `spec.md`, rendered, in an editor pane.
  On another machine it needs OpenSpec 2 there.
- **Windows keys:** `Ctrl+Alt` versions of the shortcuts that need the Windows key. `Ctrl+1-9` and `Ctrl+Tab` are left alone.
- **Layout name:** `t3-herdr-plus`.

## Install

Needs Herdr 0.1.19 or newer, PowerShell 7 and Git for Windows.

```powershell
pwsh -File install.ps1
```

This repo is the source. The script copies `layouts/` and `mods/` over the copies in the Herdr home,
so make changes here and run it again. It only adds missing keys to `keys.json`.

## Credits

Apache-2.0 (`LICENSE`).

- Layout and `t3-*` mods: [JinJieBeWater/herdr-t3](https://github.com/JinJieBeWater/herdr-t3), commit c329f3a, modified.
- `git-panel`, `git-diff`, `file-editor`: [stefanoginella/herdr-powertools](https://github.com/stefanoginella/herdr-powertools) (`NOTICE.herdr-powertools`).
- `openspec-panel`: ported from the `openspec-changes` mod of the rotom layout.
