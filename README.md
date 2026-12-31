# 🐭 WhiskerWood

A low-poly open-world adventure about a mouse called Thistle, built with three.js.

## Install and play

### Windows

Open **PowerShell** from the Start menu, paste this and press Enter:

```powershell
irm https://raw.githubusercontent.com/msrenatajo-hub/WhiskerWood/main/launcher/install.ps1 | iex
```

### Mac or Linux

Open **Terminal**, paste this and press Enter:

```bash
curl -fsSL https://raw.githubusercontent.com/msrenatajo-hub/WhiskerWood/main/launcher/install.sh | bash
```

### After that

The installer downloads the game (about 100 MB) and puts WhiskerWood on your desktop. From then on, just
double-click the mouse. It updates itself from this repo each time you open it.

**Already have it?** Running the installer again is safe: it updates the game and keeps your progress.

It looks best in Chrome or Edge, where it gets its own window. More details, including how to
uninstall: [launcher/README.md](launcher/README.md).

## Working on the game

```bash
npm install
npm run dev      # http://localhost:5173
```

See [CLAUDE.md](CLAUDE.md) for how the code is laid out. **Don't edit the copy the launcher
installs** — each update replaces it (it puts copies of changed files aside first). Clone this repo somewhere else instead.
