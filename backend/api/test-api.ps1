# Script de teste para a API KidSecurity
Write-Host "=== Testando API KidSecurity ===" -ForegroundColor Cyan
Write-Host ""

# Esperar um momento para garantir que a API está rodando
Start-Sleep -Seconds 2

# Teste 1: Registrar novo usuário
Write-Host "1. Registrando novo usuário..." -ForegroundColor Yellow
try {
    $registerBody = @{
        nome = "Maria Silva"
        email = "maria@teste.com"
        senha = "senha123"
        accountType = "responsavel"
    } | ConvertTo-Json

    $registerResponse = Invoke-RestMethod -Uri "http://localhost:5165/api/auth/register" `
        -Method Post `
        -Body $registerBody `
        -ContentType "application/json" `
        -ErrorAction Stop

    Write-Host "✓ Usuário registrado com sucesso!" -ForegroundColor Green
    Write-Host "  ID: $($registerResponse.id)" -ForegroundColor Gray
    Write-Host "  Nome: $($registerResponse.nome)" -ForegroundColor Gray
    Write-Host "  Email: $($registerResponse.email)" -ForegroundColor Gray
    Write-Host "  Tipo: $($registerResponse.accountType)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Erro no registro: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Teste 2: Login
Write-Host "2. Fazendo login..." -ForegroundColor Yellow
try {
    $loginBody = @{
        email = "maria@teste.com"
        senha = "senha123"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5165/api/auth/login" `
        -Method Post `
        -Body $loginBody `
        -ContentType "application/json" `
        -ErrorAction Stop

    Write-Host "✓ Login realizado com sucesso!" -ForegroundColor Green
    Write-Host "  Token: $($loginResponse.token.Substring(0, 50))..." -ForegroundColor Gray
    Write-Host "  User ID: $($loginResponse.userId)" -ForegroundColor Gray
    Write-Host "  Nome: $($loginResponse.nome)" -ForegroundColor Gray
    Write-Host "  Email: $($loginResponse.email)" -ForegroundColor Gray
    Write-Host ""

    # Salvar token para uso futuro
    $global:token = $loginResponse.token
    Write-Host "Token salvo na variável `$token" -ForegroundColor Cyan
    Write-Host ""
} catch {
    Write-Host "✗ Erro no login: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

# Teste 3: Tentar login com senha errada
Write-Host "3. Testando login com senha incorreta..." -ForegroundColor Yellow
try {
    $wrongLoginBody = @{
        email = "maria@teste.com"
        senha = "senhaErrada"
    } | ConvertTo-Json

    $wrongLoginResponse = Invoke-RestMethod -Uri "http://localhost:5165/api/auth/login" `
        -Method Post `
        -Body $wrongLoginBody `
        -ContentType "application/json" `
        -ErrorAction Stop

    Write-Host "✗ Erro: Login deveria ter falho!" -ForegroundColor Red
} catch {
    Write-Host "✓ Login bloqueado corretamente (senha inválida)" -ForegroundColor Green
    Write-Host ""
}

# Teste 4: Registrar um filho
Write-Host "4. Registrando usuário filho..." -ForegroundColor Yellow
try {
    $childRegisterBody = @{
        nome = "Pedro Silva"
        email = "pedro@teste.com"
        senha = "senha456"
        accountType = "filho"
    } | ConvertTo-Json

    $childRegisterResponse = Invoke-RestMethod -Uri "http://localhost:5165/api/auth/register" `
        -Method Post `
        -Body $childRegisterBody `
        -ContentType "application/json" `
        -ErrorAction Stop

    Write-Host "✓ Filho registrado com sucesso!" -ForegroundColor Green
    Write-Host "  ID: $($childRegisterResponse.id)" -ForegroundColor Gray
    Write-Host "  Nome: $($childRegisterResponse.nome)" -ForegroundColor Gray
    Write-Host "  Tipo: $($childRegisterResponse.accountType)" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "✗ Erro no registro do filho: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

Write-Host "=== Testes concluídos ===" -ForegroundColor Cyan
