#!/usr/bin/env bash
# 🐭 WhiskerWood launcher for Mac and Linux.
#   whiskerwood.sh          get the newest version, then play
#   whiskerwood.sh update   only get the newest version (the installer uses this)
# (Macs come with a very old bash, 3.2 — keep this file simple enough for it.)

HOME_DIR="$(cd "$(dirname "$0")" && pwd)"
GAME="$HOME_DIR/game"
LOG="$HOME_DIR/launcher.log"
PORT="${WHISKERWOOD_PORT:-5173}"
URL="http://localhost:$PORT/"
NODE_LINE="latest-v24.x" # (the Node.js we fetch if there isn't one)
MODE="${1:-play}"
MAC=""
[ "$(uname -s)" = "Darwin" ] && MAC=1

read_file() { [ -f "$1" ] && tr -d '[:space:]' < "$1"; }
REPO="$(read_file "$HOME_DIR/repo.txt")"
REPO="${REPO:-msrenatajo-hub/WhiskerWood}"
BRANCH="$(read_file "$HOME_DIR/branch.txt")"
BRANCH="${BRANCH:-main}"

# ---- 💬 talking to the player ----
say() { echo "  $*"; }
# a little pop-up, for when there's no window to print in
note() {
  say "$1"
  [ "$MODE" = "play" ] || return 0
  if [ -n "$MAC" ]; then osascript -e "display notification \"$1\" with title \"WhiskerWood\"" >/dev/null 2>&1
  elif command -v notify-send >/dev/null 2>&1; then notify-send -i "$HOME_DIR/whiskerwood.png" WhiskerWood "$1" >/dev/null 2>&1
  fi
  return 0
}
fail() {
  say "$1"
  if [ "$MODE" = "play" ]; then
    if [ -n "$MAC" ]; then osascript -e "display alert \"WhiskerWood\" message \"$1\"" >/dev/null 2>&1
    elif command -v zenity >/dev/null 2>&1; then zenity --error --title=WhiskerWood --text="$1" >/dev/null 2>&1
    elif command -v kdialog >/dev/null 2>&1; then kdialog --title WhiskerWood --error "$1" >/dev/null 2>&1
    else note "$1"
    fi
  fi
  exit 1
}

