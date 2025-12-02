# Acesso Remoto Rápido à API KidSecurity

Este guia mostra 3 maneiras de usar o aplicativo fora da mesma rede Wi‑Fi (incluindo dados móveis) para apresentação de TCC.

## 1. Cloudflare Tunnel (mais simples, sem cadastro para túnel efêmero)

1. Baixe o binário:
   ```powershell
   Invoke-WebRequest -Uri https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe -OutFile cloudflared.exe
   ```
2. Inicie a API local (perfil que escuta em 0.0.0.0):
   ```powershell
   cd backend\api
   dotnet run --launch-profile http
   ```
3. Em outro terminal, execute o túnel:
   ```powershell
   .\cloudflared.exe tunnel --url http://localhost:5165
   ```
4. Copie a URL `https://<algo>.trycloudflare.com` exibida.
5. No terminal do Expo:
   ```powershell
   cd frontend\app
   $env:EXPO_PUBLIC_API_URL="https://<algo>.trycloudflare.com/api"; npx expo start --clear
   ```
6. Abra o app no dispositivo (dados móveis liberados). WebSockets (SignalR) funcionam automaticamente.

Observação: Cada execução gera uma nova URL. Se quiser domínio estável, crie conta Cloudflare, faça `cloudflared login` e crie um túnel nomeado.

## 2. Ngrok (boa alternativa)

1. Instale (se tiver Chocolatey):
   ```powershell
   choco install ngrok -y
   ```
   Ou baixe em https://ngrok.com/download e coloque o executável no PATH.
2. Autentique (uma vez):
   ```powershell
   ngrok config add-authtoken <SEU_TOKEN>
   ```
3. Inicie a API:
   ```powershell
   cd backend\api
   dotnet run --launch-profile http
   ```
4. Exponha:
   ```powershell
   ngrok http 5165
   ```
5. Pegue a URL HTTPS (ex: `https://abcd1234.ngrok-free.app`).
6. Expor ao app:
   ```powershell
   cd frontend\app
   $env:EXPO_PUBLIC_API_URL="https://abcd1234.ngrok-free.app/api"; npx expo start --clear
   ```

## 3. Deploy rápido gratuito (Render / Railway)

Caso queira URL estável sem túnel:

- Suba o repositório para GitHub.
- Render: criar novo Web Service
  - Root: `backend/api`
  - Build Command: `dotnet publish api.csproj -c Release -o out`
  - Start Command: `dotnet out/api.dll`
  - Adicionar Disk se quiser persistir o arquivo `app.db` (SQLite).
- Ajustar `API_BASE_URL` no frontend (`.env` ou EAS) para a URL Render: `https://<servico>.onrender.com/api`.

## CORS / WebSockets
A aplicação já usa:
```csharp
policy.AllowAnyHeader().AllowAnyMethod().AllowCredentials().SetIsOriginAllowed(_ => true);
```
Isso permite origens remotas de forma ampla (ok para DEMO). Para produção, restrinja origens específicas.

## Checklist para apresentação
1. Abrir terminal 1: iniciar API `dotnet run --launch-profile http`.
2. Abrir terminal 2: iniciar túnel (Cloudflare ou ngrok).
3. Copiar URL pública gerada.
4. Abrir terminal 3: setar `EXPO_PUBLIC_API_URL` e iniciar `npx expo start --clear`.
5. Abrir app no celular (Wi‑Fi diferente ou dados móveis) e realizar:
   - Login
   - Envio de mensagem (SignalR)
   - Atualização de foto (ver se carrega com novo host dinâmico)
   - Recebimento de notificação / localização (se configurado)
6. Mostrar que a API está respondendo via domínio público (logs no túnel).

## Problemas Comuns
- Erro 502/504 no túnel: ver se API realmente está rodando na porta 5165.
- Imagem não carrega: conferir se o caminho do upload usa host old; patch aplicado substitui automaticamente hosts localhost/127.0.0.1.
- Token JWT inválido: limpar dados do app (`AsyncStorage`) e refazer login.

## Encerramento
Para produção real: usar HTTPS nativo, restringir CORS, mover banco para serviço gerenciado ou migrar para Postgres. Para a banca, o túnel é suficiente.
