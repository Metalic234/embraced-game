import * as Network from 'expo-network';
import { MAX_PLAYERS, newId, roleHealth, rolePlan, shuffle, winnerOf, type RoleId } from '../data';
import {
  APP_ID,
  TCP_PORT,
  UDP_PORT,
  asText,
  encode,
  takeLines,
  type ClientMsg,
  type LogEntry,
  type Phase,
  type TimeOfDay,
  type View,
  type ViewPlayer,
  type Winner,
} from './protocol';
import { tcpSocket, udpSocket } from './native';

type Peer = {
  id: string;
  name: string;
  ready: boolean;
  alive: boolean;
  role: RoleId | null;
  socket: any;
  buffer: string;
  health: number;
  // A test player added in developer mode. It has no real socket.
  bot?: boolean;
};

export type HostPlayer = {
  id: string;
  name: string;
  ready: boolean;
  alive: boolean;
  role: RoleId | null;
  health: number;
};

export type HostSnapshot = {
  phase: Phase;
  time: TimeOfDay;
  night: number;
  winner: Winner;
  ip: string;
  game: string;
  error: string | null;
  players: HostPlayer[];
  log: LogEntry[];
  canStart: boolean;
  allReady: boolean;
};

export class LanHost {
  game: string;
  phase: Phase = 'lobby';
  time: TimeOfDay = 'night';
  night = 1;
  winner: Winner = null;
  log: LogEntry[] = [];
  ip = '';
  error: string | null = null;
  onChange: (snap: HostSnapshot) => void = () => {};

  private peers = new Map<string, Peer>();
  private server: any = null;
  private udp: any = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(game: string) {
    this.game = game;
  }

  snapshot(): HostSnapshot {
    const players: HostPlayer[] = [...this.peers.values()]
      .filter((p) => p.name)
      .map((p) => ({
        id: p.id,
        name: p.name,
        ready: p.ready,
        alive: p.alive,
        role: p.role,
        health: p.health,
      }));
    const allReady = players.length > 0 && players.every((p) => p.ready);
    return {
      phase: this.phase,
      time: this.time,
      night: this.night,
      winner: this.winner,
      ip: this.ip,
      game: this.game,
      error: this.error,
      players,
      log: [...this.log],
      canStart: this.phase === 'lobby' && players.length >= 3 && allReady,
      allReady,
    };
  }

  private emit() {
    this.onChange(this.snapshot());
  }

  async start() {
    try {
      const ip = await Network.getIpAddressAsync();
      if (ip && ip !== '0.0.0.0') this.ip = ip;
    } catch {
      // Keep going. The IP is only a helper for the host screen.
    }

    try {
      const net = tcpSocket();
      this.server = net.createServer((socket: any) => this.attach(socket));
      this.server.on('error', (e: any) => {
        this.error = String(e?.message ?? e);
        this.emit();
      });
      this.server.listen({ port: TCP_PORT, host: '0.0.0.0' });
    } catch (e) {
      this.error = String(e);
    }

    this.startBeacon();
    this.emit();
  }

  private startBeacon() {
    try {
      const dgram = udpSocket();
      const sock = dgram.createSocket({ type: 'udp4' });
      sock.on('error', () => {});
      sock.once('listening', () => {
        try {
          if (typeof sock.setBroadcast === 'function') sock.setBroadcast(true);
        } catch {
          // Some devices refuse broadcast. The IP entry still works.
        }
        const beacon = () => this.sendBeacon(sock);
        beacon();
        this.timer = setInterval(beacon, 1200);
      });
      sock.bind(UDP_PORT + 1);
      this.udp = sock;
    } catch {
      // Discovery is optional. Players can type the IP.
    }
  }

  private sendBeacon(sock: any) {
    const payload = JSON.stringify({ app: APP_ID, game: this.game, port: TCP_PORT });
    const targets = ['255.255.255.255'];
    if (this.ip && this.ip.includes('.')) {
      targets.push(this.ip.replace(/\.\d+$/, '.255'));
    }
    for (const host of targets) {
      try {
        sock.send(payload, undefined, undefined, UDP_PORT, host, () => {});
      } catch {
        // Ignore a single failed broadcast.
      }
    }
  }

  private attach(socket: any) {
    const peer: Peer = {
      id: newId('c'),
      name: '',
      ready: false,
      alive: true,
      role: null,
      socket,
      buffer: '',
      health: 1,
    };
    this.peers.set(peer.id, peer);

    try {
      if (typeof socket.setEncoding === 'function') socket.setEncoding('utf8');
      if (typeof socket.setNoDelay === 'function') socket.setNoDelay(true);
    } catch {}

    socket.on('data', (data: any) => {
      const { lines, rest } = takeLines(peer.buffer, asText(data));
      peer.buffer = rest;
      for (const msg of lines) this.handle(peer, msg);
    });
    socket.on('error', () => {});
    socket.on('close', () => {
      this.peers.delete(peer.id);
      this.broadcast();
    });
  }

