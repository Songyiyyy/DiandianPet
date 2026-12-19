# Diandian Pet · 点点桌面伙伴

**Diandian Pet (点点桌面伙伴) is a free, open-source desktop pet app for Windows 10 and 11 (x64).** A pink-themed character lives on your desktop, sips tea, thinks, slacks off and dozes while you work — and carries a pocket toolbox: chat reminders, a Pomodoro timer, sticky notes, a lunch spinner, clipboard history, a windowsill garden, a floating video window and a quick game.

**点点桌面伙伴**是一款免费开源的 Windows 桌面宠物应用。 [阅读中文指南](README.zh-CN.md)

**[Download for Windows x64](https://github.com/Songyiyyy/DiandianPet/releases/download/v1.0.1/DiandianPet-1.0.1-win.exe)** · [Source code](https://github.com/Songyiyyy/DiandianPet) · [Report an issue](https://github.com/Songyiyyy/DiandianPet/issues)

![Diandian Pet character artwork — a pink-themed anime maid used as the default desktop companion](assets/character.png)

## Diandian Pet at a glance

| | |
| --- | --- |
| What it is | An always-on-top desktop pet with a built-in productivity toolbox |
| Platforms | Windows 10 (1809 / build 17763+) and Windows 11, x64 |
| Price & license | Free and open source under the [MIT License](LICENSE) |
| Tech stack | Electron 33, native JavaScript and CSS, no front-end framework |
| Offline? | Yes — everything except the floating video window runs offline |
| Where data lives | A single `data.json` in the app's local `userData` folder; nothing is uploaded |

## How do I get a desktop pet on Windows?

1. Download the installer from the [Releases page](https://github.com/Songyiyyy/DiandianPet/releases/download/v1.0.1/DiandianPet-1.0.1-win.exe) (or grab the [portable ZIP](https://github.com/Songyiyyy/DiandianPet/releases/download/v1.0.1/DiandianPet-1.0.1-win.zip)). The NSIS installer runs per-user and does not need administrator rights.
2. Launch **Diandian Pet**. The character appears in the lower-right corner of your screen. Click once to meet her.
3. Click or poke the character for a cute reaction, right-click for the quick menu, or double-click to open the full **tool panel**. The pink bar on top of the character is the drag handle.
4. The system-tray icon reopens the panel, chat or video window, and quits the app. Closing a panel never quits the pet.

## What can the character do?

The pet switches poses automatically from how long the machine has been idle, whether a Pomodoro session is running, and whether the video window is open. You can also pick a pose from the right-click menu.

| Pose | When it appears |
| --- | --- |
| Idle breathing | Default state while you are active |
| Drinking | Random short break during work |
| Thinking | Random short break during work |
| Slacking off | After the machine has been idle for a while |
| Sleeping | After a longer period of inactivity |

Poke her and she reacts with a speech bubble, hearts, a bounce and a soft sound effect. Upload any local image (a transparent PNG works best) to replace the default character, and resize her from the tool panel.

## What tools are built in?

Everything opens from the pink tool panel.

| Tool | What it does |
| --- | --- |
| Chat reminders | Talk to Diandian, use quick prompts, and set pop-up reminders |
| Pomodoro timer | 25 min focus / 5 min short break / 15 min long break, configurable with auto stats |
| Sticky notes | Multiple coloured notes, saved locally |
| Lunch spinner | Editable candidate list, spun to pick what to eat |
| Clipboard history | Automatically records copied text; search, copy, delete and clear |
| Windowsill garden | Four plants, water up to three times a day, bloom at level three |
| Floating video | A small always-on-top window with site shortcuts, custom URLs and opacity control |
| Bubble catcher | A 30-second mini game |
| Appearance & settings | Character upload, size and sound, auto-pose toggle, data export and reset |

## How do I control it?

| Action | Result |
| --- | --- |
| Left-click / poke the character | Cute reaction with bubble, particles and sound |
| Double-click the character | Open the full tool panel |
| Right-click the character | Quick menu: chat / video / tools / change pose / custom character / quit |
| Drag the pink bar | Move the character anywhere on screen |
| System-tray icon | Show pet, open tools, chat, video, or quit |

## Frequently asked questions

**Does Diandian Pet work offline? Where is my data stored?**

Yes. All settings, notes, clipboard history and progress live in one `data.json` inside the app's local `userData` folder. Nothing is uploaded to any server. The floating video window is the only feature that needs the internet, because it loads websites.

**Can I replace the character with my own image?**

Yes. Open **Appearance** in the tool panel and upload any local picture; transparent-background PNGs give the cleanest result. You can also adjust the character size and mute sound effects.

**Why does the pet change pose on its own?**

Pose switching is automatic: idle time, Pomodoro status and the video window state all feed into it. Turn off **Auto pose** in settings if you would rather choose poses yourself from the right-click menu.

**Windows shows an "unknown publisher" warning. Is it safe?**

The installer is unsigned because the project has no code-signing certificate, so SmartScreen may warn. Choose **More info → Run anyway**. The app requests no sensitive permissions and does not phone home. Advanced users can verify the installer SHA-256 from the Releases page.

**Do I need a specific browser or a newer Windows?**

No browser is involved — Diandian Pet bundles its own Chromium via Electron. It needs Windows 10 version 1809 (build 17763) or later, x64. Some machines also need the Visual C++ 2015-2022 x64 runtime.

**The buttons did nothing in an older build. Is that fixed?**

Yes. v1.0.1 fixed a bug where a top-level `const api` collided with the `api` identifier injected by Electron's `contextBridge`, throwing a `SyntaxError` that stopped every button listener from binding. v1.0.1 also adds an on-screen error overlay, so any future script error is shown in the app instead of failing silently.

## Download and verification

Installers are published on the [Releases page](https://github.com/Songyiyyy/DiandianPet/releases). The build is **unsigned**, so Windows may display an unknown publisher. To verify a downloaded installer, run this in the download folder and compare it with the SHA-256 listed in the release:

```powershell
Get-FileHash .\DiandianPet-1.0.1-win.exe -Algorithm SHA256
```

## Build from source

You need Windows x64 and Node.js 18 or later with npm. The first build needs internet access to download Electron and packaging tools.

```sh
git clone https://github.com/Songyiyyy/DiandianPet.git
cd DiandianPet
npm install
npm start        # development preview
npm run dist     # produce the Windows installer and portable ZIP in dist/
```

Quit the development app before running `npm run dist`. The project ships a `.npmrc` pointing at faster regional mirrors; delete or edit it if those mirrors are unreachable in your environment.

- [Main process](src/main/) — tray, windows, IPC bridge, automatic pose switching and local storage.
- [Renderers](src/renderer/) — the pet, tool panel, chat window and floating video window.
- [Assets](assets/) — default character art and application icons.
- [Build scripts](build/) — icon generation and packaging helpers.

[Report a bug](https://github.com/Songyiyyy/DiandianPet/issues) with your Windows version and steps to reproduce. If v1.0.1 shows an error overlay, copy its text into the report — that pinpoints the cause.

## License and credits

Diandian Pet is released under the [MIT License](LICENSE). It is built with [Electron](https://www.electronjs.org/). The default character is derived from a user-provided reference image; replace it with your own art at any time.
