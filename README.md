# W17 Static Website (updated from public.zip)

This folder contains the static browser client and assets from the updated `public.zip`. It is intended for Vercel or another static host. The Node.js game server remains separately deployed and is not included here.

## Configure the game server

Edit `game-config.js` and set `window.WORMATE_GAME_SERVER` to the public HTTPS origin of the separate game server (no `/game` suffix and no trailing slash). The config derives the API origin and `wss://.../game` WebSocket URL.

Upload the **contents** of this folder to the static host. Set the game server's `WEBSITE_ORIGIN` environment variable to the exact website origin. Keep `WORMATE_ADMIN_KEY` only on the game server; it must never be placed in this website bundle.

See `README-DEPLOYMENT.md` for the complete two-host deployment and verification instructions.
