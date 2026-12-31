# 🚀 The launcher

Installs WhiskerWood, gives it a desktop icon, and keeps it up to date. To install, see the
[main README](../README.md).

Each time you open WhiskerWood it checks this repo's `main` branch, downloads anything new, runs the
game on your own computer, and opens it in its own window. Closing the window stops it.

| File | What it is |
|---|---|
| `install.ps1` / `install.sh` | The installers: Windows / Mac and Linux |
| `setup/` | A double-click version of `install.ps1`. **Not shipped for now:** Microsoft Defender mistakes the unsigned .exe for malware. Don't commit it (every update would download it) - sign it, or have Microsoft clear it first |
| `windows/` | `WhiskerWood.vbs` starts `WhiskerWood.ps1` without a console window; `update.ps1` is the updater |
| `unix/whiskerwood.sh` | Launcher and updater for Mac and Linux |
| `ww-launcher.vite.config.mjs`, `ww-fps.js` | Added to the game's Vite config: the FPS readout, and stopping when the window closes |

Good to know:

- **The launcher updates itself** from this folder whenever the game updates, so fixes here reach
  everyone once they're on `main`. Installs from before this folder existed need the installer run once.
- **Node.js** is needed to run the game. If it's missing or too old, the launcher puts a private copy in
  the WhiskerWood folder; nothing else on the computer changes. **Git** is optional on Mac and
  Linux, but without it every update downloads the whole game again instead of just what changed (on a
  Mac, `xcode-select --install` adds it).
- **Browsers:** Chrome, Edge, Brave (Mac and Linux) and Chromium get their own window. Otherwise the game opens
  in your normal browser.
- **Problems on Mac or Linux?** Look at the end of `launcher.log` in the folder below.

## Progress and backups

- **Your progress** is in `window-profile`, inside the WhiskerWood folder below. Installing and updating
  never change it. Running an installer again puts a spare copy in the backups folder anyway.
- **Changes to the game's files** (F2 editor, Idea Book, your own edits) get replaced by updates, so
  changed files are copied to the backups folder first. Commits made in there are kept on a `backup-…`
  branch.
- **The backups folder** is `Documents\WhiskerWood Backups` on Windows, and `backups` inside the
  WhiskerWood folder on Mac and Linux.
- **To put a spare copy of your progress back:** close the game, open `window-profile/Default` in the
  WhiskerWood folder, and replace its `Local Storage` folder with the one from the backup.
- Progress made by playing in a normal browser tab stays in that browser. It isn't moved into the
  WhiskerWood window.

## Where things go, and uninstalling

| | Everything lives in | Icons |
|---|---|---|
| Windows | `%LOCALAPPDATA%\WhiskerWood` | Desktop and Start menu |
| Mac | `~/Library/Application Support/WhiskerWood` | Desktop, and `Applications` in your home folder |
| Linux | `~/.local/share/whiskerwood` | Desktop and your apps menu |

To uninstall, delete that folder and the icons. ⚠️ **Your save is in there too** (in
`window-profile`), so keep a copy of that if you want to play again later. (With Ubuntu's Chromium,
the save is in `~/snap/chromium/common/whiskerwood`.)
