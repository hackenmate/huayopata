@echo off
setlocal
cd /d "%~dp0"
set "HV_PREVIEW_ROOT=%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  node "%~dp0preview-server.cjs"
) else (
  powershell.exe -NoLogo -NoProfile -Command "& ([scriptblock]::Create([IO.File]::ReadAllText((Join-Path $env:HV_PREVIEW_ROOT 'preview-server.ps1'))))"
)
pause
