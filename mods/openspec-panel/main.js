// The space panel's OpenSpec surface: Changes (active and archived) and Specs of the folder the tab works in.
// Picking one opens its proposal.md or spec.md, rendered, in the tab's `file-editor` pane.
import { View, div } from "gpui-kit";
import { v_flex, h_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, focused, exec, readTextFile, theme, settings, home, run, setShared, layout, checking, nextCommand, notify, window as app } from "herdr";
import * as fs from "fs/promises";

const MOD = "openspec-panel", EDITOR = "file-editor";
const TABS = ["changes", "specs"];
// How often the folder shown is checked (TICK) and read again: here, and on another machine.
const TICK = 500, HERE_EVERY = 3000, THERE_EVERY = 30000;
const NO_ROOT = "No OpenSpec root found.";

const slash = (path) => String(path).replace(/\\/g, "/").replace(/\/+$/, "") || "/";
const under = (root) => (root === "/" ? "" : root);
const base = (path) => slash(path).split("/").filter(Boolean).pop() ?? "";
const idOf = (item) => item.name ?? item.id;

function parent(dir) {
  if (dir === "/" || /^[A-Za-z]:$/.test(dir)) return null;
  const at = dir.lastIndexOf("/");
  return at <= 0 ? null : dir.slice(0, at);
}

async function kind(path) {
  let found = false;
  try {
    found = await fs.exists(path);
  } catch {
    return null;
  }
  if (!found) return null;
  try {
    await fs.readdir(path);
    return "dir";
  } catch {
    return "file";
  }
}

