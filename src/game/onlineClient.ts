import {
  ClientWsMessage,
  OnlineGameFrame,
  RoomStatePayload,
  ServerWsMessage,
} from './multiplayer';
import type { CaseCount, Difficulty, PlayerRole, TerrainTheme } from './types';

export interface OnlineClientCallbacks {
  onStatusChange: (status: 'disconnected' | 'connecting' | 'connected') => void;
  onRoomJoined: (clientId: string, room: RoomStatePayload) => void;
  onRoomState: (room: RoomStatePayload) => void;
  onError: (code: string, message: string) => void;
  onGameFrame: (frame: OnlineGameFrame) => void;
  onGameEvent: (evt: Extract<ServerWsMessage, { type: 'game_event' }>) => void;
}

export class OnlineRoomClient {
  private ws: WebSocket | null = null;
  private cb: OnlineClientCallbacks;
  private pendingMessages: ClientWsMessage[] = [];
  private lastInputX = 0;
  private lastInputY = 0;
  private lastInputSentAt = 0;
  private clientId: string | null = null;

  constructor(callbacks: OnlineClientCallbacks) {
    this.cb = callbacks;
  }

  public getClientId(): string | null {
    return this.clientId;
  }

  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  public connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${protocol}//${window.location.host}/ws`;
    this.cb.onStatusChange('connecting');
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      this.cb.onStatusChange('connected');
      const queued = [...this.pendingMessages];
      this.pendingMessages = [];
      for (const msg of queued) {
        this.send(msg);
      }
    };

    ws.onmessage = (event) => {
      let msg: ServerWsMessage;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (msg.type === 'room_joined') {
        this.clientId = msg.clientId;
        this.cb.onRoomJoined(msg.clientId, msg.room);
      } else if (msg.type === 'room_state') {
        this.cb.onRoomState(msg.room);
      } else if (msg.type === 'room_error') {
        this.cb.onError(msg.code, msg.message);
      } else if (msg.type === 'game_frame') {
        this.cb.onGameFrame(msg.frame);
      } else if (msg.type === 'game_event') {
        this.cb.onGameEvent(msg);
      }
    };

    ws.onclose = () => {
      if (this.ws === ws) this.ws = null;
      this.cb.onStatusChange('disconnected');
    };

    ws.onerror = () => {
      if (this.ws === ws) this.ws = null;
      this.cb.onStatusChange('disconnected');
    };
  }

  public disconnect(): void {
    this.pendingMessages = [];
    if (this.ws) {
      const ws = this.ws;
      this.ws = null;
      ws.close();
    }
    this.clientId = null;
  }

  private send(msg: ClientWsMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      if (msg.type !== 'input') {
        this.pendingMessages.push(msg);
      }
      this.connect();
      return;
    }
    this.ws.send(JSON.stringify(msg));
  }

  public createRoom(params: {
    name: string;
    terrain: TerrainTheme;
    difficulty: Difficulty;
    cases: CaseCount;
    role: PlayerRole;
  }): void {
    this.send({ type: 'create_room', ...params });
  }

  public joinRoom(params: { code: string; name: string; role: PlayerRole }): void {
    this.send({ type: 'join_room', ...params });
  }

  public leaveRoom(): void {
    if (this.isConnected()) {
      this.ws?.send(JSON.stringify({ type: 'leave_room' }));
    }
  }

  public setRole(role: PlayerRole): void {
    this.send({ type: 'set_role', role });
  }

  public updateSettings(settings: { terrain?: TerrainTheme; difficulty?: Difficulty; cases?: CaseCount }): void {
    this.send({ type: 'update_settings', ...settings });
  }

  public startMatch(): void {
    this.send({ type: 'start_match' });
  }

  public returnToLobby(): void {
    this.send({ type: 'return_lobby' });
  }

  public sendInput(dx: number, dy: number): void {
    if (!this.isConnected()) return;
    const now = performance.now();
    const changed = Math.abs(dx - this.lastInputX) > 0.04 || Math.abs(dy - this.lastInputY) > 0.04;
    if (!changed && now - this.lastInputSentAt < 180) return;
    this.lastInputX = dx;
    this.lastInputY = dy;
    this.lastInputSentAt = now;
    this.ws?.send(JSON.stringify({ type: 'input', dx, dy }));
  }

  public sendDash(): void {
    if (!this.isConnected()) return;
    this.ws?.send(JSON.stringify({ type: 'dash' }));
  }
}
