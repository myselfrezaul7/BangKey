# BangKey Windows companion

BangKey's PWA cannot capture a global Windows shortcut or type into other desktop apps by itself. This local AutoHotkey v2 companion provides that path: start the script once, press **F12** in Word, Notepad, WhatsApp Desktop, or another app to switch between English and Bangla, then type phonetically and press Space to commit a word.

The companion runs on this PC and works offline. It has no network access and sends typed text only to the foreground app. Its word map is generated from BangKey's shared Bengali dictionary.

## Set up

1. Install AutoHotkey v2 from [the official site](https://www.autohotkey.com/) or with `winget install --id AutoHotkey.AutoHotkey --exact`.
2. Double-click `BangKey-Windows-F12.ahk`. BangKey shows a tray icon and a short status tip.
3. Press **F12** to enable Bangla, type a word such as `ami`, and press **Space**. Press **F12** again for English.
4. To stop the companion, right-click its AutoHotkey tray icon and choose **Exit**.

Run `bun run generate:windows` after changing the Bangla dictionary or companion generator to refresh the checked-in script. The in-app Windows Companion download uses the same generator.

## Notes

- The script uses a global keyboard hook while Bangla mode is enabled. English text mode passes keystrokes to apps normally.
- The companion is an offline phonetic input helper, not a Windows Text Services Framework IME. It does not activate automatically on Windows sign-in; start it when you want it available.
- Apps running as administrator may reject input from this user-level script. Keep the companion at the same or lower privilege level than the target app.
