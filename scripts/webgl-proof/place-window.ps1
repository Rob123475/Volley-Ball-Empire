# Section 16 (Rob, 30 Nov 2026): a test window small, in a corner, behind his work.
# Waits for a visible top-level window whose title starts with -Title, then sets its size and place without
# activating it and puts it at the back of the windows (it never covers what he is doing). For builds of the game
# that do not read VBE_TEST_WINDOW (electron/main.js); used by real-app.mjs.
#   powershell -NoProfile -File place-window.ps1 -Title "Beach Volleyball Empire 1.2 Demo" -X 1272 -Y 672 -W 1280 -H 720
param([string]$Title, [int]$X, [int]$Y, [int]$W, [int]$H, [int]$Seconds = 120)
Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;
public static class Win {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int w, int hh, uint flags);
}
"@
$deadline = (Get-Date).AddSeconds($Seconds)
$done = @{}
while ((Get-Date) -lt $deadline) {
  $found = New-Object System.Collections.ArrayList
  # (PowerShell's names ignore case: the window's handle must not be called $h, which is the height.)
  [Win]::EnumWindows({ param($hwnd, $l) $sb = New-Object System.Text.StringBuilder 256; [void][Win]::GetWindowText($hwnd, $sb, 256); if ([Win]::IsWindowVisible($hwnd) -and $sb.ToString().StartsWith($Title)) { [void]$found.Add($hwnd) }; $true }, [IntPtr]::Zero) | Out-Null
  foreach ($hwnd in $found) {
    if ($done.ContainsKey($hwnd)) { continue }
    [void][Win]::ShowWindow($hwnd, 4)                                     # SW_SHOWNOACTIVATE: out of full screen or maximised, not activated
    [void][Win]::SetWindowPos($hwnd, [IntPtr]1, $X, $Y, $W, $H, 0x0010)   # HWND_BOTTOM, SWP_NOACTIVATE
    $done[$hwnd] = $true
    Write-Output "placed $hwnd at $X,$Y $W x $H"
  }
  if ($done.Count -gt 0) { Start-Sleep -Seconds 3; break }
  Start-Sleep -Milliseconds 300
}
