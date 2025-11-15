// API unified configuration (merged duplicate api.ts files)
// Tip: You can override the base URL at runtime using EXPO_PUBLIC_API_URL
// e.g., set EXPO_PUBLIC_API_URL=http://192.168.0.123:5165/api before starting the app/build
const API_CONFIG = {
  // Development base (adjust IP to your machine for device testing)
  development: 'http://192.168.0.160:5165/api',
  // Production base (placeholder – change when deploying)
  production: 'http://192.168.0.160:5165/api',
};

const isDevelopment = __DEV__;

const RUNTIME_API = (process.env as any)?.EXPO_PUBLIC_API_URL as string | 'http://192.168.0.160:5165/api';
export const API_BASE_URL = RUNTIME_API
  ?? (isDevelopment ? API_CONFIG.development : API_CONFIG.production);

// Derive hub base from API (ensures single source of truth)
export const HUB_BASE = API_BASE_URL.replace(/\/api$/, '');
export const HUB_URL = `${HUB_BASE}/hubs/realtime`;

export const API_ENDPOINTS = {
  // Auth
  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,

  // Linking / Vinculação
  LINK_GENERATE: `${API_BASE_URL}/link/generate`,
  LINK_VALIDATE: `${API_BASE_URL}/link/validate`,
  LINK_CHILDREN: (responsavelId: number | string) => `${API_BASE_URL}/link/children/${responsavelId}`,
  GENERATE_CODE: `${API_BASE_URL}/link/generate`, // legacy naming compatibility
  LINK_ACCOUNT: `${API_BASE_URL}/link/link`, // legacy
  MY_CHILDREN: `${API_BASE_URL}/link/my-children`, // legacy

  // Activities / Atividades
  ATIVIDADES: `${API_BASE_URL}/atividades`,
  ATIVIDADES_BY_FILHO: (filhoId: number | string) => `${API_BASE_URL}/atividades/filho/${filhoId}`,
  MARCAR_ATIVIDADE_CONCLUIDA: (atividadeId: number | string) => `${API_BASE_URL}/atividades/${atividadeId}/concluir`,
  DELETAR_ATIVIDADE: (atividadeId: number | string) => `${API_BASE_URL}/atividades/${atividadeId}`,

  // Reminders / Lembretes
  LEMBRETES: `${API_BASE_URL}/lembretes`,
  LEMBRETES_BY_FILHO: (filhoId: number | string) => `${API_BASE_URL}/lembretes/filho/${filhoId}`,
  ATUALIZAR_LEMBRETE: (id: number | string) => `${API_BASE_URL}/lembretes/${id}`,
  DELETAR_LEMBRETE: (id: number | string) => `${API_BASE_URL}/lembretes/${id}`,

  // Users / Usuários
  USERS: `${API_BASE_URL}/users`,
  USER_BY_ID: (userId: number | string) => `${API_BASE_URL}/users/${userId}`,
  DEVICE_STATUS: (userId: number | string) => `${API_BASE_URL}/users/${userId}/device-status`, // legacy name
  UPDATE_DEVICE_STATUS: (userId: number | string) => `${API_BASE_URL}/users/${userId}/device-status`,
  SAVE_PUSH_TOKEN: (userId: number | string) => `${API_BASE_URL}/users/${userId}/push-token`,
  UPDATE_PROFILE_PHOTO: (userId: number | string) => `${API_BASE_URL}/users/${userId}/profile-photo`,
  UPLOAD_PROFILE_PHOTO: (userId: number | string) => `${API_BASE_URL}/users/${userId}/upload-photo`,

  // Location / Localização
  CHILD_LOCATION: (childId: number | string) => `${API_BASE_URL}/users/${childId}/location`,
  UPDATE_CHILD_LOCATION: (childId: number | string) => `${API_BASE_URL}/users/${childId}/location`,

  // Notifications
  NOTIFICATIONS_BY_RESPONSAVEL: (responsavelId: number | string) => `${API_BASE_URL}/notifications/${responsavelId}`,
  NOTIFICATION_MARK_READ: (id: number | string) => `${API_BASE_URL}/notifications/${id}/read`,
  SEND_SOS: `${API_BASE_URL}/notifications/sos`,

  // Chat / Mensagens
  CHAT_CONVERSA: (userA: number | string, userB: number | string, take: number = 50, beforeId?: number) => {
    const params = new URLSearchParams();
    params.set('take', String(take));
    if (beforeId != null) params.set('beforeId', String(beforeId));
    return `${API_BASE_URL}/mensagens/conversa/${userA}/${userB}?${params.toString()}`;
  },
  CHAT_ENVIAR: `${API_BASE_URL}/mensagens`,
};

// Note: retained legacy keys (GENERATE_CODE, LINK_ACCOUNT, MY_CHILDREN, DEVICE_STATUS) for backward compatibility.
