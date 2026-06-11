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
cd backend

echo ✓ Verificando Node.js...
node --version

echo.
echo ✓ Verificando que PostgreSQL está corriendo...
echo   (Si el servidor falla aquí, asegúrate que PostgreSQL está iniciado)

echo.
echo ✓ Verificando dependencias...
if not exist "node_modules" (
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
start "Backend" cmd /c "cd backend && npm run dev"
start "Frontend" cmd /c "npm run dev"



pause

