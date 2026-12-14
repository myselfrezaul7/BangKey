# BangKey for Windows

BangKey runs locally on this PC. Its desktop shortcut opens the app in a Chrome app window at `http://127.0.0.1:3000`; it does not open Google AI Studio or publish the app. A small AutoHotkey v2 companion runs in the tray for Bangla typing in other Windows apps.

## Install or repair

From the BangKey checkout root, run PowerShell as your normal user (no administrator access is needed):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\desktop\windows\Install-BangKey.ps1 -DryRun
powershell -NoProfile -ExecutionPolicy Bypass -File .\desktop\windows\Install-BangKey.ps1 -Install
```

The installer builds the app, copies it to `%LOCALAPPDATA%\BangKey`, replaces the old Chrome app shortcut with the local BangKey launcher, and adds the tray helper to the current user's Startup folder. It starts the helper immediately after installation. Node.js, Bun/project dependencies, and AutoHotkey v2 are required.

## Switch languages

- In BangKey, use the visible **বাংলা / EN** buttons.
- In Word, Notepad, WhatsApp Desktop, and other apps, use **F12** to switch modes. Type Banglish and press **Space** to commit a word; press F12 again for English.
- For Bengali voice typing in the focused Windows app, press **Ctrl+Alt+V**. BangKey opens its local voice listener, asks for microphone permission if needed, returns focus to the app you were using, and types recognized Bengali phrases there. Press **Ctrl+Alt+V** again to stop. Chrome live speech recognition and an internet connection are required; this live relay does not need a Gemini API key.
- Right-click the BangKey tray icon to choose **বাংলা চালু** or **English চালু** directly, open the editor, or exit the helper. The tray tooltip shows the current mode.

To remove BangKey's local install and its shortcuts, run this from the checkout:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\desktop\windows\Install-BangKey.ps1 -Uninstall
```

Uninstall keeps user data such as `.env` and logs. BangKey's core phonetic typing works offline. Optional AI features need a local Gemini API key. The companion is an offline keyboard helper, not a Windows Text Services Framework IME; administrator-level apps may reject its input.

Run `bun run generate:windows` after changing the Bangla dictionary or companion generator to refresh the checked-in `.ahk` script.
