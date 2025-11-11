// Configuração da API
const API_CONFIG = {
  // URL da API em desenvolvimento
  // NOTA: Use o IP da máquina (192.168.0.217) para testar em dispositivos iOS/Android
  // Use 'localhost' apenas se estiver testando no navegador web
  development: 'http://172.20.10.2:5165/api',
  
  // URL da API em produção (ajustar quando fazer deploy)
  production: 'https://sua-api.com/api',
};

// Detecta o ambiente
const isDevelopment = __DEV__;

// Exporta a URL base da API
export const API_BASE_URL = isDevelopment 
  ? API_CONFIG.development 
  : API_CONFIG.production;

// Endpoints da API
export const API_ENDPOINTS = {
  // Autenticação
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,
  
  // Vinculação de contas
  LINK_GENERATE: `${API_BASE_URL}/link/generate`,
  LINK_VALIDATE: `${API_BASE_URL}/link/validate`,
  LINK_CHILDREN: (responsavelId: number | string) => `${API_BASE_URL}/link/children/${responsavelId}`,
  
  // Atividades
  ATIVIDADES: `${API_BASE_URL}/atividades`,
  ATIVIDADES_BY_FILHO: (filhoId: number) => `${API_BASE_URL}/atividades/filho/${filhoId}`,
  MARCAR_ATIVIDADE_CONCLUIDA: (atividadeId: number) => `${API_BASE_URL}/atividades/${atividadeId}/concluir`,
  DELETAR_ATIVIDADE: (atividadeId: number) => `${API_BASE_URL}/atividades/${atividadeId}`,
  
  // Lembretes
  LEMBRETES: `${API_BASE_URL}/lembretes`,
  LEMBRETES_BY_FILHO: (filhoId: number) => `${API_BASE_URL}/lembretes/filho/${filhoId}`,
  ATUALIZAR_LEMBRETE: (id: number) => `${API_BASE_URL}/lembretes/${id}`,
  DELETAR_LEMBRETE: (id: number) => `${API_BASE_URL}/lembretes/${id}`,
  
  // Usuários
  USERS: `${API_BASE_URL}/users`,
  USER_BY_ID: (userId: number | string) => `${API_BASE_URL}/users/${userId}`,
  UPDATE_DEVICE_STATUS: (userId: number | string) => `${API_BASE_URL}/users/${userId}/device-status`,
  SAVE_PUSH_TOKEN: (userId: number | string) => `${API_BASE_URL}/users/${userId}/push-token`,
  UPDATE_PROFILE_PHOTO: (userId: number | string) => `${API_BASE_URL}/users/${userId}/profile-photo`,
  UPLOAD_PROFILE_PHOTO: (userId: number | string) => `${API_BASE_URL}/users/${userId}/upload-photo`,
  
  // Notificações
  NOTIFICATIONS_BY_RESPONSAVEL: (responsavelId: number | string) => `${API_BASE_URL}/notifications/${responsavelId}`,
  NOTIFICATION_MARK_READ: (id: number | string) => `${API_BASE_URL}/notifications/${id}/read`,
  
  // Chat/Mensagens
  CHAT_CONVERSA: (userA: number | string, userB: number | string, take: number = 50, beforeId?: number) => {
    const params = new URLSearchParams();
    params.set('take', String(take));
    if (beforeId != null) params.set('beforeId', String(beforeId));
    return `${API_BASE_URL}/mensagens/conversa/${userA}/${userB}?${params.toString()}`;
  },
  CHAT_ENVIAR: `${API_BASE_URL}/mensagens`,
};
