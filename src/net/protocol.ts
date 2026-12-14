import type { RoleId } from '../data';

export const TCP_PORT = 50880;
export const UDP_PORT = 50881;
export const APP_ID = 'embraced-lan-v1';

export type Phase = 'lobby' | 'playing' | 'over';
export type Winner = 'villagers' | 'mafia' | null;
// The host moves the table between night and day.
export type TimeOfDay = 'night' | 'day';

export type ViewPlayer = {
  id: string;
  name: string;
  ready: boolean;
  alive: boolean;
  role?: RoleId;
  health?: number;
};

export type LogEntry = { night: number; name: string; role: RoleId };

export type View = {
  t: 'view';
  app: string;
  phase: Phase;
  game: string;
  you: { id: string; name: string; role: RoleId | null; alive: boolean; health?: number } | null;
  players: ViewPlayer[];
  mates: string[];
  time: TimeOfDay;
  night: number;
  winner: Winner;
  log: LogEntry[];
};

export type ClientMsg = { t: 'hello'; name: string } | { t: 'ready'; ready: boolean };

export type Beacon = { app: string; game: string; port: number };

export function encode(msg: object) {
  return JSON.stringify(msg) + '\n';
}

export function takeLines(buffer: string, chunk: string) {
  const merged = buffer + chunk;
  const parts = merged.split('\n');
  const rest = parts.pop() ?? '';
  const lines: any[] = [];
  for (const part of parts) {
    const text = part.trim();
    if (!text) continue;
    try {
      lines.push(JSON.parse(text));
    } catch {
      // Ignore a broken line. Keep the connection alive.
    }
  }
  return { lines, rest };
}

export function asText(data: unknown): string {
  if (typeof data === 'string') return data;
  const anyData = data as any;
  if (anyData && typeof anyData.toString === 'function') {
    try {
      return anyData.toString('utf8');
    } catch {
      return String(anyData);
    }
  }
  return String(data);
}