async function directories(path) {
  try {
    return (await fs.readdir(path, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

// OpenSpec marks a root with openspec/config.yaml, openspec/specs or
// openspec/changes. Walk up from the folder, as the openspec CLI does.
async function localRoot(cwd) {
  const stop = slash(home());
  for (let dir = slash(cwd); ;) {
    const root = under(dir);
    if (await kind(`${root}/openspec`) === "dir"
      && ((await kind(`${root}/openspec/config.yaml`)) === "file"
        || (await kind(`${root}/openspec/changes`)) === "dir"
        || (await kind(`${root}/openspec/specs`)) === "dir")) return dir;
    if (dir === stop) return null;
    const up = parent(dir);
    if (!up) return null;
    dir = up;
  }
}

function sortedChanges(list) {
  const active = [], archived = [];
  for (const change of list) {
    if (!change?.name) continue;
    (change.archived ? archived : active).push({ name: change.name, archived: Boolean(change.archived) });
  }
  active.sort((a, b) => a.name.localeCompare(b.name));
  archived.sort((a, b) => b.name.localeCompare(a.name));
  return [...active, ...archived];
}

async function localScan(cwd) {
  const root = await localRoot(cwd);
  if (!root) throw new Error(NO_ROOT);
  const changes = `${under(root)}/openspec/changes`, specs = `${under(root)}/openspec/specs`;
  const [active, archived, ids] = await Promise.all([directories(changes), directories(`${changes}/archive`), directories(specs)]);
  const read = await Promise.all(ids.map(async (id) => {
    const text = await readTextFile(`${specs}/${id}/spec.md`).catch(() => null);
    return text === null ? null : { id, requirements: (text.match(/^###\s+Requirement:/gm) ?? []).length };
  }));
  return {
    root,
    changes: sortedChanges([
      ...active.filter((name) => name !== "archive").map((name) => ({ name, archived: false })),
      ...archived.map((name) => ({ name, archived: true })),
    ]),
    specs: read.filter(Boolean).sort((a, b) => a.id.localeCompare(b.id)),
  };
}

// A remote space's files are not directly readable here, so ask OpenSpec there.
async function remoteJson(args, cwd, on) {
  const result = await exec("openspec", args, { cwd, on });
  try {
    return JSON.parse(result.stdout);
  } catch {
    if (/unknown option/i.test(result.stderr ?? "")) throw new Error(`Update OpenSpec on ${on}: this version is too old.`);
    throw new Error(`OpenSpec did not return JSON on ${on}.`);
  }
}

async function remoteScan(cwd, on) {
  const changes = await remoteJson(["list", "--all", "--json"], cwd, on);
  if (!changes?.root) throw new Error(NO_ROOT);
  const specs = await remoteJson(["list", "--specs", "--json"], cwd, on);
  return {
    root: changes.root.path ?? cwd,
    changes: sortedChanges(changes.changes ?? []),
    specs: (specs.specs ?? [])
      .filter((spec) => spec?.id)
      .map((spec) => ({ id: spec.id, requirements: Number(spec.requirementCount) || 0 }))
      .sort((a, b) => a.id.localeCompare(b.id)),
  };
}

// A mod pane (the editor this opens) is in no folder: while one has the focus, the panel keeps the folder of the terminal
// that had it before, in that tab. As git-panel does.
const held = new Map();
function location() {
  const space = spaces().find((s) => s.active), f = focused();
  const pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  if (pane?.mod && held.has(pane.tab)) return held.get(pane.tab);
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  const at = { cwd: pane?.cwd || f?.cwd || terminalFolder(space, pane?.tab ?? f?.tab) || space?.folder || null, on };
  if (pane && !pane.mod) held.set(pane.tab, at);
  return at;
}
function terminalFolder(space, tab) {
  const all = panes().filter((p) => p.terminal && p.cwd), tabs = new Set((space?.tabs ?? []).map((t) => t.id));
  return (all.find((p) => p.tab === tab) ?? all.find((p) => tabs.has(p.tab)))?.cwd ?? null;
}

// Whether this mod is on screen: no block around it hidden, and every stack around it showing its way.
function visible() {
  const walk = (node, shown) => {
    if (!node || typeof node !== "object") return null;
    const here = shown && !node.hidden;
    if (node.content?.mod === MOD) return here;
    let found = null;
    for (const child of node.children ?? []) {
      const r = walk(child, here && (node.type !== "stack" || node.active === child.id));
      if (r) return true;
      if (r === false) found = false;
    }
    return found;
  };
  return walk(layout(), true) !== false;
}

export default class OpenSpecPanel extends View {
  init(_props, cx) {
    this.tab = "changes";
    this.at = { changes: 0, specs: 0 };
    this.key = null;
    this.data = null;
    this.error = null;
    this.loading = false;
    this.readAt = 0;
    // Not focused here: docked, it must not take the keyboard from the terminal.
    this.handle = cx.focus_handle();
    this.scroll = ScrollHandle.new();
    if (checking()) return;
    this.tick(cx);
    cx.timer.every(TICK, (cx) => this.tick(cx));
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        if (command === "refresh") this.load(cx);
        else if (command === "focus") this.handle.focus();
        cx.notify();
      }
    });
  }

  // Reads only while shown: a folder not read yet at once, even with Herdr in the background (the panel would otherwise
  // sit on "Reading"), and the same one again now and then while Herdr is the active app.
  tick(cx) {
    if (!visible()) return;
    const { cwd, on } = location();
    const due = app()?.active !== false && Date.now() - this.readAt >= (on ? THERE_EVERY : HERE_EVERY);
    if (JSON.stringify([on, cwd]) !== this.key || due) this.load(cx);
  }

  load(cx) {
    const { cwd, on } = location(), key = JSON.stringify([on, cwd]);
    if (key !== this.key) {
      this.key = key; this.on = on;
      this.data = null; this.error = null; this.loading = false;
      this.at = { changes: 0, specs: 0 };
      cx.notify();
    }
    this.readAt = Date.now();
    if (!cwd) { this.error = "No folder to read."; cx.notify(); return; }
    if (this.loading === key) return;
    this.loading = key;
    cx.spawn(async (cx) => {
      let data = null, error = null;
      try {
        data = on ? await remoteScan(cwd, on) : await localScan(cwd);
      } catch (e) {
        error = String(e?.message ?? e);
      }
      // The folder moved on while this read: its answer is nobody's.
      if (this.key !== key) return;
      this.loading = false;
      if (JSON.stringify([data, error]) === JSON.stringify([this.data, this.error])) return;
      this.keep(data);
      this.data = data; this.error = error;
      cx.notify();
    });
  }

  // The row picked on each tab stays picked when rows come and go around it.
  keep(data) {
    for (const tab of TABS) {
      const was = this.data?.[tab]?.[this.at[tab]], rows = data?.[tab] ?? [];
      const at = was ? rows.findIndex((row) => idOf(row) === idOf(was)) : -1;
      this.at[tab] = at >= 0 ? at : Math.max(0, Math.min(this.at[tab], rows.length - 1));
    }
  }

  rows() {
    return this.data?.[this.tab] ?? [];
  }

  switchTab(tab, cx) {
    if (this.tab === tab) return;
    this.tab = tab;
    if (this.rows().length) this.scroll.scroll_to_item(this.at[tab]);
    cx.notify();
  }

  select(index, cx) {
    this.at[this.tab] = index;
    this.scroll.scroll_to_item(index);
    cx.notify();
  }

  move(by, cx) {
    const count = this.rows().length;
    if (count) this.select((this.at[this.tab] + by + count) % count, cx);
  }

  // The file of row `index`, in the tab's editor pane, split in beside the focused pane if there is none.
  open(index, cx) {
    const item = this.rows()[index];
    if (!item || !this.data?.root) return;
    this.select(index, cx);
    const root = under(slash(this.data.root)), on = this.on;
    const name = this.tab === "changes" ? "proposal.md" : "spec.md";
    const path = this.tab === "changes"
      ? `${root}/openspec/changes/${item.archived ? "archive/" : ""}${item.name}/${name}`
      : `${root}/openspec/specs/${item.id}/${name}`;
    cx.spawn(async () => {
      // The editor would offer a missing file as a new one.
      if (await readTextFile(path, { on }).catch(() => null) === null) {
        notify({ title: `No ${name} in ${idOf(item)}`, level: "error" });
        return;
      }
      const f = focused(), tab = f?.tab;
      const here = panes().filter((p) => p.tab === tab), there = here.find((p) => p.mod === EDITOR);
      const beside = here.find((p) => p.pane === f?.pane) ?? here[0];
      if (!there && !beside) return;
      setShared(`${EDITOR}.open`, { tab, path, on, at: Date.now(), preview: true });
      if (there) run("pane.focus", { pane: there.pane });
      else run("pane.split", { pane: beside.pane, direction: "right", mod: EDITOR, props: { tab } });
    });
  }

  key_down(event, cx) {
    // A modified key is the app's, not the list's.
    if (event.keystroke !== event.key) return;
    const key = event.key;
    if (key === "left" || key === "right" || key === "tab") this.switchTab(this.tab === "changes" ? "specs" : "changes", cx);
    else if (key === "up") this.move(-1, cx);
    else if (key === "down") this.move(1, cx);
    else if (key === "home") { if (this.rows().length) this.select(0, cx); }
    else if (key === "end") { if (this.rows().length) this.select(this.rows().length - 1, cx); }
    else if (key === "enter") this.open(this.at[this.tab], cx);
    else return;
    cx.stop_propagation();
  }

  tabButton(t, label, tab, count) {
    const on = this.tab === tab;
    const text = count === null ? label : `${label} ${count}`;
    return h_flex()
      .id(`os-tab-${tab}`)
      .h_full()
      .items_center()
      .cursor_pointer()
      .on_click((_event, cx) => this.switchTab(tab, cx))
      .child(div().text_color(on ? t.accent : t.dim).child(on ? `[ ${text} ]` : `  ${text}  `));
  }

  row(t, index, name, right) {
    const on = index === this.at[this.tab];
    return h_flex()
      .id(`os-${this.tab}-${index}`)
      .h(24)
      .flex_none()
      .px(10)
      .gap(8)
      .items_center()
      .when(on, (el) => el.bg(t.selected))
      .when(!on, (el) => el.hover((s) => s.bg(t.hover)))
      .cursor_pointer()
      .on_click((_event, cx) => this.open(index, cx))
      .child(div().w(10).flex_none().text_color(on ? t.accent : t.dim).child(on ? ">" : " "))
      .child(div().flex_1().min_w(0).truncate().tooltip(name).child(name))
      .child(right);
  }

  notice(text, color) {
    return div().px(12).py(10).text_color(color).child(text);
  }

  render() {
    const t = theme();
    const mono = settings().font_family ?? "JetBrains Mono";
    const data = this.data, error = this.error, ready = Boolean(data);
    const changes = data?.changes ?? [];
    const specs = data?.specs ?? [];
    const rows = this.rows();
    const repo = base(data?.root ?? "") || "OpenSpec";
    const active = changes.filter((change) => !change.archived).length;
    const summary = this.tab === "changes" ? `${active} active · ${changes.length - active} archived` : `${specs.length} specs`;
    const right = (text, color, width) => div().w(width).flex_none().text_right().text_size(10.5).text_color(color).child(text);
    return v_flex()
      .id(MOD)
      .size_full()
      .min_h(0)
      .font_family(mono)
      .text_size(12.5)
      .text_color(t.foreground)
      .track_focus(this.handle)
      .on_mouse_down("left", () => this.handle.focus())
      .on_key_down((event, cx) => this.key_down(event, cx))
      .child(h_flex().h(28).flex_none().px(12).gap(8).items_center()
        .child(div().flex_1().min_w(0).truncate().child(repo))
        .when(Boolean(this.on), (el) => el.child(div().text_color(t.dim).child(`@${this.on}`))))
      .child(h_flex().h(30).flex_none().px(10).gap(16).items_center()
        .child(this.tabButton(t, "Changes", "changes", ready ? changes.length : null))
        .child(this.tabButton(t, "Specs", "specs", ready ? specs.length : null))
        .child(div().flex_1())
        .when(ready, (el) => el.child(div().text_size(10.5).text_color(t.dim).child(summary))))
      .child(div().h(1).flex_none().bg(t.border))
      .child(v_flex().id("os-list").flex_1().min_h(0).overflow_y_scrollbar().track_scroll(this.scroll).py(4)
        .when(!ready && !error, (el) => el.child(this.notice("Reading OpenSpec…", t.muted)))
        .when(Boolean(error), (el) => el.child(this.notice(error, error === NO_ROOT ? t.dim : t.blocked)))
        .when(ready && rows.length === 0, (el) => el.child(this.notice(this.tab === "changes" ? "No changes." : "No specs.", t.dim)))
        .children(rows.map((item, index) => this.tab === "changes"
          ? this.row(t, index, item.name, right(item.archived ? "[archived]" : "[active]", item.archived ? t.dim : t.ansi2, 84))
          : this.row(t, index, item.id, right(`${item.requirements} requirement${item.requirements === 1 ? "" : "s"}`, t.dim, 112)))))
      .child(h_flex().h(24).flex_none().px(10).gap(14).items_center().border_t(1).border_color(t.border).text_size(10.5).text_color(t.dim)
        .child("↑↓ select")
        .child("←→ tabs")
        .child("↵ open"));
  }
}
