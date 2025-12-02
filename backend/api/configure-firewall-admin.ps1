# Execute este script como Administrador para abrir a porta 5165 no firewall

$ruleName = "KidSecurity API Port 5165"

Write-Host "=== Configurando Firewall ===" -ForegroundColor Cyan

# Verificar se ja existe
$existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue

if ($existingRule) {
    Write-Host "Regra ja existe. Removendo para recriar..." -ForegroundColor Yellow
    Remove-NetFirewallRule -DisplayName $ruleName
}

# Criar regra
New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -LocalPort 5165 -Protocol TCP -Action Allow -Profile Domain,Private

Write-Host "Regra de firewall criada com sucesso!" -ForegroundColor Green
Write-Host "A porta 5165 agora esta acessivel na rede local." -ForegroundColor Green
