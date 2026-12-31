# 🐭 WhiskerWood

A low-poly open-world adventure about a mouse called Thistle, built with three.js.

## Install and play

**Windows:** open **PowerShell** from the Start menu, paste this and press Enter:

```powershell
irm https://raw.githubusercontent.com/msrenatajo-hub/WhiskerWood/main/launcher/install.ps1 | iex
```

**Mac or Linux:** open **Terminal**, paste this and press Enter:

```bash
curl -fsSL https://raw.githubusercontent.com/msrenatajo-hub/WhiskerWood/main/launcher/install.sh | bash
```

It downloads the game (about 100 MB), puts WhiskerWood on your desktop and starts it. After that,
just double-click the mouse. It updates itself from this repo each time you open it.

It looks best in Chrome or Edge, where it gets its own window. More details, including how to
uninstall: [launcher/README.md](launcher/README.md).

## Working on the game

```bash
npm install
npm run dev      # http://localhost:5173
```

See [CLAUDE.md](CLAUDE.md) for how the code is laid out. **Don't edit the copy the launcher
installs** — each update replaces it. Clone this repo somewhere else instead.
