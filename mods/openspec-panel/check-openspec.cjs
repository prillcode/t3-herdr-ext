// The OpenSpec surface, on inert elements: what it reads here and on another machine, when, and what a pick opens.
const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const kit = require('../t3-chrome/check-kit.js'), element = kit.elements(), { find, strings, plain } = kit;

const slash = p => p.replace(/\\/g, '/');
const home = slash(fs.mkdtempSync(path.join(os.tmpdir(), 'openspec-panel-')));
const repo = `${home}/repo`, deep = `${repo}/src/deep`, bare = `${home}/bare`;
const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
write(`${repo}/openspec/changes/b-second/proposal.md`, '# b\n');
write(`${repo}/openspec/changes/a-first/tasks.md`, '- [ ] no proposal here\n');
write(`${repo}/openspec/changes/archive/2026-01-01-old/proposal.md`, '# old\n');
write(`${repo}/openspec/changes/archive/2026-02-01-newer/proposal.md`, '# newer\n');
write(`${repo}/openspec/specs/auth/spec.md`, '### Requirement: A\n\n### Requirement: B\n');
fs.mkdirSync(`${repo}/openspec/specs/empty`, { recursive: true });
fs.mkdirSync(deep, { recursive: true }); fs.mkdirSync(bare, { recursive: true });

const calls = [], shared = {}, toasts = [], execs = [], commands = [], timers = [];
let machine = null, cwd = deep, shown = true, active = true, answers = {}, panesNow;
const terminal = () => ({ pane: 'p1', tab: 't1', terminal: 'x1', cwd });
const editor = { pane: 'p2', tab: 't1', mod: 'file-editor' };
let focus = 'p1';
panesNow = () => [terminal()];

const c = vm.createContext({
  View: class {}, div: element, h_flex: element, v_flex: element, ScrollHandle: { new: () => ({ scroll_to_item() {} }) },
  spaces: () => [{ id: 's', active: true, folder: home, machine, tabs: [{ id: 't1', active: true }] }],
  panes: () => panesNow(), focused: () => { const p = panesNow().find(x => x.pane === focus); return p ? { space: 's', tab: p.tab, pane: p.pane, terminal: p.terminal ?? null, cwd: p.cwd ?? null } : null; },
  layout: () => ({ id: 'root', children: [{ id: 'panel', hidden: !shown, children: [{ id: 'panel-body', type: 'stack', active: 'openspec', children: [{ id: 'openspec', content: { mod: 'openspec-panel' } }] }] }] }),
  home: () => home, app: () => ({ active }), checking: () => false,
  theme: () => ({}), settings: () => ({}), run: (name, args) => calls.push([name, args]), setShared: (k, v) => { shared[k] = v; },
  notify: n => toasts.push(n.title), nextCommand: () => new Promise(r => commands.push(r)),
  readTextFile: async (file, o = {}) => { if (o.on) return answers.files?.[file] ?? null; try { return fs.readFileSync(file, 'utf8'); } catch { return null; } },
  // A local folder is listed by the real `sh`; the CLI on another machine answers from `answers`. No `fs` here: Herdr's reads
  // only inside the home folder.
  exec: async (cmd, args, o = {}) => {
    execs.push([cmd, args.join(' '), o.cwd, o.on]);
    if (cmd === 'sh') { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return { code: r.status, stdout: r.stdout, stderr: r.stderr }; }
    return answers[args.join(' ')] ?? { code: 0, stdout: '' };
  },
});
vm.runInContext(kit.strip(fs.readFileSync(__dirname + '/main.js', 'utf8')).replace('export default class', 'globalThis.Mod = class'), c);

let focused = 0;
const cx = { notify() {}, stop_propagation() {}, spawn: f => f(cx), timer: { every: (_ms, f) => timers.push(f), after() {} },
  focus_handle: () => ({ focus() { focused++; } }) };
const settle = async () => { for (let i = 0; i < 30; i++) await new Promise(r => setTimeout(r, 2)); };
const tick = async () => { for (const f of timers) f(cx); await settle(); };
const press = async (view, key, keystroke = key) => { view.render(cx).handlers.on_key_down({ key, keystroke }, cx); await settle(); };
const names = view => plain(view.rows().map(r => r.name ?? r.id));

