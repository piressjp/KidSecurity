import * as SignalR from '@microsoft/signalr';
import { API_BASE_URL } from './api';

const HUB_BASE = API_BASE_URL.replace(/\/api$/, '');
const HUB_URL = `${HUB_BASE}/hubs/realtime`;

export type RealtimeHandlers = {
  onAtividadeAtualizada?: (action: 'created' | 'updated', atividade: any) => void;
  onAtividadeDeletada?: (atividadeId: number) => void;
  onLembreteAtualizado?: (action: 'created' | 'updated', lembrete: any) => void;
  onLembreteDeletado?: (lembreteId: number) => void;
  onLocationUpdated?: (payload: { childId: number; latitude: number; longitude: number; ts?: string }) => void;
};

export async function initRealtime(userId: number, token?: string, handlers: RealtimeHandlers = {}) {
  const connection = new SignalR.HubConnectionBuilder()
    .withUrl(HUB_URL, {
      skipNegotiation: true,
      transport: SignalR.HttpTransportType.WebSockets,
      accessTokenFactory: token ? () => token : undefined,
    })
    .withAutomaticReconnect()
    .build();

  // Attach handlers before start
  if (handlers.onAtividadeAtualizada) {
    connection.on('atividadeAtualizada', handlers.onAtividadeAtualizada);
  }
  if (handlers.onAtividadeDeletada) {
    connection.on('atividadeDeletada', handlers.onAtividadeDeletada);
  }
  if (handlers.onLembreteAtualizado) {
    connection.on('lembreteAtualizado', handlers.onLembreteAtualizado);
  }
  if (handlers.onLembreteDeletado) {
    connection.on('lembreteDeletado', handlers.onLembreteDeletado);
  }
  if (handlers.onLocationUpdated) {
    connection.on('locationUpdated', handlers.onLocationUpdated);
  }

  await connection.start();
  // Join user's group
  await connection.invoke('RegisterUser', userId);

  return connection;
}
