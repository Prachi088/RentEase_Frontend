import { API_BASE_URL } from '../constants';
import { apiClient } from './api/apiClient';

export interface ChatConversation {
  id: string; partnerId: string; partnerName: string; partnerRole: string; partnerAvatar?: string;
  listingId?: string; listingTitle?: string; lastMessage: string; lastMessageTime: string; unreadCount: number;
}
export interface ChatMessage {
  id: string; conversationId: string; senderId: string; senderName: string; text: string; timestamp: string; isRead: boolean;
}
export const chatService = {
  list: () => apiClient.get<ChatConversation[]>('/v1/conversations'),
  open: (brokerId?: string, listingId?: string) => apiClient.post<ChatConversation>('/v1/conversations/open', { brokerId, listingId }),
  messages: (id: string) => apiClient.get<ChatMessage[]>(`/v1/conversations/${encodeURIComponent(id)}/messages`),
  markRead: (id: string) => apiClient.post<void>(`/v1/conversations/${encodeURIComponent(id)}/read`),
};

export function connectChat(onMessage: (message: ChatMessage) => void, onState: (connected: boolean) => void): () => void {
  const token = localStorage.getItem('rentease_auth_token');
  if (!token) { onState(false); return () => undefined; }
  const api = new URL(API_BASE_URL);
  const scheme = api.protocol === 'https:' ? 'wss:' : 'ws:';
  let socket: WebSocket;
  let connected = false;
  let closedByUser = false;
  let retry: number | undefined;
  const sendFrame = (frame: string) => { if (socket?.readyState === WebSocket.OPEN) socket.send(`${frame}\u0000`); };
  const openSocket = () => {
   if (closedByUser) return;
   socket = new WebSocket(`${scheme}//${api.host}/ws`);
   (window as Window & { __rentEaseChatSocket?: WebSocket }).__rentEaseChatSocket = socket;
   socket.onopen = () => sendFrame(`CONNECT\naccept-version:1.2\nheart-beat:10000,10000\nAuthorization:Bearer ${token}\n\n`);
   socket.onmessage = (event) => {
    const frames = String(event.data).split('\u0000').filter(Boolean);
    for (const frame of frames) {
      const split = frame.indexOf('\n\n');
      if (split < 0) continue;
      const command = frame.slice(0, frame.indexOf('\n'));
      const headers = frame.slice(frame.indexOf('\n') + 1, split);
      const body = frame.slice(split + 2);
      if (command === 'CONNECTED' && !connected) {
        connected = true; onState(true);
        sendFrame('SUBSCRIBE\nid:rent-ease-inbox\ndestination:/user/queue/messages\nack:auto\n\n');
      }
      if (command === 'MESSAGE') { try { onMessage(JSON.parse(body) as ChatMessage); } catch { /* Ignore malformed server frames. */ } }
      if (command === 'ERROR') onState(false);
    }
   };
   socket.onclose = () => { connected = false; onState(false); if (!closedByUser) retry = window.setTimeout(openSocket, 2500); };
  };
  openSocket();
  return () => { closedByUser = true; if (retry) window.clearTimeout(retry); if (socket?.readyState === WebSocket.OPEN) sendFrame('DISCONNECT\n\n'); socket?.close(); delete (window as Window & { __rentEaseChatSocket?: WebSocket }).__rentEaseChatSocket; };
}

export function publishChatMessage(conversationId: string, text: string): boolean {
  const socket = (window as Window & { __rentEaseChatSocket?: WebSocket }).__rentEaseChatSocket;
  if (!socket || socket.readyState !== WebSocket.OPEN) return false;
  const body = JSON.stringify({ conversationId, text });
  socket.send(`SEND\ndestination:/app/chat.send\ncontent-type:application/json\ncontent-length:${new TextEncoder().encode(body).length}\n\n${body}\u0000`);
  return true;
}
