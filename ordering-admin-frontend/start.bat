@echo off
chcp 65001 >nul
title 点餐系统前端启动器
echo ==========================================
echo   基于SSM的点餐系统 - 前端管理端
echo ==========================================
echo.
node -v >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 后再运行本文件。
  pause
  exit /b 1
)
start "" http://localhost:3000
node server.js
pause