  private handle(peer: Peer, msg: any) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'hello') {
      const name = String(msg.name ?? '').trim().slice(0, 14) || 'Player';
      if (!peer.name) peer.name = name;
      this.broadcast();
      return;
    }
    if (msg.t === 'ready' && this.phase === 'lobby') {
      peer.ready = !!msg.ready;
      this.broadcast();
    }
  }

  private viewFor(peer: Peer): View {
    const peers = [...this.peers.values()].filter((p) => p.name);
    const players: ViewPlayer[] = peers.map((p) => ({
      id: p.id,
      name: p.name,
      ready: p.ready,
      alive: p.alive,
      role:
        p.id === peer.id || !p.alive || this.phase === 'over'
          ? p.role ?? undefined
          : undefined,
      health: p.id === peer.id || this.phase === 'over' ? p.health : undefined,
    }));
    const mates =
      peer.role === 'mafia'
        ? peers.filter((p) => p.id !== peer.id && p.role === 'mafia').map((p) => p.name)
        : [];
    return {
      t: 'view',
      app: APP_ID,
      phase: this.phase,
      game: this.game,
      time: this.time,
      you: { id: peer.id, name: peer.name, role: peer.role, alive: peer.alive, health: peer.health },
      players,
      mates,
      night: this.night,
      winner: this.winner,
      log: [...this.log],
    };
  }

  private broadcast() {
    for (const peer of this.peers.values()) {
      if (!peer.socket) continue;
      try {
        peer.socket.write(encode(this.viewFor(peer)));
      } catch {
        // A dead socket is removed by its close event.
      }
    }
    this.emit();
  }

  // Developer mode: put test players in the lobby, so one phone can run a full game.
  addBot(name: string) {
    if (this.phase !== 'lobby' || this.peers.size >= MAX_PLAYERS) return null;
    const peer: Peer = {
      id: newId('bot'),
      name,
      ready: true,
      alive: true,
      role: null,
      socket: null,
      buffer: '',
      health: 1,
      bot: true,
    };
    this.peers.set(peer.id, peer);
    this.broadcast();
    return peer.id;
  }

  addBots(count: number) {
    for (let i = 0; i < count; i++) this.addBot(`P${i + 1}`);
  }

  // The screen one player sees on their own phone. Developer mode uses it to test the client.
  viewForPlayer(id: string): View | null {
    const peer = this.peers.get(id);
    return peer ? this.viewFor(peer) : null;
  }

  startGame() {
    if (this.phase !== 'lobby') return;
    const peers = [...this.peers.values()].filter((p) => p.name);
    if (peers.length < 3) return;
    if (!peers.every((p) => p.ready)) return;
    const roles = shuffle(rolePlan(peers.length));
    peers.forEach((p, i) => {
      p.role = roles[i];
      p.alive = true;
      p.health = roleHealth(roles[i]);
    });
    this.phase = 'playing';
    this.night = 1;
    this.log = [];
    this.winner = null;
    this.broadcast();
  }

  eliminate(id: string) {
    if (this.phase !== 'playing') return;
    const peer = this.peers.get(id);
    if (!peer || !peer.name || !peer.alive || !peer.role) return;
    // Die Hard has 2 health. The first hit only takes one health.
    if (peer.health > 1) {
      peer.health -= 1;
      this.time = 'day';
      this.broadcast();
      return;
    }
    peer.alive = false;
    this.log = [...this.log, { night: this.night, name: peer.name, role: peer.role }];
    // The hit happened at night, so the table moves to day. The host starts
    // the next night by hand.
    this.time = 'day';
    const alive = [...this.peers.values()]
      .filter((p) => p.name && p.alive && p.role)
      .map((p) => ({ role: p.role as RoleId }));
    this.winner = winnerOf(alive);
    if (this.winner) this.phase = 'over';
    this.broadcast();
  }

  // Host control: show day or night on every phone.
  setTime(time: TimeOfDay) {
    if (this.phase !== 'playing' || this.time === time) return;
    this.time = time;
    this.broadcast();
  }

  // Host control: close the day and start the next night.
  nextNight() {
    if (this.phase !== 'playing') return;
    this.night += 1;
    this.time = 'night';
    this.broadcast();
  }

  // Host control: drop a player from the table. Their phone leaves the game.
  removePlayer(id: string) {
    const peer = this.peers.get(id);
    if (!peer) return;
    try {
      peer.socket?.destroy?.();
    } catch {}
    this.peers.delete(id);
    if (this.phase === 'playing') {
      const alive = [...this.peers.values()]
        .filter((p) => p.name && p.alive && p.role)
        .map((p) => ({ role: p.role as RoleId }));
      const winner = winnerOf(alive);
      if (winner) {
        this.winner = winner;
        this.phase = 'over';
      }
    }
    this.broadcast();
  }

  undo() {
    if (this.log.length === 0) return;
    const last = this.log[this.log.length - 1];
    this.log = this.log.slice(0, -1);
    const peer = [...this.peers.values()].find((p) => p.name === last.name && !p.alive);
    if (peer) {
      peer.alive = true;
      peer.health = peer.role ? roleHealth(peer.role) : 1;
    }
    this.winner = null;
    this.phase = 'playing';
    this.time = 'day';
    this.broadcast();
  }

  newRound() {
    for (const peer of this.peers.values()) {
      peer.alive = true;
      // Test players stay ready, so a new round can start at once.
      peer.ready = !!peer.bot;
      peer.role = null;
      peer.health = 1;
    }
    this.phase = 'lobby';
    this.time = 'night';
    this.night = 1;
    this.log = [];
    this.winner = null;
    this.broadcast();
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    try {
      this.udp?.close();
    } catch {}
    this.udp = null;
    try {
      this.server?.close();
    } catch {}
    this.server = null;
    this.peers.clear();
  }
}

