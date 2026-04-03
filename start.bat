@echo off
setlocal
echo ==============================================
echo Initializing Video Generator Project...
echo ==============================================

cd /d "%~dp0"

echo Checking root dependencies...
IF NOT EXIST "node_modules\" (
    echo Installing root dependencies...
    call npm install
) ELSE (
    echo Root dependencies found.
)

echo.
echo Checking ui-generator dependencies...
cd ui-generator
IF NOT EXIST "node_modules\" (
    echo Installing ui-generator dependencies...
    call npm install
) ELSE (
    echo ui-generator dependencies found.
)
cd ..

echo.
echo Starting Development Server...
start cmd /k "cd ui-generator && npm run dev"

echo Waiting for server to start...
timeout /t 5 /nobreak > NUL

echo Opening browser...
start http://localhost:3000

echo Done!
