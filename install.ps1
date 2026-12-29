#Requires -Version 7.3
# Copies this repo's layout and mods into the Herdr home, adds missing keys, and switches to the layout.
$ErrorActionPreference = 'Stop'
$herdr = $env:HERDR_APP_HOME ? $env:HERDR_APP_HOME : (Join-Path $HOME '.config/herdr-app')

$failed = @()
foreach ($mod in Get-ChildItem (Join-Path $PSScriptRoot 'mods') -Directory) {
    $dest = Join-Path $herdr "mods/$($mod.Name)"
    New-Item -ItemType Directory -Force $dest | Out-Null
    Copy-Item (Join-Path $mod.FullName '*') $dest -Recurse -Force
    $out = herdr-app check $dest 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) { $failed += $mod.Name; Write-Warning $out }
}
if ($failed) { throw "Mod check failed: $($failed -join ', ')" }
Copy-Item (Join-Path $PSScriptRoot 'layouts/*') (Join-Path $herdr 'layouts') -Force

$keysPath = Join-Path $herdr 'keys.json'
$mine = Get-Content $keysPath -Raw | ConvertFrom-Json -AsHashtable
$theirs = Get-Content (Join-Path $PSScriptRoot 'keys.json') -Raw | ConvertFrom-Json -AsHashtable
$added = 0
foreach ($section in $theirs.Keys) {
    if (-not $mine.Contains($section)) { $mine[$section] = [ordered]@{} }
    foreach ($key in $theirs[$section].Keys) {
        if (-not $mine[$section].Contains($key)) { $mine[$section][$key] = $theirs[$section][$key]; $added++ }
    }
}
if ($added) {
    Copy-Item $keysPath "$keysPath.bak-t3-herdr-plus" -Force
    $mine | ConvertTo-Json -Depth 5 | Set-Content $keysPath
}

herdr-app do layout.switch --name t3-herdr-plus | Out-String
"Installed t3-herdr-plus. Keys added: $added."
