import express from "express";
import http from "http";
import cors from "cors";
import { Server, Socket } from "socket.io";
import {
  Room,
  addPlayer,
  createRoom,
  makeRoomCode,
  publicState,
  resolveSoldier,
  startRound,
} from "./game";
import { PrivateYou, Role } from "./types";

const PORT = Number(process.env.PORT ?? 4000);
const SOLDIER_TIMEOUT_MS = 15_000;

const app = express();
app.use(cors({ origin: "*" }));
app.get("/", (_req, res) => res.json({ ok: true, service: "game-s-server" }));
app.get("/health", (_req, res) => res.json({ ok: true, rooms: rooms.size }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const rooms = new Map<string, Room>();
const socketRoom = new Map<string, string>();
const queue: string[] = [];

function pushPublic(room: Room, opts?: { revealRoles?: boolean }) {
  io.to(room.code).emit("room:state", publicState(room, opts?.revealRoles ?? false));
}

function sendPrivate(socket: Socket, room: Room) {
  const player = room.players.get(socket.id);
  const you: PrivateYou = {
    id: socket.id,
    role: player?.role ?? null,
    isHost: room.hostId === socket.id,
  };
  socket.emit("you", you);
}

function beginRound(room: Room) {
  startRound(room);
  pushPublic(room);
  for (const id of room.players.keys()) {
    const s = io.sockets.sockets.get(id);
    if (s) sendPrivate(s, room);
  }
  // Auto-advance phases
  setTimeout(() => advanceFromReveal(room), 3500);
}

function advanceFromReveal(room: Room) {
  if (room.phase !== "reveal") return;
  room.phase = "king";
  pushPublic(room);
}

function advanceKing(room: Room, bySocketId: string) {
  const player = room.players.get(bySocketId);
  if (!player || player.role !== "King" || room.phase !== "king") return;
  room.phase = "minister";
  pushPublic(room);
}

function advanceMinister(room: Room, bySocketId: string) {
  const player = room.players.get(bySocketId);
  if (!player || player.role !== "Minister" || room.phase !== "minister") return;
  room.phase = "soldier";
  room.soldierDeadline = Date.now() + SOLDIER_TIMEOUT_MS;
  pushPublic(room);
  room.soldierTimer = setTimeout(() => {
    if (room.phase === "soldier") {
      finishSoldier(room, null);
    }
  }, SOLDIER_TIMEOUT_MS);
}

function finishSoldier(room: Room, guessId: string | null) {
  if (room.soldierTimer) {
    clearTimeout(room.soldierTimer);
    room.soldierTimer = undefined;
  }
  resolveSoldier(room, guessId);
  room.soldierDeadline = undefined;
  pushPublic(room, { revealRoles: true });
}

function leaveRoom(socket: Socket) {
  const code = socketRoom.get(socket.id);
  if (!code) return;
  const room = rooms.get(code);
  socketRoom.delete(socket.id);
  socket.leave(code);
  if (!room) return;
  const player = room.players.get(socket.id);
  if (player) player.connected = false;

  const anyConnected = Array.from(room.players.values()).some((p) => p.connected);
  if (!anyConnected) {
    rooms.delete(code);
    return;
  }
  // If in an active phase and a player drops, abort to lobby
  if (room.phase !== "lobby" && room.phase !== "finished") {
    room.phase = "lobby";
    room.round = 0;
    room.lastResult = undefined;
    for (const p of room.players.values()) {
      p.role = null;
      p.roundScore = 0;
    }
    // Remove disconnected players so a fresh 4 can gather
    for (const [id, p] of room.players) {
      if (!p.connected) room.players.delete(id);
    }
  } else {
    room.players.delete(socket.id);
  }
  if (!room.players.has(room.hostId) && room.players.size > 0) {
    room.hostId = room.players.keys().next().value as string;
  }
  pushPublic(room);
}

function tryMatchmake() {
  while (queue.length >= 4) {
    const ids = queue.splice(0, 4);
    const code = makeRoomCode(new Set(rooms.keys()));
    const room = createRoom(code, ids[0], true);
    rooms.set(code, room);
    for (const id of ids) {
      const s = io.sockets.sockets.get(id);
      if (!s) continue;
      const name = (s.data.queuedName as string) || "Player";
      addPlayer(room, id, name);
      s.join(code);
      socketRoom.set(id, code);
      s.emit("matchmake:found", { code });
    }
    pushPublic(room);
    for (const id of room.players.keys()) {
      const s = io.sockets.sockets.get(id);
      if (s) sendPrivate(s, room);
    }
  }
}

io.on("connection", (socket) => {
  socket.on("room:create", (payload: { name: string }, ack?: Function) => {
    const code = makeRoomCode(new Set(rooms.keys()));
    const room = createRoom(code, socket.id, false);
    addPlayer(room, socket.id, payload?.name ?? "Host");
    rooms.set(code, room);
    socket.join(code);
    socketRoom.set(socket.id, code);
    ack?.({ ok: true, code });
    pushPublic(room);
    sendPrivate(socket, room);
  });

  socket.on("room:join", (payload: { code: string; name: string }, ack?: Function) => {
    const code = (payload?.code ?? "").toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return ack?.({ ok: false, error: "Room not found" });
    if (room.phase !== "lobby") return ack?.({ ok: false, error: "Game in progress" });
    if (room.players.size >= 4) return ack?.({ ok: false, error: "Room is full" });
    addPlayer(room, socket.id, payload?.name ?? "Player");
    socket.join(code);
    socketRoom.set(socket.id, code);
    ack?.({ ok: true, code });
    pushPublic(room);
    sendPrivate(socket, room);
  });

  socket.on("matchmake:enter", (payload: { name: string }) => {
    socket.data.queuedName = (payload?.name ?? "Player").trim().slice(0, 16);
    if (!queue.includes(socket.id)) queue.push(socket.id);
    socket.emit("matchmake:queued", { position: queue.indexOf(socket.id) + 1 });
    tryMatchmake();
  });

  socket.on("matchmake:cancel", () => {
    const i = queue.indexOf(socket.id);
    if (i >= 0) queue.splice(i, 1);
    socket.emit("matchmake:cancelled");
  });

  socket.on("game:start", () => {
    const code = socketRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    if (room.hostId !== socket.id) return;
    if (room.players.size !== 4) return;
    if (room.phase !== "lobby" && room.phase !== "result" && room.phase !== "finished") return;
    beginRound(room);
  });

  socket.on("game:next", () => {
    const code = socketRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    if (room.hostId !== socket.id) return;
    if (room.phase !== "result") return;
    if (room.round >= room.maxRounds) {
      room.phase = "finished";
      pushPublic(room, { revealRoles: true });
      return;
    }
    beginRound(room);
  });

  socket.on("game:king-command", () => {
    const code = socketRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (room) advanceKing(room, socket.id);
  });

  socket.on("game:minister-pass", () => {
    const code = socketRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (room) advanceMinister(room, socket.id);
  });

  socket.on("game:soldier-pick", (payload: { targetId: string }) => {
    const code = socketRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    const me = room.players.get(socket.id);
    if (!me || me.role !== "Soldier" || room.phase !== "soldier") return;
    const target = room.players.get(payload?.targetId);
    if (!target || target.id === me.id) return;
    finishSoldier(room, target.id);
  });

  socket.on("room:leave", () => leaveRoom(socket));

  socket.on("disconnect", () => {
    const i = queue.indexOf(socket.id);
    if (i >= 0) queue.splice(i, 1);
    leaveRoom(socket);
  });
});

server.listen(PORT, () => {
  console.log(`game-s server listening on :${PORT}`);
});
