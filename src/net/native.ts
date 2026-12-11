// Lazy loaders. The native socket modules only load when a phone starts a game,
// so the web preview keeps working.
export function tcpSocket(): any {
  const mod = require('react-native-tcp-socket');
  return mod?.default ?? mod;
}

export function udpSocket(): any {
  const mod = require('react-native-udp');
  return mod?.default ?? mod;
}
