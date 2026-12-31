#!/usr/bin/env bash
# 🐭 Installs WhiskerWood on a Mac or Linux. Paste this into a terminal:
#   curl -fsSL https://raw.githubusercontent.com/msrenatajo-hub/WhiskerWood/main/launcher/install.sh | bash
# Running it again is safe: it repairs the install and keeps your save.
#
# For testing: WHISKERWOOD_BRANCH (default main) · WHISKERWOOD_NO_START=1

main() {
  local repo="msrenatajo-hub/WhiskerWood" branch="${WHISKERWOOD_BRANCH:-main}"
  local raw="https://raw.githubusercontent.com/$repo/$branch/launcher/unix"
  local mac="" home f
  case "$(uname -s)" in
    Darwin) mac=1; home="$HOME/Library/Application Support/WhiskerWood" ;;
    Linux) home="${XDG_DATA_HOME:-$HOME/.local/share}/whiskerwood" ;;
    *) echo "This installer is for Mac and Linux. On Windows, use install.ps1."; exit 1 ;;
  esac
  for f in curl tar; do command -v $f >/dev/null 2>&1 || { echo "Please install '$f' first, then run this again."; exit 1; }; done

  echo
  echo "  🐭 Installing WhiskerWood"
  echo
  mkdir -p "$home" || exit 1
  # Already installed? Your progress stays where it is - this is just a spare copy.
  local save="$home/window-profile/Default/Local Storage" spare
  if [ -d "$save" ]; then
    spare="$home/backups/$(date '+%Y-%m-%d %H.%M.%S') progress"
    mkdir -p "$spare" && cp -Rp "$save" "$spare/" || { echo "  Stopped: couldn't make a spare copy of your progress."; exit 1; }
    echo "  Your progress is staying put. A spare copy is in: $spare"
  fi
  for f in whiskerwood.sh whiskerwood.png $([ -n "$mac" ] && echo whiskerwood.icns); do
    curl -fsSL "$raw/$f" -o "$home/$f.new" && mv -f "$home/$f.new" "$home/$f" || { echo "  Couldn't download the launcher. Check your internet and try again."; exit 1; }
  done
  chmod +x "$home/whiskerwood.sh"
  echo "$repo" > "$home/repo.txt"
  echo "$branch" > "$home/branch.txt"
  "$home/whiskerwood.sh" update </dev/null || exit 1
  if [ -n "$mac" ]; then mac_icon "$home"; else linux_icon "$home"; fi

  echo
  echo "  ✅ Done! Double-click WhiskerWood on your desktop to play."
  echo
  [ -n "$WHISKERWOOD_NO_START" ] && return 0
  if [ -n "$mac" ]; then open "$HOME/Applications/WhiskerWood.app"
  else nohup "$home/whiskerwood.sh" >/dev/null 2>&1 </dev/null &
  fi
}

# A tiny app that starts the launcher, so it gets an icon and shows up in Spotlight.
mac_icon() {
  local app="$HOME/Applications/WhiskerWood.app"
  mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
  cp "$1/whiskerwood.icns" "$app/Contents/Resources/whiskerwood.icns"
  cat > "$app/Contents/MacOS/WhiskerWood" <<'APP'
#!/bin/bash
exec /bin/bash "$HOME/Library/Application Support/WhiskerWood/whiskerwood.sh"
APP
  chmod +x "$app/Contents/MacOS/WhiskerWood"
  # (LSArchitecturePriority: or newer Macs may ask to install Rosetta, which it doesn't need)
  cat > "$app/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>WhiskerWood</string>
  <key>CFBundleIdentifier</key><string>com.whiskerwood.launcher</string>
  <key>CFBundleExecutable</key><string>WhiskerWood</string>
  <key>CFBundleIconFile</key><string>whiskerwood</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>LSArchitecturePriority</key><array><string>arm64</string><string>x86_64</string></array>
</dict></plist>
PLIST
  touch "$app"
  if [ ! -e "$HOME/Desktop/WhiskerWood" ]; then
    ln -s "$app" "$HOME/Desktop/WhiskerWood" 2>/dev/null || echo "  (Couldn't put it on the desktop - it's in the Applications folder inside your home folder.)"
  fi
}

linux_icon() {
  local apps="${XDG_DATA_HOME:-$HOME/.local/share}/applications" desk
  mkdir -p "$apps"
  cat > "$apps/whiskerwood.desktop" <<ENTRY
[Desktop Entry]
Type=Application
Name=WhiskerWood
Comment=Play WhiskerWood (updates from GitHub each time)
Exec="$1/whiskerwood.sh"
Icon=$1/whiskerwood.png
Terminal=false
Categories=Game;
ENTRY
  chmod +x "$apps/whiskerwood.desktop"
  desk="$(xdg-user-dir DESKTOP 2>/dev/null)"
  [ -n "$desk" ] || desk="$HOME/Desktop"
  if [ -d "$desk" ] && [ "$desk" != "$HOME" ]; then
    cp "$apps/whiskerwood.desktop" "$desk/WhiskerWood.desktop"
    chmod +x "$desk/WhiskerWood.desktop"
    gio set "$desk/WhiskerWood.desktop" metadata::trusted true >/dev/null 2>&1 # (GNOME asks otherwise)
  fi
  return 0
}

main "$@" # (last, so a half-finished download never runs)
