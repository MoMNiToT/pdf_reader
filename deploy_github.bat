@echo off
chcp 65001 >nul
title GitHub Pages 部署脚本

echo ========================================
echo    PDF文档查看器 - GitHub Pages 部署
echo ========================================
echo.

:: 检查git是否安装
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Git，请先安装 Git：https://git-scm.com/
    pause
    exit /b 1
)

:: 检查是否在项目根目录
if not exist "index.html" (
    echo [错误] 请在项目根目录下运行此脚本
    pause
    exit /b 1
)

:: 步骤1：初始化git仓库（如果尚未初始化）
echo [步骤 1/4] 检查 Git 仓库...
if not exist ".git" (
    echo   初始化 Git 仓库...
    git init
    echo   已初始化。
) else (
    echo   已存在 Git 仓库，跳过初始化。
)
echo.

:: 步骤2：创建 .gitignore（如果不存在）
echo [步骤 2/4] 检查 .gitignore...
if not exist ".gitignore" (
    echo   创建 .gitignore 文件...
    (
        echo .DS_Store
        echo Thumbs.db
        echo *.log
        echo node_modules/
    ) > .gitignore
    echo   已创建。
) else (
    echo   .gitignore 已存在，跳过。
)
echo.

:: 步骤3：输入GitHub仓库地址
echo [步骤 3/4] 配置远程仓库
echo.
echo 请先在 GitHub 上创建一个新仓库（不要勾选 Add README）
echo 格式: https://github.com/用户名/仓库名.git
echo.
set /p REPO_URL="请输入仓库地址: "
echo.

:: 步骤4：提交并推送
echo [步骤 4/4] 提交并推送代码...
echo.

:: 添加所有文件
git add .

:: 提交
git commit -m "初始化PDF文档查看器项目" 2>nul
if %errorlevel% equ 0 (
    echo   已创建提交。
) else (
    echo   没有新文件需要提交（可能之前已提交过）。
)
echo.

:: 设置远程仓库
git remote remove origin 2>nul
git remote add origin %REPO_URL%

:: 推送（如果需要强制推送可以改用 -f）
echo   正在推送到远程仓库...
git branch -M main
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo   部署成功！
    echo ========================================
    echo.
    echo 下一步：在 GitHub 仓库页面启用 Pages:
    echo   1. 打开仓库页面 → Settings → Pages
    echo   2. Source 选择 "Deploy from a branch"
    echo   3. Branch 选择 "main" → 目录选 "/(root)"
    echo   4. 点击 Save
    echo.
    echo 等待 1-2 分钟后，访问:
    echo   https://你的用户名.github.io/仓库名/
    echo.
) else (
    echo.
    echo [错误] 推送失败，请检查：
    echo   1. 仓库地址是否正确
    echo   2. 是否有推送权限
    echo   3. 远程仓库是否为新建的空仓库（不要勾选 Add README）
    echo.
)

pause
