export type Role = "King" | "Minister" | "Soldier" | "Thief";

export type Phase =
  | "lobby"
  | "reveal"
  | "king"
  | "minister"
  | "soldier"
  | "result"
  | "finished";

export interface PublicPlayer {
  id: string;
  name: string;
  totalScore: number;
  roundScore: number;
  connected: boolean;
  role?: Role;
}

export interface RoundResult {
  round: number;
  assignments: { playerId: string; name: string; role: Role }[];
  soldierId: string;
  soldierGuessId: string;
  thiefId: string;
  correct: boolean;
  scores: { playerId: string; name: string; roundScore: number; totalScore: number }[];
}

export interface RoomState {
  code: string;
  hostId: string;
  players: PublicPlayer[];
  phase: Phase;
  round: number;
  maxRounds: number;
  soldierDeadline?: number;
  lastResult?: RoundResult;
}

export interface PrivateYou {
  id: string;
  role: Role | null;
  isHost: boolean;
}
