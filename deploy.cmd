@echo off
setlocal
chcp 65001 >nul
title A.S.I PRIME - Firebase deploy
cd /d "%~dp0"

echo.
echo ===============================================
echo   A.S.I PRIME  -  saytni Firebase'ga joylash
echo ===============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [XATO] Node.js topilmadi. https://nodejs.org saytidan LTS versiyani o'rnating,
  echo        keyin kompyuterni qayta yoqib, shu faylni yana ishga tushiring.
  goto :fail
)

if not exist ".firebaserc" (
  echo [XATO] .firebaserc fayli yo'q: Firebase loyihasi hali ulanmagan.
  goto :fail
)

if not exist "node_modules\" (
  echo [1/4] Kerakli paketlar o'rnatilmoqda ^(birinchi marta bir necha daqiqa^)...
  call npm install
  if errorlevel 1 goto :fail
) else (
  echo [1/4] Paketlar allaqachon o'rnatilgan.
)

echo.
echo [2/4] Firebase akkauntiga kirish. Brauzer ochilsa, Google akkauntingizni tanlang
echo       va "Allow" ni bosing. Avval kirgan bo'lsangiz, bu qadam o'zi o'tib ketadi.
call npx firebase login
if errorlevel 1 goto :fail

echo.
echo [3/4] Sayt yig'ilmoqda (build)...
call npm run build
if errorlevel 1 goto :fail

echo.
echo [4/4] Firebase Hosting va Firestore qoidalariga joylanmoqda...
call npx firebase deploy --only hosting,firestore
if errorlevel 1 goto :fail

echo.
echo ===============================================
echo   TAYYOR! Sayt yangilandi. Manzil yuqorida
echo   "Hosting URL" qatorida ko'rsatilgan.
echo ===============================================
echo.
pause
exit /b 0

:fail
echo.
echo -----------------------------------------------
echo   Xatolik yuz berdi. Yuqoridagi qizil matnni
echo   skrinshot qilib yuboring.
echo -----------------------------------------------
echo.
pause
exit /b 1