# ---- 🔎 finding Node.js ----
# Icons start programs without your terminal's settings, so look where Node usually lives.
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$HOME/.volta/bin"
for d in "$HOME"/.nvm/versions/node/*/bin; do [ -d "$d" ] && PATH="$d:$PATH"; done
export PATH

node_ok() { command -v npm >/dev/null 2>&1 && node -e 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)' >/dev/null 2>&1; }
sha256() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }

# No Node.js? Put a private copy in our own folder (no password needed, nothing else on the computer changes).
get_node() {
  node_ok && return 0
  PATH="$HOME_DIR/node/bin:$PATH"
  node_ok && return 0
  local os=linux cpu dist name want
  [ -n "$MAC" ] && os=darwin
  case "$(uname -m)" in
    arm64|aarch64) cpu=arm64 ;;
    x86_64|amd64) cpu=x64 ;;
    *) fail "Please install Node.js (version 18 or newer) from https://nodejs.org, then open WhiskerWood again." ;;
  esac
  note "Getting Node.js, which runs the game (one time only)..."
  dist="https://nodejs.org/dist/$NODE_LINE"
  rm -rf "$HOME_DIR/node.new" "$HOME_DIR/node.tgz"
  want="$(curl -fsSL --max-time 30 "$dist/SHASUMS256.txt" | grep -E "node-v[0-9.]+-$os-$cpu\.tar\.gz\$")"
  name="${want##* }"
  want="${want%% *}"
  [ -n "$name" ] && curl -fL --progress-bar -o "$HOME_DIR/node.tgz" "$dist/$name" || fail "Couldn't download Node.js. Check your internet, or install it from https://nodejs.org."
  [ "$(sha256 "$HOME_DIR/node.tgz")" = "$want" ] || fail "The Node.js download was damaged. Please try again."
  mkdir -p "$HOME_DIR/node.new"
  tar -xzf "$HOME_DIR/node.tgz" -C "$HOME_DIR/node.new" --strip-components 1 || fail "Couldn't unpack Node.js."
  rm -rf "$HOME_DIR/node" "$HOME_DIR/node.tgz"
  mv "$HOME_DIR/node.new" "$HOME_DIR/node"
  hash -r
  node_ok || fail "Node.js won't run on this computer. Install it from https://nodejs.org, then open WhiskerWood again."
}

# ---- 💾 never lose what somebody made ----
# Your progress is in window-profile, which updates never touch. But the F2 editor and the
# Idea Book save inside the game folder, and an update replaces that - so changed files
# are copied to "backups" first. (reads names from stdin, each ending in a zero byte)
save_my_changes() {
  local n to told=""
  to="$HOME_DIR/backups/$(date '+%Y-%m-%d %H.%M.%S') game files"
  while IFS= read -r -d '' n; do
    n="${n#./}"
    case "$n" in package-lock.json) continue ;; esac
    [ -f "$GAME/$n" ] || continue
    mkdir -p "$to/$(dirname "$n")" && cp -p "$GAME/$n" "$to/$n" || return 1
    told=1
  done
  [ -z "$told" ] || say "Some game files were changed on this computer. Copies are in: $to"
}

# ---- ⬇️ getting the newest version ----
# (on a Mac without Apple's developer tools, "git" is only a pop-up asking to install them)
have_git() {
  command -v git >/dev/null 2>&1 || return 1
  [ -n "$MAC" ] && [ "$(command -v git)" = "/usr/bin/git" ] && { xcode-select -p >/dev/null 2>&1 || return 1; }
  return 0
}
no_backup() { fail "Stopped the update, because your changed game files couldn't be backed up."; }
# Git only fetches what changed.
update_with_git() {
  mkdir -p "$GAME"
  [ -d "$GAME/.git" ] || { git -C "$GAME" init -q && git -C "$GAME" remote add origin "https://github.com/$REPO.git"; } || return 1
  git -C "$GAME" remote set-url origin "https://github.com/$REPO.git"
  git -C "$GAME" fetch --depth 1 --progress origin "$BRANCH" || return 1
  local have
  have="$(git -C "$GAME" rev-parse -q --verify HEAD)"
  [ -n "$have" ] || git -C "$GAME" reset -q FETCH_HEAD # (downloaded without Git before: compare with the new version)
  { git -C "$GAME" diff --name-only -z HEAD && git -C "$GAME" ls-files -z --others --exclude-standard; } | save_my_changes || no_backup
  # (commits made in here stay reachable on a branch of their own)
  [ -n "$have" ] && [ "$have" != "$(read_file "$HOME_DIR/version.txt")" ] && git -C "$GAME" branch "backup-$(date '+%Y-%m-%d-%H-%M-%S')" "$have"
  git -C "$GAME" reset -q --hard FETCH_HEAD || return 1
  git -C "$GAME" clean -fdq -e node_modules
  LATEST="$(git -C "$GAME" rev-parse HEAD)"
}
# No Git: download it all, and only swap it in once it has completely arrived.
update_with_download() {
  local new="$HOME_DIR/game.new" old="$HOME_DIR/game.old"
  rm -rf "$new" "$old"
  mkdir -p "$new"
  curl -fL --progress-bar -o "$HOME_DIR/game.tgz" "https://codeload.github.com/$REPO/tar.gz/$LATEST" &&
    tar -xzf "$HOME_DIR/game.tgz" -C "$new" --strip-components 1 && [ -f "$new/package.json" ]
  local ok=$?
  rm -f "$HOME_DIR/game.tgz"
  [ $ok = 0 ] || { rm -rf "$new"; return 1; }
  # (anything written after the last update is somebody's own change)
  if [ -f "$GAME/package.json" ] && [ -f "$HOME_DIR/version.txt" ]; then
    (cd "$GAME" && find . \( -name node_modules -o -name dist -o -name .git \) -prune -o -type f -newer "$HOME_DIR/version.txt" -print0) | save_my_changes || no_backup
  fi
  [ -d "$GAME/node_modules" ] && mv "$GAME/node_modules" "$new/node_modules"
  [ -d "$GAME" ] && mv "$GAME" "$old"
  mv "$new" "$GAME" && rm -rf "$old"
}

update() {
  say "Checking GitHub for a new version..."
  LATEST="$(curl -fsSL --max-time 15 -A WhiskerWood-launcher -H 'Accept: application/vnd.github.sha' "https://api.github.com/repos/$REPO/commits/$BRANCH" 2>/dev/null)"
  case "$LATEST" in *[!0-9a-f]*) LATEST="" ;; esac
  if [ ! -f "$GAME/package.json" ] || { [ -n "$LATEST" ] && [ "$LATEST" != "$(read_file "$HOME_DIR/version.txt")" ]; }; then
    if have_git; then note "Downloading the newest version..."
    else note "Downloading the newest version. This can take a few minutes..."
    fi
    if { have_git && update_with_git; } || { [ -n "$LATEST" ] && update_with_download; }; then
      echo "$LATEST" > "$HOME_DIR/version.txt"
      refresh_launcher
    elif [ -f "$GAME/package.json" ]; then note "Couldn't get the update - starting the version you already have."
    else fail "Couldn't download WhiskerWood. Check your internet and try again."
    fi
  fi
  # packages, only when they changed
  local sum
  sum="$(sha256 "$GAME/package-lock.json")"
  if [ ! -d "$GAME/node_modules" ] || [ "$sum" != "$(read_file "$HOME_DIR/packages.txt")" ]; then
    note "Installing game packages..."
    (cd "$GAME" && npm install --no-audit --no-fund </dev/null) || fail "Installing the game's packages failed. Check your internet and try again."
    echo "$sum" > "$HOME_DIR/packages.txt"
  fi
}
# The launcher updates itself too. (mv swaps the whole file at once, so it's safe while this one is running)
refresh_launcher() {
  local f
  for f in whiskerwood.sh whiskerwood.png; do
    [ -f "$GAME/launcher/unix/$f" ] && cp "$GAME/launcher/unix/$f" "$HOME_DIR/$f.new" && mv -f "$HOME_DIR/$f.new" "$HOME_DIR/$f"
  done
  chmod +x "$HOME_DIR/whiskerwood.sh"
}

# ---- 🎮 playing ----
is_up() { curl -fs --max-time 3 "$URL" 2>/dev/null | grep -qi whiskerwood; }

find_browser() {
  local b
  if [ -n "$MAC" ]; then
    for b in "Google Chrome" "Microsoft Edge" "Brave Browser" "Chromium"; do
      for d in /Applications "$HOME/Applications"; do
        [ -x "$d/$b.app/Contents/MacOS/$b" ] && { echo "$d/$b.app/Contents/MacOS/$b"; return; }
      done
    done
  else
    for b in google-chrome google-chrome-stable microsoft-edge microsoft-edge-stable brave-browser chromium chromium-browser; do
      command -v "$b" 2>/dev/null && return
    done
  fi
}
BROWSER_PID=""
open_window() {
  local b profile="$HOME_DIR/window-profile" # (your save lives in here!)
  b="$(find_browser)"
  if [ -n "$b" ]; then
    # (Ubuntu's Chromium is a "snap", which may only write in its own folder)
    case "$b$(readlink -f "$b" 2>/dev/null)" in *snap*) profile="$HOME/snap/chromium/common/whiskerwood" ;; esac
    "$b" --app="$URL" --user-data-dir="$profile" --start-fullscreen --no-first-run --no-default-browser-check --disable-sync >/dev/null 2>&1 &
    BROWSER_PID=$!
  elif [ -n "$MAC" ]; then open "$URL"
  else xdg-open "$URL" >/dev/null 2>&1 &
  fi
}

play() {
  is_up && { open_window; exit 0; } # already running? just open another window
  # (double-clicked twice? let the first one finish)
  local lock="$HOME_DIR/starting.pid" other
  other="$(read_file "$lock")"
  [ -n "$other" ] && kill -0 "$other" 2>/dev/null && ps -p "$other" -o args= 2>/dev/null | grep -q whiskerwood.sh && { note "WhiskerWood is already starting..."; exit 0; }
  echo $$ > "$lock"
  SERVER_PID=""
  trap '[ -n "$SERVER_PID" ] && kill "$SERVER_PID" 2>/dev/null; rm -f "$HOME_DIR/starting.pid"' EXIT
  trap 'exit 1' INT TERM HUP

  get_node
  update
  cd "$GAME" || fail "The game files are missing."
  WHISKERWOOD_AUTOSTOP=1 node node_modules/vite/bin/vite.js --port "$PORT" --strictPort --config launcher/ww-launcher.vite.config.mjs </dev/null &
  SERVER_PID=$!
  local i=0
  until is_up; do
    i=$((i + 1))
    kill -0 "$SERVER_PID" 2>/dev/null && [ $i -lt 120 ] || fail "The game didn't start. The reason is at the end of: $LOG"
    sleep 0.5
  done
  open_window
  wait "$SERVER_PID" # (it stops by itself once the game window has closed)
  SERVER_PID=""
  [ -n "$BROWSER_PID" ] && kill "$BROWSER_PID" 2>/dev/null # (a Mac browser stays open with no windows)
  exit 0
}

if [ "$MODE" = "update" ]; then get_node; update
else play > "$LOG" 2>&1
fi