(async () => {
  const view = new c.Mod();
  view.init({}, cx); await settle();
  assert.equal(focused, 0, 'docked, it leaves the keyboard with the terminal');

  // Read from the root above the terminal's folder: active by name, then archived newest first; a spec needs its spec.md.
  assert.equal(view.data.root, repo);
  assert.deepEqual(names(view), ['a-first', 'b-second', '2026-02-01-newer', '2026-01-01-old']);
  assert.deepEqual(plain(view.data.specs), [{ id: 'auth', requirements: 2 }]);
  assert.ok(strings(view.render(cx)).includes('2 active · 2 archived'));
  assert.deepEqual([...new Set(execs.map(e => e[0]))], ['sh'], 'local folders are read without the CLI');

  // Enter opens the picked proposal, rendered, in an editor split beside the terminal.
  await press(view, 'down'); await press(view, 'enter');
  assert.deepEqual({ ...shared['file-editor.open'], at: 0 }, { tab: 't1', path: `${repo}/openspec/changes/b-second/proposal.md`, on: null, at: 0, preview: true });
  assert.deepEqual(plain(calls.pop()), ['pane.split', { pane: 'p1', direction: 'right', mod: 'file-editor', props: { tab: 't1' } }]);

  // With the editor already in the tab it is focused; and with it focused, the folder stays the terminal's.
  panesNow = () => [terminal(), editor];
  find(view.render(cx), 'os-changes-2').handlers.on_click({}, cx); await settle();
  assert.equal(shared['file-editor.open'].path, `${repo}/openspec/changes/archive/2026-02-01-newer/proposal.md`);
  assert.deepEqual(plain(calls.pop()), ['pane.focus', { pane: 'p2' }]);
  focus = 'p2'; await tick();
  assert.equal(view.data.root, repo);
  focus = 'p1'; panesNow = () => [terminal()];

  // A change with no proposal.md says so, and opens nothing.
  delete shared['file-editor.open'];
  await press(view, 'home'); await press(view, 'enter');
  assert.deepEqual([toasts.pop(), shared['file-editor.open'], calls.length], ['No proposal.md in a-first', undefined, 0]);

  // Specs; a modified key is the app's.
  await press(view, 'right', 'cmd-right'); assert.equal(view.tab, 'changes');
  await press(view, 'right'); await press(view, 'enter');
  assert.equal(shared['file-editor.open'].path, `${repo}/openspec/specs/auth/spec.md`);
  calls.length = 0;
  await press(view, 'left');

  // A change added above the picked row leaves that row picked.
  await press(view, 'down'); assert.equal(names(view)[view.at.changes], 'b-second');
  write(`${repo}/openspec/changes/aa-new/proposal.md`, '# aa\n');
  view.readAt = 0; await tick();
  assert.equal(names(view)[view.at.changes], 'b-second');

  // Hidden, it reads nothing; in the background, it doesn't read the same folder again.
  write(`${repo}/openspec/changes/zz-later/proposal.md`, '# zz\n');
  for (const [s, a] of [[false, true], [true, false]]) {
    shown = s; active = a; const was = view.data;
    view.readAt = 0; await tick(); assert.equal(view.data, was);
  }
  // Still in the background, a folder not read yet is: a panel just opened there doesn't sit on "Reading".
  cwd = bare; await tick();
  assert.deepEqual([view.data, view.error], [null, 'No OpenSpec root found.']);
  assert.ok(strings(view.render(cx)).includes('No OpenSpec root found.'));

  active = true;

  // Another machine: the CLI there, in that folder.
  const json = v => ({ code: 0, stdout: JSON.stringify(v) });
  machine = 'vps'; cwd = '/srv/app';
  answers = {
    'list --all --json': json({ root: { path: '/srv/app' }, changes: [{ name: 'z', archived: true }, { name: 'm' }] }),
    'list --specs --json': json({ specs: [{ id: 'api', requirementCount: 3 }], root: { path: '/srv/app' } }),
    files: { '/srv/app/openspec/changes/m/proposal.md': '# m\n' },
  };
  execs.length = 0;
  await tick();
  assert.deepEqual(names(view), ['m', 'z']);
  assert.deepEqual(execs.map(e => e.slice(1)), [['list --all --json', '/srv/app', 'vps'], ['list --specs --json', '/srv/app', 'vps']]);
  await press(view, 'enter');
  assert.deepEqual([shared['file-editor.open'].path, shared['file-editor.open'].on], ['/srv/app/openspec/changes/m/proposal.md', 'vps']);

  // As 2.x answers a folder with no root, and as 1.x answers `--all`.
  cwd = '/srv/none';
  answers = { 'list --all --json': { code: 1, stdout: JSON.stringify({ changes: [], root: null }) } };
  await tick(); assert.equal(view.error, 'No OpenSpec root found.');
  cwd = '/srv/old';
  answers = { 'list --all --json': { code: 1, stdout: '', stderr: "error: unknown option '--all'" } };
  await tick(); assert.equal(view.error, 'Update OpenSpec on vps: this version is too old.');

  console.log('ok: OpenSpec surface reads here and elsewhere, follows the folder while shown, opens files in the editor');
  fs.rmSync(home, { recursive: true, force: true });
})().catch(e => { console.error(e); fs.rmSync(home, { recursive: true, force: true }); process.exit(1); });
