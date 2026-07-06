@echo off
chcp 65001 >nul
title VKamera - 3D Avatar Studio
cd /d "%~dp0"
set PORT=5500

rem --- Agar server allaqachon ishlayotgan bo'lsa, shunchaki brauzer ochamiz ---
curl -s -o nul --max-time 2 http://localhost:%PORT%/ 2>nul
if %errorlevel%==0 (
  echo Server allaqachon ishlayapti - brauzer ochilmoqda...
  start "" http://localhost:%PORT%
  timeout /t 2 >nul
  exit /b
)

echo(
echo  ================================================
echo   VKamera server ishga tushmoqda...
echo   Manzil: http://localhost:%PORT%
echo(
echo   MUHIM: bu oynani YOPMANG - server shu yerda ishlaydi.
echo   To'xtatish uchun: Ctrl+C yoki oynani yoping.
echo  ================================================
echo(

rem --- Python borligini aniqlaymiz ---
set PYCMD=
where py     >nul 2>nul && set PYCMD=py
if not defined PYCMD ( where python >nul 2>nul && set PYCMD=python )
if not defined PYCMD (
  echo [XATO] Python topilmadi.
  echo Python o'rnating: https://www.python.org/downloads/
  echo O'rnatishda "Add Python to PATH" ni belgilang.
  echo(
  pause
  exit /b
)

rem --- Brauzerni 2 soniyadan keyin ochamiz ---
start "" cmd /c "timeout /t 2 >nul & start http://localhost:%PORT%"

rem --- Serverni ishga tushiramiz (bu qator oynani ochiq ushlab turadi) ---
%PYCMD% -m http.server %PORT%

rem --- Bu yerga faqat server to'xtaganda yetib keladi ---
echo(
echo  ------------------------------------------------
echo   Server to'xtadi.
echo   Ehtimoliy sabab: %PORT%-port band edi (start.bat ikki marta ochilgan?)
echo   yoki oyna yopildi.
echo  ------------------------------------------------
pause
