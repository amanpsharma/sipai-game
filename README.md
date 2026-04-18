# Raja Mantri · Sipahi · Chor

A real-time 4-player digital version of the classic **King–Minister–Soldier–Thief** game. Expo + React Native frontend with a Node.js + Socket.IO backend.

## Project Structure

```
game-s/
├── app/              # expo-router screens
├── src/              # components, context, theme, socket client
├── server/           # Node.js + Socket.IO + TypeScript backend
├── app.json          # Expo config
└── package.json      # Expo app
```

## Prerequisites
- Node.js 18+
- Expo Go app on your phone (or iOS/Android simulator)

## Run the backend

```bash
cd server
npm install
npm run dev          # starts on http://localhost:4000
```

Health check: `curl http://localhost:4000/health`

## Run the Expo app

From the `game-s` root:

```bash
npm install --legacy-peer-deps
npx expo start
```

Then scan the QR code with Expo Go, or press `i` / `a` for iOS / Android simulator.

### Pointing the app at a real server
By default the app auto-detects the LAN host from Expo and connects to port **4000** on that host. Override with:

```bash
EXPO_PUBLIC_SERVER_URL=http://192.168.1.20:4000 npx expo start
```

If you run the server on a different machine, set `EXPO_PUBLIC_SERVER_URL` to its LAN IP so the phone can reach it.

## Gameplay

- 4 players join a room (private 5-letter code, or "Quick Match" queue)
- Host starts the game → roles are shuffled server-side
- Each player sees only their own role
- Flow: **King** commands → **Minister** relays → **Soldier** picks a suspect (15s timer)
- If Soldier guesses right: scores stand  
  If wrong: Soldier score → 0, Thief gains 500
- Host advances to the next round; up to 10 rounds per match

### Role points

| Role       | Starting pts |
|------------|--------------|
| 👑 King     | 1000         |
| 🎩 Minister | 800          |
| 🗡️ Soldier  | 500          |
| 🦝 Thief    | 0            |

## Notes
- No DB yet — scores live only inside a running match.
- Auth is skipped for v1 (name-entry only).
- `peer` dep conflicts require `npm install --legacy-peer-deps` at the app root.
