# T3 Herdr Extended

A calm, T3 Code-like window for Herdr App that saves your attention as agents multiply, with your repository and your specs one panel away. The default Inbox keeps agents that need you as cards, folds busy ones into Working, and waits for you to Settle finished ones; new work brings them back. Lists offers Spaces + Agents instead. Slim tabs, framed panes and an Actions run button surround the work. The right-hand space panel holds **Files**, **Git** (history graph, changes, commit) and **OpenSpec** (changes and specs); a diff or a file opens in a pane beside the terminals.

![T3 Herdr Extended](preview.png)

*In this picture the right panel is a screenshot; the sidebar and terminal are drawn, with made-up projects.*

Adapted from [Herdr T3](https://github.com/JinJieBeWater/herdr-t3) by JinJieBeWater (commit c329f3a, Apache-2.0); this brief is its recipe, changed for this layout. Git panel, diff and editor from [herdr-powertools](https://github.com/stefanoginella/herdr-powertools). The layout's internal name is `t3-herdr-ext`.

## What you see

### Window and surfaces

Built with Herdr's layout JSON and mod API, in T3 Code's proportions. The person's theme, layout UI font and window code font are kept.

| Part | Geometry and surface |
| --- | --- |
| Sidebar | 256 logical px, min 208, max 480; outer edge draggable; `chrome` |
| Brand / tabs / panel head | 40px high, window-drag regions |
| Sidebar footer | 44px |
| Spaces / Agents in Lists | Equal share, each at least 90px |
| Work area | `chrome`, including the gaps behind panes; 8px horizontal inset, 8px pane gaps and bottom inset |
| Pane | `background`, radius 8, 2px border also in `background`; framed even alone |
| Pane header | Always present outside Home, 28px, inside the pane |
| Space panel | Rightmost full-height column; initially hidden, 540 logical px by default, min 360px; no card: head and pages one `chrome` surface from the top to the window's bottom, set apart from work by the divider |
| Dividers | 1px `border` |

There is no title bar; terminal opacity is 0 and terminal padding `[8, 0]`. A pane's 2px focus border defaults to `background`, invisible without changing the terminal's size; setting the layout's `focus.color` to `accent` shows it. In a split, unfocused headers fade to 50% until hovered. The shipped `workspace-status` bar exists but is hidden.

### Sidebar frame

The brand bar leaves room for macOS's window buttons, then, as T3's sidebar trigger, a 28px button that hides the sidebar, then, 8 after it, the sidebar's one gap between icons, Herdr's app icon, as big as the sidebar button's icon, and a muted `Herdr` beside it, together a button that goes Home; it has one look, unlit at Home and on hover, and the name gives way whole when the bar is short. With the sidebar hidden the tab row starts at the same inset, so the toggle doesn't move; it is the icon alone and, as T3's collapsed sidebar, nothing else stands before the tabs: no brand. The row says nothing of the agents: their state is the sidebar's, and Herdr's own notice says when one needs the person. The brand bar has no mode button: `cmd-shift-l` switches Lists and Inbox. The traffic lights are moved to sit centred on this bar, and, as T3's, the sidebar is never narrower than this bar's row, so in a narrow window `Herdr` ends where the Inbox filter button's icon below does. The footer holds Herdr Settings and Clean up (trash) in that order, 32px icon buttons 4px apart. Clean up runs `t3-tabs.cleanup`, which opens its dialog. The free space shows Undo, and a downloaded update adds an `Update` pill.

### Inbox

Inbox is selected at first. Its top row has a search field that lists compact matching rows in place, then Filter by space, New space and New tab in…. The filter offers All spaces and non-Home spaces that have Inbox entries before applying the filter or are already selected. Below, Pinned and Active cards fill the top; Working, Snoozed and Settled are folded shelves anchored to the bottom, each with a count, joining the cards' scroll when space runs out. A folded shelf still shows the row in view. Settled holds put-away agents and pages with Show more. Its header has the label, count and fold chevron.

A card (78px with all three lines) shows the space and the state or time (Working with its duration, Needs you, Done, else age), the agent's title, and an optional branch ended by the program icon and a remote-machine mark. Viewed, needs-you and done titles are medium `foreground`, others `muted`; working cards sit at 70% until hovered or viewed. Settled and Snoozed entries are slim 36px rows whose time becomes Un-settle or Wake on hover; Snoozed rows show an `accent` alarm clock, and `Woke` is `blocked` text. Hovering a card or Agents row opens a details card at its right.

### Lists

Lists splits the sidebar into Spaces and Agents, each with a 32px heading aligned with the Inbox's top row. Spaces are 32px rows with a 16px mark and medium name, grouped by machine when there is more than one (an empty machine offers `New space here`). Unusual git facts show beside the name (`repo · branch ↑2 ↓1`; `main` and `master` left out), and worktrees nest under their repository with tree lines.

A machine reported as unable to keep agents running after logout has a warning in its heading, even while connected. Click it for Herdr's Add machine fix instructions; never run privileged commands automatically. A missing report shows no warning.

A machine that needs login shows a clickable `needs login` link in its heading. Clicking it runs `hc machine login <name>` in a visible local shell, or opens a local split, tab or space running it when no visible shell exists.

Agents are 36px rows with a program icon, time in state (`<1m`, `5m`, `3h`, `2d`) that becomes a pin on hover, and the status mark; viewed and attention-needing agents stand out. Sort by space or priority, Pinned a group in both. Sub-agents fold under their parent; blocked or failed ones stay visible.

### Tab bar

In Lists, the bar shows every tab of the space: 24px tabs, radius 6, 12px text, the active one on `foreground` 7% (hovered 4%), each with an icon that `×` covers on hover (as the panel head's tabs, one shared tab), the name and an end state slot that stays; middle-click closes as `×` does; crowded tabs shrink, then scroll.

In Inbox, the left side is a breadcrumb, space / parent / viewed agent (14px medium), the agent the sidebar lights. The right side holds compact tool tabs without state: panes hidden by zoom, the agent family's other tabs, tabs with no agent. Focus on a program keeps the agent in the breadcrumb, dimmed; clicking it returns.

A tab under Herdr's native zoom becomes a dashed group, one segment per pane. After the tabs sits one group of 28px buttons 4 apart: Lists' new-terminal `+`, Details (`square-menu`), and the closed panel's `panel-right` in the corner; on Windows and Linux, window buttons follow 8 apart. With the panel open, the panel and window buttons move to its head; the toggle stays on the same screen point, and the frame that opens or closes the panel already has Details where it ends up.

### Details

Details (`cmd-shift-b`) is a native popup under its button, 280 wide, up to 420 high, radius 16. It lists the locked computer name (folder path as tooltip); Open in, a split row for Finder or an installed T3 editor; the global Actions; and a Review row that stays unavailable (the Review extra is not part of this layout). Right-clicking the card picks which rows show. It works from the keyboard: opened by keys, its first control is ringed; ↑/↓ move between rows (not the computer's), ←/→ between a split's halves, and Escape closes it, back to its terminal.

### Panes and sub-agents

A pane header shows the program icon, a meaningful name (left out when it is just the program's name, or when the Inbox breadcrumb already says it), the folder, the sub-agent button, and split, zoom and close controls that appear on hover or keyboard focus. Pane headers show no right-end status mark of their own. The sub-agent button reads `3 ⌄` for live descendants, tinted `blocked` when one needs you, with the working mark before the count while any descendant is at work; it opens a 280px list of descendants in tree order with their status marks.

### Space panel

One right panel follows the space across its tabs; each space keeps its own surface tabs and open and maximized state. The head is a tab strip (a tab per file, at most one each of generic Files, Git and OpenSpec, then `+`, maximize, `panel-right`). `+` and the empty panel's "Open a surface" list **Files** (`F`), **Git** (`G`) and **OpenSpec** (`O`). Head and pages are one `chrome` surface. A ghost button or tab lights at `foreground` 4% hovered and 7% on, in every theme.

### Files

Drag a file or folder row into a terminal to paste its path without Enter. Herdr handles quoting, copying local files to remote terminals and rejecting unsupported drops; ordinary clicks and the Insert menu entry remain.

Files shows the space's folder on its machine, read-only: a full-width tree, or with a file open the content on the left and the tree in a resizable column on the right. It stays anchored to the space's project folder while terminals work in subfolders, follows the space's live terminal folder when the space started in local `~` or moved outside its saved folder (staying anchored to the new folder in its subfolders), and resets open file tabs, search and menus when the root changes. The file header has breadcrumbs (`›` opens one folder menu that moves through folders in place, Back on top, as T3's), the Open in split, and Preview/Code, Wrap and Tree toggles, their icons 14px as T3's file toolbar. Open in is T3's header split: 24 high, one `input` outline round the icon and the chevron with a full-height rule between them, no fill at rest, each half filling on its own when hovered; Actions' `▶ | ⌄` in a bar is the same control, while Details' split rows stay borderless, as T3's panel. The content is on the theme's `background`, the header and the tree's column on the panel's `chrome`, a faint rule where they meet, as T3's code beside its file tree. The tree has no chevrons: open and closed folder icons, Pierre file icons in theme colours, ignored entries dim. Search filters the same tree. Content is a Markdown preview, the native read-only `Editor`, or an image. Herdr colours code on the UI thread and a new editor starts at the top, so a file is coloured as it opens; in a larger file, text rewritten while it shows goes in plain and is coloured once it holds still, never once scrolled while plain; past a size limit it stays plain under an amber notice with **Highlight anyway**.

### Git

Reads the repository the focused terminal is in, and keeps showing it while a diff or editor pane has the focus. A 32px header reads `Git`, with the repository's name and fetch, pull and push icons; under it the branch button (opens a branch picker) and a **Graph / Refs** switch.

- **Graph:** commit history as a coloured lane graph, branch and tag pills, subject (full on hover), short SHA, author initials, age. The first row is `Uncommitted changes N`. Older pages load near the end.
- **Refs:** branches, stashes, remotes and tags in folding sections, with a filter.
- **Lower half:** the selected item's files with status letters and `+`/`-` counts, draggable split. For uncommitted work: stage, unstage and discard, a commit message box (`Cmd+Enter` on macOS, else `Ctrl+Enter`), a writer button that drafts the message with the Claude, Codex or Copilot CLI, and `Commit all N files`.
- Fetch prunes, pull is fast-forward only, push is never forced. GitHub and GitLab repositories show pull or merge request and check marks through `gh` or `glab`.

### OpenSpec

Lists the OpenSpec root above the folder the current tab works in (`openspec/config.yaml`, `openspec/changes` or `openspec/specs`), in a terminal-style list in the code font, 12.5px:

- A 28px line with the repository's name, and `@machine` for a remote one.
- A 30px row of two text tabs, `[ Changes 2 ]` in `accent` and `Specs 1` in `dim`, and a summary at the right (`1 active · 1 archived`, or `N specs`).
- 24px rows: `>` marks the picked one on `selected`; a change ends in `[active]` (`ansi2`) or `[archived]` (`dim`), active first by name, then archived newest first; a spec ends in its requirement count.
- A 24px footer of key hints: `↑↓ select`, `←→ tabs`, `↵ open`.

Click a row, or press Enter, to open the change's `proposal.md` or the spec's `spec.md` rendered in the tab's editor pane; a file already open keeps its view. A missing file shows a toast. Empty states: `Reading OpenSpec…`, `No OpenSpec root found.`, `No changes.`, `No specs.`. It reads only while shown, at once when the folder changes, then every 3s here and 30s on another machine while Herdr is the active app.

### Diff and editor panes

A click on a file in Git splits a **diff** pane beside the terminal: file list, unified or side by side, whole-file view, per-file viewed marks, hunk stage and unstage for uncommitted work, and a file's history. With the pane focused: `J`/`K` next and previous file, `V` viewed, `S` side by side, `W` whole file, `O` editor, `H` history, `B` back.

The **editor** pane (from Git, the diff or OpenSpec) has a strip of file tabs, a second side by split, find and replace, line wrap, a rendered preview for Markdown and other documents, marks for lines changed since the last commit, and a **Save** button. Nothing is written until Save, and a save is refused if the file changed on disk. Unsaved text survives closing the pane and restarts.

### Popups, dialogs and Home

New and Go to are top-centred popups, 576px wide with a 16px radius and a footer of keycaps. New and Go to use 48px two-line rows. The Actions editor and confirmations are 512px, radius 16; a confirmation's action is red text on a raised button, after Cancel.

Home's default page: centred Next agent, Go to and New tab buttons with keycaps, no names or counts. A Home of one mod is the whole right side up to the window's top, in Home's own colour with no frame: a 40px Home row over it holds, with the sidebar hidden, the toggle, the Home button and the Undo notice on a `chrome` pill. A Terminal or split Home is one framed pane without a header, under a tab row with no panel toggle that folds from 40 to 8px unless it must hold window buttons or the hidden sidebar's controls.

## How it behaves

### Names and status marks

Cards, Agents rows, tabs and headers use one naming rule: Pi's `pi.session` while Pi runs; for a lone top-level agent (no live agent ancestor), an explicitly named tab before a meaningful terminal title; when two or more top-level agents share a tab, each meaningful terminal title before the named tab, so agents with telling titles stay distinct while unnamed peers keep the tab name; else the program name. Only that program's decorations come off (Pi's `π - … - <folder>`, OpenCode's `OC | `). Titles that are only a path, `user@host`, the program or the folder are rejected, as are agent-decorated leftovers on a terminal no longer running an agent. Sub-agents don't inherit their tab's name. An unnamed tab reads as its agent, else its focused pane.

A parent's status rolls up its live descendants: any blocked or error first; then its own unread done; then working if it or a descendant works; else its own state. A sub-agent's own row shows an error as Failed with the same `!` in `ansi1`. A live terminal is an agent if it reports status or its program is marked agent; a command shell isn't, but agents started through one count. Working is a still dashed circle (Lucide `circle-dashed`) in `working`; blocked a rounded `!` on 15% `blocked`; done a 6px `done` dot (green `Done` in Inbox); idle a ring in Agents and nothing elsewhere.

Space marks are the Project's favicon, else the name's first letter in a name-hashed T3 colour.

### Inbox versus Lists

`cmd-shift-l` switches mode while the sidebar shows and, as T3's sidebar keys, does nothing while it is hidden. Both modes share names, pins and what Settle and Snooze mean; attention rules apply only with Inbox selected, visible or hidden:

| Rule | Inbox | Lists |
| --- | --- | --- |
| Settle / Snooze / Mark unread controls | Available under their eligibility rules | Absent; Settle key does nothing |
| Snoozed working agent | Hidden in Snoozed and from working count | Still working in its existing row/order |
| Settled/snoozed unread done | Suppressed | Suppressed |
| Close viewed agent's whole tab / last pane | Home | Space's last-viewed tab |
| Agent navigation | Drawn rows; folded shelves only viewed row | All groups, including folded |
| Space filter | Can widen when a hidden agent is brought into view | Left alone |
| Tab bar | Agent breadcrumb + family/tools, no tool status | All space tabs with status |

Failure anywhere in a snoozed tree, or a new turn given in view, ends Snooze in both modes, even before Inbox has first started. A new busy or blocked state, or a finished turn, after Settle makes the label lapse everywhere at once.

### Settle, pins and Undo

Active sorts blocked agents first, then by when work returned to the person; the shelves sort by time. Looking at a card never reorders it; clicking runs `agent.focus` without zooming a split.

Settle is always explicit: hover a finished card (pinned ones too) for `✓ Settle`, or press `cmd-shift-s` on the viewed agent. It removes the pin, writes a terminal label and moves the agent to Settled; new work brings it back on its own. Un-settle, the Settle key again, or dragging it out returns it to the top of Active.

Pins are one hand-made order shared with Agents; pinning ends Snooze. Settle, Snooze and Unpin show `Settled, ⇧⌘Z to undo` (and the like; plain `Undo` with no key bound) in the footer for 5s; Undo restores position, labels and pin. `cmd-z` stays the terminal's; Undo's key is `cmd-shift-z`.

Dragging a card or slim row previews its result on a badge (Pin, Unpin, Settle, Un-settle, Wake); Esc cancels. Pressing Settle or Un-settle and sweeping across rows acts on the whole run. Rows slide and fade when order changes.

### Snooze

Any card that doesn't need the person offers a clock before Settle: In 1 hour, In 3 hours, This evening, Tomorrow, Next week, or Custom (a date and time, or a duration). The agent waits in Snoozed, wakes where it was (at the top of Active if a run finished meanwhile) and carries `Woke` until viewed with Inbox selected. A permission prompt shows it as Needs you meanwhile. Failure in its tree, a new turn in view, Wake, pin or Settle ends it.

### Viewed rows and mod cards

The viewed row stays visible through folds and beyond the Settled page; a sub-agent without a row lights its nearest listed ancestor. Bringing a filtered-out agent into view widens the Inbox filter to all spaces.

A pane mod gets its own card only by opting in with `shared("<mod>.program") = { icon, tint, name, inbox: true }`, with its title in `<mod>.titles` and state in `<mod>.status`. Its card belongs to the space, lights only on its own focus, and Settle closes its pane instead of shelving it. Nothing in Home gets a card.

### Tabs, navigation and closing

Clicking a tab selects it, double-click renames, right-click opens its menu, dragging reorders (in Inbox only tabs without agents). Clicking the Inbox breadcrumb's space opens its menu (`280` wide, `10` scrollable rows below pinned New tab) with New tab (`t3-tabs.new:<space>`) and the current space's agents (with nested sub-agents) and non-agent terminal panes; right-clicking an item opens its agent or pane menu, and the pointer's `×` or `ctrl-d` on a row closes that pane through the usual confirmation. A no-agent tab entered from the strip keeps the space's last agent dimmed in the breadcrumb; after a new tab, the breadcrumb shows only the space until another agent is viewed: every way of opening a tab (`cmd-t`, Lists' `+`, New, a menu's New tab) runs `t3-tabs.new`.

Agent next/previous walks the selected mode's rows without wrapping; tab next/previous wraps through the displayed tabs. Closing the viewed agent's whole tab or last pane lands on Home in Inbox, on the space's last-viewed tab in Lists; background closes never navigate. Every layout close asks `hc get` first and closes at once only when the terminal holds its own shell; otherwise it asks `Close terminal "<name>"?` (`This stops the running process and clears its history.`).

The close confirmation covers the terminals and space consequence shown. Ask again if that scope grows before the user confirms.

Keep menu actions and keyboard selections attached to the command and terminal, pane or tab instance shown. If the target disappears, discard the action. Settle by shortcut reads the agent in focus on that keypress.

Context menus don't select or switch what was right-clicked; impossible items are left out, and groups go destination, state, names and copies, worktrees, ending:

| Target | Available actions |
| --- | --- |
| Agent, including breadcrumb parent/sub-agent row | Pin/Unpin for top-level; in Inbox Settle/Un-settle when tree not busy, Snooze/Wake when eligible, Mark unread when tree is idle with `turn > 0`; Rename (or Rename tab when sharing a tab with another top-level agent) for top-level agents not named by `pi.session`, Rename pane instead once the pane has a name; Copy address; Send back to parent; Close pane |
| Space, including group/breadcrumb/filter row | New tab; Rename; Copy current path; New/Open worktree in repository; Remove worktree in linked worktree (`ansi1`); Close |
| Synthetic unopened checkout | Open, Copy path |
| Connected/rebuilt machine | New space here, Connect |
| Tab | New tab, Rename, Close |
| Terminal/pane header/zoom segment/mod card | Split right/down, Zoom pane/Unzoom pane; Rename pane; Copy address for terminal; right-click to program or back; Send back; Close pane |

### Spaces and Agents

Clicking a space switches to it; dragging reorders it within its machine (`space.move`), a checkout with its expanded worktrees. With a checkout closed, two or more worktrees gather under a dim synthetic checkout that opens it on click. Clicking a top-level agent runs `agent.focus`; a sub-agent row peeks. Pins are the Inbox's; Lists has no Settled group and only hides unread done.

### Go to, New, Clean up and Actions

Go to (`cmd-p`) lists every pane, recent first, opening on the previous pane so `cmd-p`, Enter toggles back; Enter focuses across spaces, `ctrl-d` closes safely. New lists live spaces first (current first within the list) and then the Projects from `t3.projects` that aren't open. The always-on `t3-tabs` records Projects, and New shows one when its machine and folder have no live space. Pick a live space to open a tab at its current location. Pick a Project to reopen its folder on the original machine with `space.new`, keeping its explicit name. The platform modifier plus `1…9` picks rows. The footer creates a space, asking which machine when there are several. A machine that needs login shows the same clickable `needs login` link in the New space machine picker and on its offline project rows; clicking it closes the popup and starts the login.

**Clean up** (`t3-tabs.cleanup`) opens a dialog that is also the confirmation, without leaving Inbox. Core-confirmed settled agents and non-agent shells at their prompts outside the current tab fold into one block giving their count and the spaces they empty, opened to list names by space; **Close** ends them, rechecking each and closing spaces emptied this way. Each program left behind, a non-agent terminal still running in a space where no agent is at work and that you're not in, is a card with its space, machine and foreground process: clicking goes there; its `Stop`, a word rather than an `×` because it doesn't ask, or `ctrl-d` on it, stops it at once. A program in a working space is in use and isn't listed. Counts and the spaces that close follow what's still live. The footer says what's skipped: the tab you're on, and programs in the space you're in. With neither, show a toast.

Actions are global. `▶` reruns the last action, its menu runs another and makes it primary, and a gear edits. An action has a Name, a Command, an optional Folder and icon, and Run in (Tab, Right or Down: a new tab or a split) via `terminal.open { argv: ["sh", "-c", command], name, place, folder? }`; the shell stays after it ends. Without a Folder it runs in the focused terminal's cwd, else the space folder.

### Home and layout options

Putting away the viewed agent (Settle, Snooze, drag, sweep) goes Home by default, leaving the next choice to the person; a layout option can make it walk to the next card instead. Closing a viewed agent's whole tab still lands Home. `cmd-shift-h` or the brand bar's mark goes Home.

Home is one local hidden space, in no Project, shared across machines, created on demand, found only by its remembered id or the exact name `Home\u200b`, and left out of every list. It holds one mod (`t3-home` by default) or a shell; if that shell starts an agent, the space becomes an ordinary one in place and the next Home is fresh.

The layout has no settings window of its own. Its two preferences are `options` in the layout JSON, shown in Herdr's Settings › Look and read with `layoutOptions()`; Inbox or Lists is not one, as `cmd-shift-l` changes it:

| Option | Choices and effect |
| --- | --- |
| After putting away (`after_away`) | Home (default), Next card; applies to Settle/Snooze/drag/sweep, not closing |
| Home shows (`home`) | Default (`t3-home`), Terminal. A change replaces Home at once |

### Keyboard and focus

Every control is a Tab stop clicked by Enter or Space, with a 2px inset `accent` focus ring; hover-only controls show under keyboard focus too. The terminal keeps Tab: `pane.go` to a focusable sidebar enters keyboard mode, which ends within 500ms of leaving the chrome. A plain chrome click never takes the terminal's keyboard, and close, crash or restart never leaves keyboard mode held by nobody.

| Key (`keys.json`) | Command / behavior |
| --- | --- |
| `cmd-b` | `t3-tabs.toggle-sidebar` |
| `cmd-shift-l`, `ctrl-alt-l` | `t3-tabs.sidebar`, Lists ↔ Inbox |
| `cmd-shift-b`, `ctrl-alt-d` | `t3-tabs.details` |
| `cmd-alt-b`, `ctrl-alt-shift-b` | `t3-tabs.panel`, hide/restore the space panel |
| `cmd-shift-e`, `ctrl-alt-e` | `t3-tabs.files`, toggle Files |
| `cmd-shift-s`, `ctrl-alt-s` | `t3-tabs.settle`, viewed Inbox agent only |
| `cmd-shift-z`, `ctrl-alt-z` | `t3-tabs.undo`, while Undo is live |
| `cmd-p`, `ctrl-alt-p` | `mod.open:t3-picker` |
| `cmd-shift-r`, `ctrl-alt-r` | `t3-tabs.cleanup` |
| `cmd-]` / `cmd-[`, `ctrl-alt-.` / `ctrl-alt-,` | `t3-tabs.next` / `prev`, agents, no wrap |
| `cmd-w`, `ctrl-alt-shift-x` | `t3-tabs.close-tab` |
| `cmd-shift-w`, `ctrl-alt-x` | `t3-tabs.close-pane` |
| `cmd-shift-h`, `ctrl-alt-h` | `t3-tabs.home` |
| `cmd-t`, `ctrl-alt-c` | `t3-tabs.new` |
| `ctrl-alt-shift-1…9` | `t3-tabs.space:<n>`, spaces excluding Home |
| `cmd-alt-]` / `[`, `ctrl-alt-shift-]` / `[` | `t3-tabs.space-next` / `space-prev` |
| `cmd-1…9`, `ctrl-alt-1…9` | `t3-tabs.tab:<n>` |
| `cmd-shift-]` / `[`, `ctrl-alt-]` / `[` | `t3-tabs.tab-next` / `tab-prev`, wrap |

`cmd` is Command on macOS, the Windows key on Windows and Super on Linux; the `ctrl-alt` keys are for the last two, where the system usually takes that key. `Ctrl+1-9` and `Ctrl+Tab` are left to Herdr there. **On macOS**, leave the `ctrl-alt` keys out and add `ctrl-1…9` → `t3-tabs.space:<n>`, `ctrl-tab` → `t3-tabs.tab-next` and `ctrl-shift-tab` → `t3-tabs.tab-prev`.

In Files, `cmd-t` opens the panel's `+` menu and `cmd-w` closes the active surface tab, never the terminal. With a popup or dialog owning the keyboard, the close keys close the overlay.

## Built from

### Layout and mods

`layouts/t3-herdr-ext.json`, its preview `layouts/t3-herdr-ext.svg`, the `mods/` folders and `keys.json`. Node ids are unique, and these structural ids stay stable because layout code looks them up:

```text
root: row, background=canvas, terminal_menu=t3-menu
├─ sidebar: column [256, min208, max480], chrome
│  ├─ brand: t3-chrome [40]
│  ├─ sidebar-lists: stack, active=inbox
│  │  ├─ lists: column → spaces:t3-spaces / agents:t3-agents [equal, min90]
│  │  └─ inbox: t3-inbox
│  └─ sidebar-footer: t3-chrome {footer:true} [44]
├─ work: column, chrome
│  ├─ work-view: stack, active=work-away
│  │  ├─ work-away: column
│  │  │  ├─ tabs-row: row [40], nonresizable
│  │  │  │  ├─ tabs: t3-tabs [weight1]
│  │  │  │  ├─ tabs-end: t3-tabs {part:"end",block:"tabs-end"} [self-sized]
│  │  │  │  ├─ actions: t3-actions {block:"actions",details:true} [self-sized]
│  │  │  │  ├─ window-end: t3-tabs {part:"window",block:"window-end"} [self-sized]
│  │  │  │  └─ tabs-end-inset: row [12]
│  │  │  ├─ work-body: row, padding[0,8], gap8
│  │  │  │  └─ work-main: stack, active=main
│  │  │  │     ├─ main: active tab, pane header=t3-pane [28, always, top]
│  │  │  │     └─ home-main: same active-tab pane frame, no header
│  │  │  └─ work-bottom-inset: row [8] → bar-measure:t3-tabs {part:"measure"}
│  │  └─ work-home: column (Home of one mod)
│  │     ├─ home-row: t3-tabs {part:"home"} [40], window drag
│  │     └─ home-surface: active tab, background, no frame or header
│  └─ status: workspace-status [28, hidden]
└─ panel: column [540,min360,hidden], chrome
   ├─ panel-head: t3-chrome {part:"panel"} [40], padding[0,12]
   ├─ panel-body: stack, active=panel-empty
   │  ├─ files: t3-files
   │  ├─ git: git-panel {bare:true}
   │  ├─ openspec: openspec-panel
   │  └─ panel-empty: t3-chrome {part:"surface-empty"}
floating root: tabs-keys:t3-tabs {part:"keys"}, bottom/end, visually empty
```

Sidebar, work and panel columns are `resizable:false` inside, keeping their outside dividers. `spaces` gets `{newMenu:"t3-new-menu"}`; `inbox` gets `{newMenu:"t3-new-menu",home:"t3-tabs.home",menu:"t3-menu"}`. `main` and `home-main` share the pane frame settings above. The floating `tabs-keys` copy owns commands, Home and per-space panel sync; other `t3-tabs` copies share navigation.

Mods in the layout: `t3-chrome`, `t3-spaces`, `t3-agents`, `t3-inbox`, `t3-tabs`, `t3-pane`, `t3-home`, `t3-files`, `t3-new-menu`, `t3-picker`, `t3-actions`, `t3-menu`, `git-panel`, `openspec-panel`, plus `git-diff` and `file-editor`, which are opened as panes and appear nowhere in the layout file. Keep the shipped `workspace-status`. UI icons are in each mod's own folder; a mod can't import outside its folder, so shared helpers are copied into each (`panel.js` and `surfaces.js` are identical in `t3-chrome`, `t3-tabs`, `t3-files` and `t3-actions`). A panel surface with its own slot is named in `OWN_SLOT` in those `panel.js` copies and in the menu in `t3-chrome/main.js`.

Panes are asked for through shared state: `file-editor.open` `{ tab, path, on, at, preview? }` and `git-diff.open` `{ tab, root, on, source, path, group, at }`, then `pane.focus` or `pane.split`.

### Herdr functions and programs

Mods use `spaces/panes/agents/terminals/focused/layout/settings/window/keys`, `run`, `openOverlay/closeOverlay`, `nextCommand`, `shared/setShared`, `exec`, `readTextFile/writeTextFile`, kit views, inputs, `Editor` and timers, passing `on` for remote machines; `herdr-app check`'s declarations define what exists. Commands run include `agent.focus`, `pane.focus`, `terminal.peek`, `terminal.paste`, `terminal.open`, `space.new`, `space.move`, native split, zoom and close, `terminal.park`, `layout.select/show/hide/resize` and `app.update`.

Programs run: `hc`; `git` (the panel writes only on your click); `sh`, `find`, `awk`, `base64`, `cp`; `open` / `xdg-open` / `explorer`. Git: `gh` or `glab`, and for commit messages `claude`, `codex` or `copilot`. Editor previews, when present: `python3`, `pdftoppm`, `soffice`, a Chromium browser. OpenSpec: `openspec` 2 or newer on another machine only; local folders are read directly.

## Watch out

- Hidden mods neither draw nor hear commands and start on first display. Keep always-on commands and Snooze timing in the floating `tabs-keys`; the selected mode's order keeps working while hidden, except Inbox's own order before it has ever started. Hold pending intent through model and remote-label lag, and report failed writes.
- Home's strict identity protects ordinary spaces: release Home's agent space in place, never move or delete its process. Native external closes can flash a neighbour; restart loses close history; native Home splits can't be blocked; zoom groups can't drag.
- Keep the confirmations: close and Clean up stop terminals and clear history and Remove worktree deletes. Actions run arbitrary `sh -c`. Write the traffic lights with an expected-content write of that one field; `layout.set` discards remembered layout state.
- A wrong icon path draws nothing and raises nothing; check runtime-built paths on screen. Opaque surfaces stand in for blur, scale and letter-spacing the host lacks; transparent popups still block input. Recover missing pointer leave and release; closing a popup must neither reopen it nor close the tab beneath.
- **Network and programs:** `gh`/`glab` read your pull requests and checks. The commit message writer sends the diff to that program's provider. Say so before installing.
- A read that waits for Herdr to be the active app leaves a panel just opened sitting on `Reading`: read a new folder at once and pause only the repeats.
- A mod's `fs` reads only inside the home folder, and a project can be anywhere: list local folders with `sh`.
- OpenSpec 1.x on a remote machine has no `list --all`; the panel says to update it.
- Git, OpenSpec and the editor bind no keys of their own in `keys.json`. With Git or OpenSpec focused, `cmd-w` acts as it does elsewhere. The editor saves by its button unless you add a `mod:file-editor` section.
- Review and the wallpaper Home of Herdr T3 are not included: `cmd-shift-g` does nothing.
- The mod names `git-panel`, `git-diff` and `file-editor` are also herdr-powertools'. If one is taken and you rename yours, rename it in the layout, in the other mods' `DIFF` and `EDITOR` constants, in the shared `*.open` keys and in `mods/<name>/` paths.
- `t3-chrome` fits the brand row only for a layout named `t3-herdr-ext`.
- Needs Herdr 0.1.19 or newer. Built and tried on Windows 11; Linux and macOS are untried.

## Done when

1. `herdr-app check` passes for every mod; `layout.switch {"name":"t3-herdr-ext"}` succeeds and `herdr-app status` shows no errors.
2. `+` lists Files, Git and OpenSpec, and `F`, `G`, `O` pick them. Switching spaces brings back each space's panel.
3. Git, in a repository: the graph and uncommitted files show; staging and committing from the panel works; a click on a file opens its diff beside the terminal.
4. OpenSpec, in a folder under an OpenSpec root: Changes lists active then archived, Specs lists requirement counts, and picking a change opens its proposal rendered. In a folder with none it says `No OpenSpec root found.`.
5. Inbox: Settle, Un-settle, Undo, new work, pins from both modes and drag behave as described; the Settle key does nothing in Lists.
6. The breadcrumb, sub-agents and zoom agree with the lit card and focus; closing tabs and panes lands where described and asks before stopping a program.
7. New, Go to, Clean up and Actions work as described, with their confirmations.

Passing checks don't replace seeing and using it. Report clicks and keys you couldn't try as unverified.
