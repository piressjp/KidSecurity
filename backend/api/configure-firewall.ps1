# Script para configurar o Firewall do Windows para permitir conexões na porta 5165
# Execute como Administrador

Write-Host "Configurando Firewall do Windows para a porta 5165..." -ForegroundColor Cyan

try {
    # Remover regra antiga se existir
    Remove-NetFirewallRule -DisplayName "KidSecurity API" -ErrorAction SilentlyContinue
    
    # Adicionar nova regra
    New-NetFirewallRule -DisplayName "KidSecurity API" `
        -Direction Inbound `
        -LocalPort 5165 `
        -Protocol TCP `
        -Action Allow `
        -Profile Domain,Private,Public `
        -Description "Permite conexões para a API KidSecurity na porta 5165"
    
    Write-Host "✓ Firewall configurado com sucesso!" -ForegroundColor Green
    Write-Host "  A porta 5165 está aberta para conexões de rede local." -ForegroundColor Gray
} catch {
    Write-Host "✗ Erro ao configurar firewall: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "  Execute este script como Administrador" -ForegroundColor Yellow
}
