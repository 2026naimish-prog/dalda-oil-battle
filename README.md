# Dalda Oil Battle Royale — online starter

This is a browser-based 3D/WebGL multiplayer starter with:
- public matchmaking (2-player queue)
- private room codes
- third-person camera and industrial arena
- Dalda-can character prop and yellow oil-spray hit events
- the supplied photo stored as `public/assets/player1-photo.jpeg` for use in the Player 1 character-art pipeline

## Run locally
1. Install Node.js 18+
2. In this folder run `npm install`
3. Run `npm start`
4. Open `http://localhost:3000`

## Deploy for two phones
Deploy this Node app to a host that supports persistent WebSocket connections (for example Render, Railway, Fly.io, or a VPS). Set the start command to `npm start`. Use the resulting HTTPS URL on both phones.

## Important prototype limitations
This is a first online networking prototype, not a finished commercial game. It has a basic arena and capsule placeholder characters; the supplied photo is included as a reference asset but is not yet converted into a fully animated 3D character model. Public matchmaking currently pairs two players per room. Add server-side authoritative movement, collision/line-of-sight validation, rate limiting, anti-cheat, reconnection, matchmaking regions, sound, mobile joystick polish, and proper rigged 3D character assets before public release. The current spray hit check is intentionally simple and needs production hardening.
