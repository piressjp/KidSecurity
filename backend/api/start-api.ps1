# Script para iniciar a API e configurar firewall
Write-Host "=== KidSecurity API Starter ===" -ForegroundColor Cyan

# Verificar se já existe regra de firewall
$ruleName = "KidSecurity API Port 5165"
$existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue

if (-not $existingRule) {
    Write-Host "`nConfigurar regra de firewall? (necessario para acesso do dispositivo)" -ForegroundColor Yellow
    Write-Host "Execute este comando como Administrador em outro terminal:" -ForegroundColor Yellow
    Write-Host "New-NetFirewallRule -DisplayName '$ruleName' -Direction Inbound -LocalPort 5165 -Protocol TCP -Action Allow" -ForegroundColor White
    Write-Host ""
}

# Iniciar API
Write-Host "Iniciando API na porta 5165..." -ForegroundColor Green
$env:ASPNETCORE_URLS = "http://0.0.0.0:5165"
dotnet run
