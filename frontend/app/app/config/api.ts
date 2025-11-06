// Configuração da API
const API_CONFIG = {
  // URL da API em desenvolvimento
  // NOTA: Use o IP da máquina (192.168.0.217) para testar em dispositivos iOS/Android
  // Use 'localhost' apenas se estiver testando no navegador web
  development: 'http://192.168.0.217:5165/api',
  
  // URL da API em produção (ajustar quando fazer deploy)
  production: 'https://sua-api.com/api',
};

// Detecta o ambiente
const isDevelopment = __DEV__;

// Exporta a URL base da API
export const API_BASE_URL = isDevelopment 
  ? API_CONFIG.development 
  : API_CONFIG.production;

// URL do Hub SignalR
export const HUB_URL = isDevelopment 
  ? 'http://192.168.0.217:5165/hubs/realtime' 
  : 'https://sua-api.com/hubs/realtime';

// Endpoints da API
export const API_ENDPOINTS = {
  // Autenticação
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,
  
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
  USER_BY_ID: (userId: number) => `${API_BASE_URL}/users/${userId}`,
  DEVICE_STATUS: (userId: number) => `${API_BASE_URL}/users/${userId}/device-status`,
  UPLOAD_PROFILE_PHOTO: (userId: number) => `${API_BASE_URL}/users/${userId}/upload-photo`,
  SAVE_PUSH_TOKEN: (userId: number) => `${API_BASE_URL}/users/${userId}/push-token`,

  // Linking
  GENERATE_CODE: `${API_BASE_URL}/link/generate`,
  LINK_ACCOUNT: `${API_BASE_URL}/link/link`,
  MY_CHILDREN: `${API_BASE_URL}/link/my-children`,
};
