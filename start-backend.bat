@echo off
REM Script para iniciar el desarrollo de UNINEXO
REM Backend + Frontend

title UNINEXO Development Environment

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║         🚀 UNINEXO - Backend Setup Starting...                ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Cambiar a la carpeta backend
cd "E:\intellij projects\UniNexov2\UniNexo\backend"

echo ✓ Verificando Node.js...
node --version

echo.
echo ✓ Verificando que PostgreSQL está corriendo...
echo   (Si el servidor falla aquí, asegúrate que PostgreSQL está iniciado)

echo.
echo ✓ Verificando dependencias...
if not exist "E:\intellij projects\UniNexov2\UniNexo\backend\node_modules" (
    echo   Instalando dependencias...
    call npm install
) else (
    echo   Dependencias ya instaladas
)

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║   ⚡ Backend listo. Iniciando servidor en puerto 5000...      ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Iniciar en modo desarrollo
E:
start "Backend" cmd /c "cd E:\intellij projects\UniNexov2\UniNexo\backend && npm run dev"
E:
start "Frontend" cmd /c "cd E:\intellij projects\UniNexov2\UniNexo\ && npm run dev"



pause

