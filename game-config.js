// Set this to the public HTTPS origin of the separately hosted game server.
// Example: "https://my-wormate-game.example.com"
// Leave empty only when the game server and website share the same origin.
window.WORMATE_GAME_SERVER = "http://140.245.52.38:24212";
(() => {
  const apiBase = new URL(window.WORMATE_GAME_SERVER || location.origin, location.href).origin;
  const socket = new URL('/game', apiBase);
  socket.protocol = socket.protocol === 'https:' ? 'wss:' : 'ws:';
  window.WORMATE_GAME_API = apiBase;
  window.WORMATE_GAME_WS = socket.toString();
})();
