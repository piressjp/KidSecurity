@echo off
echo ====================================
echo    KidSecurity API Server
echo ====================================
echo.
echo Iniciando API na porta 5165...
echo Mantenha esta janela aberta!
echo.
cd /d "%~dp0"
set ASPNETCORE_URLS=http://0.0.0.0:5165
dotnet run --project api.csproj
pause
