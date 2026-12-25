import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const WS_BASE_URL = import.meta.env.VITE_WS_URL || (API_BASE ? `${API_BASE}/ws` : '/ws');

type TopicHandler = (payload: unknown) => void;

class AeroHubWebSocketManager {
  private client: Client | null = null;
  private listeners = new Map<string, Set<TopicHandler>>();
  private stompSubs = new Map<string, StompSubscription>();

  connect() {
    if (this.client?.active) return;

    this.client = new Client({
      webSocketFactory: () => new SockJS(WS_BASE_URL),
      reconnectDelay: 8000,
      debug: () => {
        // silent in production/dev console
      },
      onConnect: () => {
        for (const topic of this.listeners.keys()) {
          this.ensureSubscribed(topic);
        }
      },
    });

    this.client.activate();
  }

  subscribe<T>(topic: string, handler: (data: T) => void): () => void {
    this.connect();

    let set = this.listeners.get(topic);
    if (!set) {
      set = new Set();
      this.listeners.set(topic, set);
    }
    const wrapped: TopicHandler = (raw) => handler(raw as T);
    set.add(wrapped);

    if (this.client?.connected) {
      this.ensureSubscribed(topic);
    }

    return () => {
      const currentSet = this.listeners.get(topic);
      if (currentSet) {
        currentSet.delete(wrapped);
        if (currentSet.size === 0) {
          this.listeners.delete(topic);
          this.stompSubs.get(topic)?.unsubscribe();
          this.stompSubs.delete(topic);
        }
      }
    };
  }

  private ensureSubscribed(topic: string) {
    if (!this.client?.connected || this.stompSubs.has(topic)) return;
    const sub = this.client.subscribe(topic, (msg: IMessage) => {
      try {
        const parsed = JSON.parse(msg.body);
        const handlers = this.listeners.get(topic);
        handlers?.forEach((fn) => fn(parsed));
      } catch {
        // ignore malformed frames
      }
    });
    this.stompSubs.set(topic, sub);
  }
}

export const websocketClient = new AeroHubWebSocketManager();
