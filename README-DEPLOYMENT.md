# Wormate 2017 — split hosting package

This package separates the archived W17 project into two deployables:

- `website/` — static browser files only (HTML, CSS, JavaScript, textures and images).
- `game-server/` — Node.js simulation, bots, networking, API and WebSocket service. It does **not** serve website files.

The original game simulation, bot logic, client packet protocol and 40 Hz simulation step are retained. Initial server-spawned bots now start between **500 and 1,000 score inclusive**. Player starts, manually added bots and bot respawns retain their previous starting score of 16.

## 1. Deploy the game server first

Deploy the contents of `game-server/` as a Node.js web service on a provider that supports persistent WebSocket connections.

- Runtime: Node.js 20 or newer.
- Install command: `npm install --omit=dev`
- Start command: `npm start`
- Bind/port: the server listens on `0.0.0.0` and uses the provider's `PORT` environment variable.
- Health check path: `/health`
- WebSocket path: `/game` (public URL will be `wss://YOUR-GAME-HOST/game` when HTTPS is enabled).

Set these environment variables on the game-server service:

| Variable | Required | Value |
| --- | --- | --- |
| `WEBSITE_ORIGIN` | Yes for a separate website host | Exact website origin, including scheme, e.g. `https://your-site.example`. Do not add a path or trailing slash. Multiple origins may be comma-separated. |
| `WORMATE_ADMIN_KEY` | Recommended | A private random secret of at least 32 characters. Generate one with `openssl rand -base64 32`. Do not put it in website files or share it publicly. |
| `BOTS` | No | Startup bot count; defaults to `300`. |
| `WORMATE_BOT_SCORES` | No | Full path for saved bot score records. Defaults to `game-server/.data/bot-scores.json`. |
| `WORMATE_PROFILE_RESETS` | No | Full path for profile-reset epochs. Defaults to `game-server/.data/profile-resets.json`. |
| `WORMATE_ADMIN_KEY_FILE` | No | File path for the generated admin key when `WORMATE_ADMIN_KEY` is not set. Defaults to `game-server/.data/admin-key.txt`. |

For persistent bot records, profile resets and generated admin keys, attach a persistent disk/volume and place these files on it using the corresponding path environment variables. If the host uses an ephemeral filesystem, saved data may be lost when the service is replaced.

After deployment, open `https://YOUR-GAME-HOST/health`. The response should identify `wormate-2017-game-server` and report `tickRate: 40`.

## 2. Point the website at the game server

Open `website/game-config.js`. Set `WORMATE_GAME_SERVER` to the **HTTPS origin** of the game server, with no `/game` suffix and no trailing slash:

```js
window.WORMATE_GAME_SERVER = "https://YOUR-GAME-HOST";
```

The config automatically derives:

- API base: `https://YOUR-GAME-HOST`
- WebSocket: `wss://YOUR-GAME-HOST/game`

Then deploy the **contents of `website/`** to any static website host. Set the exact resulting site origin in the game server's `WEBSITE_ORIGIN` environment variable. If you change the website's domain later, update `WEBSITE_ORIGIN` on the game server too.

The site must use HTTPS when the game server uses HTTPS/WSS. A secure website cannot connect to an insecure `ws://` service because browsers block mixed content.

## 3. Verify the connection

1. `https://YOUR-GAME-HOST/health` returns JSON with `ok: true` and `tickRate: 40`.
2. Open the website host and press Play. The browser's network panel should show a WebSocket connection to `wss://YOUR-GAME-HOST/game` with status `101 Switching Protocols`.
3. Open the leaderboard. It reads `/api/state` from the game host and refreshes every 3 seconds.
4. Admin login uses the game host's `/api/admin/login` endpoint. The signed session token is kept in that browser tab's session storage and sent to the game server; the admin key itself is never included in the website bundle.

## Important notes

- Do not deploy `game-server/` as a static site. It must run as a Node.js service with WebSocket support.
- Do not set `WEBSITE_ORIGIN=*`. Credentialed CORS is intentionally limited to the configured website origin(s).
- Keep `WORMATE_ADMIN_KEY` private. If no environment key is configured, the server generates one in `.data/admin-key.txt`; retrieve it securely from the persistent server filesystem before signing in.
- `website/game-config.js` is the only website-side file that needs editing to set the game server address.
- The same-origin fallback remains available by leaving `WORMATE_GAME_SERVER` empty, but split hosting requires setting it to the game service's HTTPS origin.
