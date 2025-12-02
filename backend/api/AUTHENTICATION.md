# Sistema de Autenticação - KidSecurity API

## ✅ Implementações Concluídas

### 1. Hash de Senhas com BCrypt
- ✅ Biblioteca `BCrypt.Net-Next` instalada
- ✅ Senhas são criptografadas no registro
- ✅ Verificação segura de senha no login

### 2. Autenticação JWT
- ✅ Biblioteca `Microsoft.AspNetCore.Authentication.JwtBearer` instalada
- ✅ Serviço `JwtService` criado para gerar tokens
- ✅ Configuração JWT no `Program.cs`
- ✅ Token JWT real substituiu o "fake-jwt-token"

### 3. DTOs de Resposta
- ✅ `LoginResponse` - Retorna token e dados do usuário (sem senha)
- ✅ `UserResponse` - Retorna dados do usuário sem expor senha

## 🔧 Configuração

### appsettings.json
```json
{
  "Jwt": {
    "Key": "ChaveSuperSecretaParaDesenvolvimento123!@#MinhaChaveMuitoSecreta",
    "Issuer": "KidSecurityAPI",
    "Audience": "KidSecurityApp"
  }
}
```

## 📝 Endpoints

### 1. Registro de Usuário
**POST** `/api/auth/register`

**Body:**
```json
{
  "nome": "João Silva",
  "email": "joao@exemplo.com",
  "senha": "senha123",
  "accountType": "responsavel"
}
```

**Resposta (201 Created):**
```json
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@exemplo.com",
  "accountType": "responsavel"
}
```

### 2. Login
**POST** `/api/auth/login`

**Body:**
```json
{
  "email": "joao@exemplo.com",
  "senha": "senha123"
}
```

**Resposta (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": 1,
  "email": "joao@exemplo.com",
  "nome": "João Silva",
  "accountType": "responsavel"
}
```

## 🧪 Como Testar

### Usando PowerShell (Invoke-RestMethod)

#### 1. Registrar um novo usuário
```powershell
$registerBody = @{
    nome = "Maria Silva"
    email = "maria@teste.com"
    senha = "senha123"
    accountType = "responsavel"
} | ConvertTo-Json

$registerResponse = Invoke-RestMethod -Uri "http://localhost:5165/api/auth/register" `
    -Method Post `
    -Body $registerBody `
    -ContentType "application/json"

$registerResponse
```

#### 2. Fazer login
```powershell
$loginBody = @{
    email = "maria@teste.com"
    senha = "senha123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:5165/api/auth/login" `
    -Method Post `
    -Body $loginBody `
    -ContentType "application/json"

$loginResponse
$token = $loginResponse.token
Write-Host "Token JWT: $token"
```

#### 3. Usar o token em requisições protegidas (futuro)
```powershell
$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5165/api/atividades" `
    -Method Get `
    -Headers $headers
```

### Usando cURL

#### 1. Registrar
```bash
curl -X POST http://localhost:5165/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"nome\":\"Maria Silva\",\"email\":\"maria@teste.com\",\"senha\":\"senha123\",\"accountType\":\"responsavel\"}"
```

#### 2. Login
```bash
curl -X POST http://localhost:5165/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"maria@teste.com\",\"senha\":\"senha123\"}"
```

## 🔐 Detalhes Técnicos

### Token JWT
- **Algoritmo:** HMAC-SHA256
- **Validade:** 8 horas
- **Claims incluídos:**
  - `NameIdentifier`: ID do usuário
  - `Email`: Email do usuário
  - `AccountType`: Tipo de conta (responsavel/filho)

### Segurança
- ✅ Senhas nunca são armazenadas em texto plano
- ✅ BCrypt com salt automático
- ✅ Senhas não são retornadas em respostas da API
- ✅ Validação de token JWT em cada requisição protegida

## 📋 Próximos Passos

1. **Middleware de Autorização** - Proteger endpoints com `[Authorize]`
2. **Expandir Modelo de Dados** - Relacionamento Responsável-Filho
3. **CRUD Completo de Atividades** - Com validações de permissão
4. **Tratamento de Erros** - Middleware global
5. **Logging** - Rastreabilidade de eventos

## 🚨 Notas Importantes

⚠️ **PRODUÇÃO:** Antes de colocar em produção:
- Altere a chave JWT para uma chave forte e única
- Use variáveis de ambiente para armazenar secrets
- Configure HTTPS
- Implemente rate limiting
- Adicione validações adicionais
