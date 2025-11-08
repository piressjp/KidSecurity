# INSTRUÇÕES PARA CONFIGURAR O FIREWALL DO WINDOWS

## Método 1: Via Interface Gráfica (Recomendado)

1. Pressione `Win + R` e digite: `wf.msc`
2. Clique em "Regras de Entrada" (Inbound Rules)
3. No painel direito, clique em "Nova Regra..." (New Rule)
4. Selecione "Porta" (Port) → Avançar
5. Selecione TCP e digite: 5165 → Avançar
6. Selecione "Permitir a conexão" (Allow the connection) → Avançar
7. Marque: Domínio, Privado (Domain, Private) → Avançar
8. Nome: "KidSecurity API Port 5165" → Concluir

## Método 2: Via PowerShell (Como Administrador)

1. Clique direito no PowerShell → "Executar como Administrador"
2. Execute:
```powershell
New-NetFirewallRule -DisplayName "KidSecurity API Port 5165" -Direction Inbound -LocalPort 5165 -Protocol TCP -Action Allow -Profile Domain,Private
```

## Método 3: Via Prompt de Comando (Como Administrador)

```cmd
netsh advfirewall firewall add rule name="KidSecurity API Port 5165" dir=in action=allow protocol=TCP localport=5165
```

## Verificar se funcionou

Após configurar, teste no PowerShell:
```powershell
Test-NetConnection -ComputerName 192.168.0.217 -Port 5165
```

Se mostrar "TcpTestSucceeded : True", está funcionando!
