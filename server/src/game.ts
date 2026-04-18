import { ALL_ROLES, Player, Role, ROLE_POINTS, RoomState, RoundResult, PublicPlayer } from "./types";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeRoomCode(existing: Set<string>): string {
  let code = "";
  do {
    code = "";
    for (let i = 0; i < 5; i++) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
  } while (existing.has(code));
  return code;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export interface Room {
  code: string;
  hostId: string;
  isPublic: boolean;
  players: Map<string, Player>;
  phase: RoomState["phase"];
  round: number;
  maxRounds: number;
  soldierDeadline?: number;
  soldierTimer?: NodeJS.Timeout;
  lastResult?: RoundResult;
  createdAt: number;
}

export function createRoom(code: string, hostId: string, isPublic: boolean): Room {
  return {
    code,
    hostId,
    isPublic,
    players: new Map(),
    phase: "lobby",
    round: 0,
    maxRounds: 10,
    createdAt: Date.now(),
  };
}

export function addPlayer(room: Room, id: string, name: string): Player {
  const player: Player = {
    id,
    name: name.trim().slice(0, 16) || "Player",
    totalScore: 0,
    roundScore: 0,
    role: null,
    connected: true,
  };
  room.players.set(id, player);
  return player;
}

export function assignRoles(room: Room) {
  const ids = Array.from(room.players.keys());
  if (ids.length !== 4) return;
  const shuffled = shuffle(ALL_ROLES);
  ids.forEach((id, i) => {
    const p = room.players.get(id)!;
    p.role = shuffled[i];
    p.roundScore = ROLE_POINTS[p.role];
  });
}

export function startRound(room: Room) {
  room.round += 1;
  room.phase = "reveal";
  room.lastResult = undefined;
  assignRoles(room);
}

export function resolveSoldier(room: Room, guessId: string | null): RoundResult {
  const playersArr = Array.from(room.players.values());
  const soldier = playersArr.find((p) => p.role === "Soldier")!;
  const thief = playersArr.find((p) => p.role === "Thief")!;
  const correct = guessId === thief.id;

  if (!correct) {
    soldier.roundScore = 0;
    thief.roundScore = ROLE_POINTS.Soldier;
  }

  for (const p of playersArr) {
    p.totalScore += p.roundScore;
  }

  const result: RoundResult = {
    round: room.round,
    assignments: playersArr.map((p) => ({
      playerId: p.id,
      name: p.name,
      role: p.role!,
    })),
    soldierId: soldier.id,
    soldierGuessId: guessId ?? "",
    thiefId: thief.id,
    correct,
    scores: playersArr.map((p) => ({
      playerId: p.id,
      name: p.name,
      roundScore: p.roundScore,
      totalScore: p.totalScore,
    })),
  };

  room.lastResult = result;
  room.phase = "result";
  return result;
}

export function publicState(room: Room, revealRoles = false): RoomState {
  const players: PublicPlayer[] = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    name: p.name,
    totalScore: p.totalScore,
    roundScore: p.roundScore,
    connected: p.connected,
    role: revealRoles && p.role ? p.role : undefined,
  }));
  return {
    code: room.code,
    hostId: room.hostId,
    players,
    phase: room.phase,
    round: room.round,
    maxRounds: room.maxRounds,
    soldierDeadline: room.soldierDeadline,
    lastResult: room.lastResult,
  };
}
