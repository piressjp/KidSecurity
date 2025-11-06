# Guia: Testar API no iOS

## 📱 Configuração para iOS

### ✅ Configurações Aplicadas

1. **Frontend (React Native)**
   - URL da API: `http://192.168.0.217:5165/api`
   - Arquivo: `frontend/app/app/config/api.ts`

2. **Backend (API)**
   - Listening em: `http://0.0.0.0:5165` (aceita conexões de qualquer IP)
   - Arquivo: `backend/api/Properties/launchSettings.json`

### 🔥 Configurar Firewall (IMPORTANTE)

Para permitir que o iPhone acesse a API, execute como **Administrador**:

```powershell
cd C:\Users\Kaique\Desktop\tcc\KidSecurity\backend\api
.\configure-firewall.ps1
```

Ou manualmente no PowerShell (como Admin):
```powershell
New-NetFirewallRule -DisplayName "KidSecurity API" -Direction Inbound -LocalPort 5165 -Protocol TCP -Action Allow
```

### 🚀 Iniciar a API

```powershell
cd C:\Users\Kaique\Desktop\tcc\KidSecurity\backend\api
dotnet run
```

A API deve mostrar:
```
Now listening on: http://0.0.0.0:5165
```

### 📱 Iniciar o App no iOS

```bash
cd C:\Users\Kaique\Desktop\tcc\KidSecurity\frontend\app
npx expo start
```

Então:
1. Escaneie o QR code com a câmera do iPhone
2. Abra no Expo Go
3. Certifique-se de que o iPhone está na **mesma rede Wi-Fi** que o PC

### 🧪 Testar a Conexão

Teste se o iPhone consegue acessar a API:

**No navegador Safari do iPhone, acesse:**
```
http://192.168.0.217:5165/api/auth/login
```

Você deve ver um erro JSON (é esperado, pois não enviamos dados de login), mas isso confirma que a API está acessível.

### ❌ Problemas Comuns

1. **"Network request failed"**
   - Verifique se ambos (PC e iPhone) estão na mesma rede Wi-Fi
   - Confirme que o firewall está configurado
   - Teste acessar `http://192.168.0.217:5165` no Safari do iPhone

2. **"Connection refused"**
   - A API não está rodando
   - Execute `dotnet run` na pasta `backend/api`

3. **IP mudou**
   - IPs podem mudar ao reconectar ao Wi-Fi
   - Execute: `ipconfig | Select-String "IPv4"`
   - Atualize o IP em `frontend/app/app/config/api.ts`

### 📝 Informações da Rede

- **IP do PC:** `192.168.0.217`
- **Porta da API:** `5165`
- **URL completa:** `http://192.168.0.217:5165/api`

### 🔄 Se o IP mudar

1. Obter novo IP:
   ```powershell
   ipconfig | Select-String "IPv4"
   ```

2. Atualizar em `frontend/app/app/config/api.ts`:
   ```typescript
   development: 'http://SEU_NOVO_IP:5165/api',
   ```

3. Reiniciar o Expo (pressione `r` no terminal)
