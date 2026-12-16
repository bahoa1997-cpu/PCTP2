@echo off
setlocal
cd /d "%~dp0"
echo ================================================
echo CAX-PCTP 360 v2.2 - BUILD PORTABLE WINDOWS x64
echo Electron + Chromium bundled, isolated profile
echo ================================================
where node >nul 2>nul || (echo ERROR: Chua cai Node.js 22+ & pause & exit /b 1)
where npm >nul 2>nul || (echo ERROR: Khong tim thay npm & pause & exit /b 1)
echo.
echo [1/2] Cai cac goi Electron va electron-builder...
npm install --no-audit --no-fund
if errorlevel 1 (echo Cai dat phu thuoc that bai. & pause & exit /b 1)
echo.
echo [2/2] Dong goi EXE Portable x64...
npm run build:portable
if errorlevel 1 (echo Dong goi that bai. & pause & exit /b 1)
echo.
echo HOAN TAT. Tep EXE nam trong thu muc dist.
pause
