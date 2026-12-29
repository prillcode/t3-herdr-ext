#!/usr/bin/env bash
# Linux and macOS counterpart of install.ps1: copies this repo's layout and mods into the Herdr home,
# adds missing keys, and switches to the layout. Safe to run again. Works with the bash 3.2 of macOS.
set -euo pipefail

die() { echo "install.sh: $*" >&2; exit 1; }

# Adds to the keys file $1 whatever the repo's keys file $2 has for the system $3 and $1 doesn't. Prints how many.
merge_keys() {
    python3 -I - "$@" <<'PY'
import json, shutil, sys

mine_path, theirs_path, system = sys.argv[1:]

def load(path):
    with open(path, encoding="utf-8-sig") as f:
        return json.load(f)

mine, theirs = load(mine_path), load(theirs_path)
if system == "macos":
    # cmd is the Command key here, so the Ctrl+Alt stand-ins aren't needed, and herdr-t3's own Ctrl+1-9
    # and Ctrl+Tab come back: keys.json leaves them out for Windows.
    theirs = {s: {k: a for k, a in keys.items() if not k.startswith("ctrl-alt-")} for s, keys in theirs.items()}
    layout = theirs["layout:t3-herdr-plus"]
    layout.update({"ctrl-%d" % n: "t3-tabs.space:%d" % n for n in range(1, 10)})
    layout.update({"ctrl-tab": "t3-tabs.tab-next", "ctrl-shift-tab": "t3-tabs.tab-prev"})

added = 0
for section, keys in theirs.items():
    have = mine.setdefault(section, {})
    for key, action in keys.items():
        if key not in have:
            have[key] = action
            added += 1
if added:
    shutil.copyfile(mine_path, mine_path + ".bak-t3-herdr-plus")
    with open(mine_path, "w", encoding="utf-8") as f:
        json.dump(mine, f, indent=2, ensure_ascii=False)
        f.write("\n")
print(added)
PY
}

case "$(uname -s)" in
    Darwin) system=macos ;;
    Linux) system=linux ;;
    *) die "this is for Linux and macOS; on Windows run: pwsh -File install.ps1" ;;
esac

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
herdr="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"

# Everything that could stop the install part way is checked before anything is copied.
command -v herdr-app >/dev/null || die "herdr-app is not on your PATH"
python3 -c '' 2>/dev/null || die "python3 is needed to merge keys.json"
[ -f "$herdr/keys.json" ] || die "no $herdr/keys.json; start Herdr once, then run this again"

failed=""
for mod in "$here"/mods/*/; do
    name="$(basename "$mod")"
    dest="$herdr/mods/$name"
    mkdir -p "$dest"
    cp -R "$mod." "$dest/"
    if ! out="$(herdr-app check "$dest" 2>&1)"; then
        echo "$out" >&2
        failed="$failed $name"
    fi
done
[ -z "$failed" ] || die "mod check failed:$failed"
mkdir -p "$herdr/layouts"
cp "$here"/layouts/* "$herdr/layouts/"

added="$(merge_keys "$herdr/keys.json" "$here/keys.json" "$system")"

herdr-app do layout.switch --name t3-herdr-plus
echo "Installed t3-herdr-plus. Keys added: $added."
