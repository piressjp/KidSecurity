import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

/**
 * Serviço para monitorar e enviar dados do dispositivo do filho para o backend
 */
export class DeviceMonitoringService {
  private static updateInterval: ReturnType<typeof setInterval> | null = null;
  private static startTime: number = Date.now();

  /**
   * Inicia o monitoramento automático do dispositivo
   * Envia atualizações para o backend a cada 5 minutos
   */
  static async startMonitoring() {
    // Verificar se é conta filho
    const authRaw = await AsyncStorage.getItem('@kidsecurity:auth');
    if (!authRaw) return;
    
    const auth = JSON.parse(authRaw) as { userId: number; accountType: string; token?: string };
    if (auth.accountType !== 'filho') return;

    // Atualizar imediatamente
    await this.sendUpdate(auth.userId, auth.token);

    // Configurar atualização periódica a cada 5 minutos
    this.updateInterval = setInterval(async () => {
      await this.sendUpdate(auth.userId, auth.token);
    }, 1 * 60 * 1000);
  }

  /**
   * Para o monitoramento
   */
  static stopMonitoring() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  /**
   * Envia atualização de status do dispositivo para o backend
   */
  private static async sendUpdate(userId: number, token?: string) {
    try {
      // Calcular tempo de uso desde o início da sessão (em minutos)
      const tempoUsoHoje = Math.floor((Date.now() - this.startTime) / (1000 * 60));

      // Nível de bateria: tenta usar expo-battery dinamicamente se instalado
      let bateriaNivel = 85; // fallback padrão
      try {
        // @ts-ignore - import dinâmico opcional
        // Usa string concatenation para evitar erro de resolução quando o módulo não está instalado
        const Battery: any = await import('expo-' + 'battery');
        if (Battery?.getBatteryLevelAsync) {
          const level = await Battery.getBatteryLevelAsync();
          if (typeof level === 'number' && !isNaN(level)) {
            bateriaNivel = Math.round(level * 100);
          }
        }
      } catch {
        // módulo não instalado; mantém fallback
      }

      // Enviar para o backend
      const response = await fetch(API_ENDPOINTS.UPDATE_DEVICE_STATUS(userId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          TempoUsoHoje: tempoUsoHoje,
          BateriaNivel: bateriaNivel,
        }),
      });

      if (response.ok) {
        console.log('Status do dispositivo atualizado com sucesso');
      } else {
        console.warn('Falha ao atualizar status:', response.status);
      }
    } catch (error) {
      console.error('Erro ao enviar atualização de status:', error);
    }
  }

  /**
   * Reseta o contador de tempo de uso (chamar quando o app é iniciado pela primeira vez no dia)
   */
  static resetDailyUsage() {
    this.startTime = Date.now();
  }
}