export type FoundGame = { key: string; game: string; ip: string; port: number; seenAt: number };

export function discoverGames(onChange: (games: FoundGame[]) => void) {
  let games: FoundGame[] = [];
  let sock: any = null;

  try {
    const dgram = udpSocket();
    sock = dgram.createSocket({ type: 'udp4' });
    sock.on('message', (msg: any, rinfo: any) => {
      let beacon: any = null;
      try {
        beacon = JSON.parse(asText(msg));
      } catch {
        return;
      }
      if (!beacon || beacon.app !== APP_ID) return;
      const ip = String(rinfo?.address ?? beacon.ip ?? '');
      if (!ip) return;
      const port = Number(beacon.port) || TCP_PORT;
      const key = `${ip}:${port}`;
      games = games.filter((g) => g.key !== key);
      games.push({
        key,
        game: String(beacon.game ?? 'Embraced'),
        ip,
        port,
        seenAt: Date.now(),
      });
      onChange([...games]);
    });
    sock.on('error', () => {});
    sock.bind(UDP_PORT);
  } catch {
    // Discovery failed. The player can still type the IP.
  }

  const prune = setInterval(() => {
    const fresh = games.filter((g) => Date.now() - g.seenAt < 5000);
    if (fresh.length !== games.length) {
      games = fresh;
      onChange([...games]);
    }
  }, 1500);

  return () => {
    clearInterval(prune);
    try {
      sock?.close();
    } catch {}
  };
}

export type ClientStatus = 'idle' | 'connecting' | 'joined' | 'closed' | 'error';

export class LanClient {
  view: View | null = null;
  status: ClientStatus = 'idle';
  onView: (view: View | null) => void = () => {};
  onStatus: (status: ClientStatus) => void = () => {};

  private socket: any = null;
  private buffer = '';

  connect(ip: string, port: number, name: string) {
    this.close();
    this.status = 'connecting';
    this.onStatus(this.status);
    try {
      const net = tcpSocket();
      this.socket = net.createConnection({ port, host: ip, connectTimeout: 6000 }, () => {
        this.status = 'joined';
        this.onStatus(this.status);
        this.send({ t: 'hello', name });
      });
      const socket = this.socket;
      if (typeof socket.setEncoding === 'function') socket.setEncoding('utf8');
      socket.on('data', (data: any) => {
        const { lines, rest } = takeLines(this.buffer, asText(data));
        this.buffer = rest;
        for (const msg of lines) {
          if (msg && msg.t === 'view') {
            this.view = msg as View;
            this.onView(this.view);
          }
        }
      });
      socket.on('error', () => {
        this.status = 'error';
        this.onStatus(this.status);
      });
      socket.on('close', () => {
        if (this.status !== 'error') this.status = 'closed';
        this.onStatus(this.status);
      });
    } catch {
      this.status = 'error';
      this.onStatus(this.status);
    }
  }

  setReady(ready: boolean) {
    this.send({ t: 'ready', ready });
  }

  private send(msg: ClientMsg) {
    try {
      this.socket?.write(encode(msg));
    } catch {
      // The caller sees the closed status.
    }
  }

  close() {
    try {
      this.socket?.destroy();
    } catch {}
    this.socket = null;
    this.view = null;
    this.buffer = '';
  }
}
