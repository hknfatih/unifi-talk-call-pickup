@echo off
setlocal
pushd "%~dp0" || exit /b 1
echo GitHub PUBLIC - unifi-talk-call-pickup - Apache-2.0
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\publish.ps1" %*
set "rc=%errorlevel%"
if not "%rc%"=="0" echo Islem durdu. Yukaridaki hatayi kontrol edin.
popd
if "%~1"=="" pause
exit /b %rc%
