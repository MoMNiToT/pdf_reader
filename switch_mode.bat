@echo off
chcp 65001 >nul
echo ========================================
echo PDF展示方式切换工具
echo ========================================
echo.
echo 当前配置：
findstr /C:"AppState.pdfUrl" js\app.js | findstr /V "customFile"
echo.
echo 请选择：
echo [1] 本地文件展示 (assets/demo.pdf)
echo [2] 服务器/外部URL展示 (Mozilla示例PDF)
echo [3] 自定义URL
echo [4] 退出
echo.
set /p choice="请输入选项 (1-4): "

if "%choice%"=="1" goto local
if "%choice%"=="2" goto server
if "%choice%"=="3" goto custom
if "%choice%"=="4" goto end

:local
powershell -Command "(Get-Content js\app.js) -replace \"AppState.pdfUrl = customFile \|\| 'https://[^']*';\", \"AppState.pdfUrl = customFile || 'assets/demo.pdf';\" | Set-Content js\app.js"
echo.
echo ✓ 已切换为本地文件展示模式
echo 请确保 assets/demo.pdf 文件存在
goto show_config

:server
powershell -Command "(Get-Content js\app.js) -replace \"AppState.pdfUrl = customFile \|\| '[^']*';\", \"AppState.pdfUrl = customFile || 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';\" | Set-Content js\app.js"
echo.
echo ✓ 已切换为服务器展示模式
goto show_config

:custom
set /p url="请输入PDF的URL地址: "
powershell -Command "(Get-Content js\app.js) -replace \"AppState.pdfUrl = customFile \|\| '[^']*';\", \"AppState.pdfUrl = customFile || '%url%';\" | Set-Content js\app.js"
echo.
echo ✓ 已设置自定义URL
goto show_config

:show_config
echo.
echo 当前配置：
findstr /C:"AppState.pdfUrl" js\app.js | findstr /V "customFile"
echo.
echo 请重启HTTP服务器使更改生效
pause
goto end

:end