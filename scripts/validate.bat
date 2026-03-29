@echo off
REM validate.bat - Validate NaviMoney project completeness (Windows)

echo.
echo 0x4641 NaviMoney Project Validation (Windows)
echo ============================================
echo.

setlocal enabledelayedexpansion

set PASS=0
set FAIL=0

echo [CORE DIRECTORIES]
if exist "backend\" (echo [+] backend) else (echo [-] backend & set /a FAIL+=1) & if exist "backend\" set /a PASS+=1
if exist "frontend\" (echo [+] frontend) else (echo [-] frontend & set /a FAIL+=1) & if exist "frontend\" set /a PASS+=1
if exist "chrome-extension\" (echo [+] chrome-extension) else (echo [-] chrome-extension & set /a FAIL+=1) & if exist "chrome-extension\" set /a PASS+=1
if exist "docs\" (echo [+] docs) else (echo [-] docs & set /a FAIL+=1) & if exist "docs\" set /a PASS+=1
if exist "scripts\" (echo [+] scripts) else (echo [-] scripts & set /a FAIL+=1) & if exist "scripts\" set /a PASS+=1
echo.

echo [CONFIGURATION FILES]
if exist ".env.example" (echo [+] .env.example) else (echo [-] .env.example & set /a FAIL+=1) & if exist ".env.example" set /a PASS+=1
if exist "docker-compose.yml" (echo [+] docker-compose.yml) else (echo [-] docker-compose.yml & set /a FAIL+=1) & if exist "docker-compose.yml" set /a PASS+=1
if exist "README.md" (echo [+] README.md) else (echo [-] README.md & set /a FAIL+=1) & if exist "README.md" set /a PASS+=1
echo.

echo [BACKEND FILES]
if exist "backend\package.json" (echo [+] backend\package.json) else (echo [-] backend\package.json & set /a FAIL+=1) & if exist "backend\package.json" set /a PASS+=1
if exist "backend\src\index.ts" (echo [+] backend\src\index.ts) else (echo [-] backend\src\index.ts & set /a FAIL+=1) & if exist "backend\src\index.ts" set /a PASS+=1
if exist "backend\src\services\aiCoach.ts" (echo [+] backend\src\services\aiCoach.ts) else (echo [-] backend\src\services\aiCoach.ts & set /a FAIL+=1) & if exist "backend\src\services\aiCoach.ts" set /a PASS+=1
echo.

echo [FRONTEND FILES]
if exist "frontend\package.json" (echo [+] frontend\package.json) else (echo [-] frontend\package.json & set /a FAIL+=1) & if exist "frontend\package.json" set /a PASS+=1
if exist "frontend\app\page.tsx" (echo [+] frontend\app\page.tsx) else (echo [-] frontend\app\page.tsx & set /a FAIL+=1) & if exist "frontend\app\page.tsx" set /a PASS+=1
if exist "frontend\lib\api.ts" (echo [+] frontend\lib\api.ts) else (echo [-] frontend\lib\api.ts & set /a FAIL+=1) & if exist "frontend\lib\api.ts" set /a PASS+=1
echo.

echo [EXTENSION FILES]
if exist "chrome-extension\manifest.json" (echo [+] chrome-extension\manifest.json) else (echo [-] chrome-extension\manifest.json & set /a FAIL+=1) & if exist "chrome-extension\manifest.json" set /a PASS+=1
if exist "chrome-extension\popup.html" (echo [+] chrome-extension\popup.html) else (echo [-] chrome-extension\popup.html & set /a FAIL+=1) & if exist "chrome-extension\popup.html" set /a PASS+=1
echo.

echo [DOCUMENTATION]
if exist "docs\FEATURES.md" (echo [+] docs\FEATURES.md) else (echo [-] docs\FEATURES.md & set /a FAIL+=1) & if exist "docs\FEATURES.md" set /a PASS+=1
if exist "docs\DEPLOYMENT.md" (echo [+] docs\DEPLOYMENT.md) else (echo [-] docs\DEPLOYMENT.md & set /a FAIL+=1) & if exist "docs\DEPLOYMENT.md" set /a PASS+=1
if exist "docs\ARCHITECTURE.md" (echo [+] docs\ARCHITECTURE.md) else (echo [-] docs\ARCHITECTURE.md & set /a FAIL+=1) & if exist "docs\ARCHITECTURE.md" set /a PASS+=1
echo.

echo ============================================
echo RESULTS:
echo Checks passed: %PASS%
echo Checks failed: %FAIL%
echo.

if %FAIL% equ 0 (
    echo SUCCESS - All files present! 
    echo.
    echo Next steps:
    echo 1. Run: .\scripts\setup.bat
    echo 2. Start backend: cd backend ^& npm run dev
    echo 3. Start frontend: cd frontend ^& npm run dev
    echo 4. Visit: http://localhost:3000
) else (
    echo WARNING - Some files missing!
)
echo.
pause
