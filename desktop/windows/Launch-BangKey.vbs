Option Explicit
Dim shell, fso, scriptPath, command, launchArgs
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
scriptPath = fso.BuildPath(fso.GetParentFolderName(WScript.ScriptFullName), "Launch-BangKey.ps1")
launchArgs = ""
If WScript.Arguments.Count > 0 Then launchArgs = " -GlobalVoice"
command = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & scriptPath & """" & launchArgs
shell.Run command, 0, False
