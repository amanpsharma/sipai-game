import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Socket } from "socket.io-client";
import { getSocket } from "../socket";
import { PrivateYou, RoomState } from "../types";

interface Ack {
  ok: boolean;
  code?: string;
  error?: string;
}

interface Ctx {
  connected: boolean;
  name: string;
  setName: (n: string) => void;
  room: RoomState | null;
  you: PrivateYou | null;
  matchmaking: boolean;
  queuePosition: number | null;
  errorMessage: string | null;
  clearError: () => void;
  createRoom: () => Promise<Ack>;
  joinRoom: (code: string) => Promise<Ack>;
  enterMatchmaking: () => void;
  cancelMatchmaking: () => void;
  startGame: () => void;
  nextRound: () => void;
  kingCommand: () => void;
  ministerPass: () => void;
  soldierPick: (targetId: string) => void;
  leaveRoom: () => void;
}

const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [name, setName] = useState("");
  const [room, setRoom] = useState<RoomState | null>(null);
  const [you, setYou] = useState<PrivateYou | null>(null);
  const [matchmaking, setMatchmaking] = useState(false);
  const [queuePosition, setQueuePosition] = useState<number | null>(null);
  const [errorMessage, setError] = useState<string | null>(null);

  useEffect(() => {
    let s: Socket;
    try {
      s = getSocket();
      socketRef.current = s;
    } catch (e) {
      setError(`Socket init failed: ${(e as Error).message}`);
      return;
    }

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onConnectError = (err: Error) => {
      console.log("[socket] connect_error", err.message);
    };
    const onRoomState = (state: RoomState) => setRoom(state);
    const onYou = (y: PrivateYou) => setYou(y);
    const onQueued = (d: { position: number }) => {
      setMatchmaking(true);
      setQueuePosition(d.position);
    };
    const onFound = (_d: { code: string }) => {
      setMatchmaking(false);
      setQueuePosition(null);
    };
    const onCancelled = () => {
      setMatchmaking(false);
      setQueuePosition(null);
    };

    if (s.connected) setConnected(true);
    s.on("connect", onConnect);
    s.on("disconnect", onDisconnect);
    s.on("connect_error", onConnectError);
    s.on("room:state", onRoomState);
    s.on("you", onYou);
    s.on("matchmake:queued", onQueued);
    s.on("matchmake:found", onFound);
    s.on("matchmake:cancelled", onCancelled);

    return () => {
      s.off("connect", onConnect);
      s.off("disconnect", onDisconnect);
      s.off("connect_error", onConnectError);
      s.off("room:state", onRoomState);
      s.off("you", onYou);
      s.off("matchmake:queued", onQueued);
      s.off("matchmake:found", onFound);
      s.off("matchmake:cancelled", onCancelled);
    };
  }, []);

  const emit = (event: string, ...args: unknown[]) => {
    socketRef.current?.emit(event, ...args);
  };

  const value: Ctx = useMemo(
    () => ({
      connected,
      name,
      setName,
      room,
      you,
      matchmaking,
      queuePosition,
      errorMessage,
      clearError: () => setError(null),
      createRoom: () =>
        new Promise<Ack>((resolve) => {
          if (!socketRef.current) return resolve({ ok: false, error: "Not connected" });
          socketRef.current.emit("room:create", { name: name.trim() || "Host" }, (ack: Ack) => {
            if (!ack?.ok) setError(ack?.error ?? "Failed to create room");
            resolve(ack ?? { ok: false });
          });
        }),
      joinRoom: (code: string) =>
        new Promise<Ack>((resolve) => {
          if (!socketRef.current) return resolve({ ok: false, error: "Not connected" });
          socketRef.current.emit(
            "room:join",
            { code: code.trim().toUpperCase(), name: name.trim() || "Player" },
            (ack: Ack) => {
              if (!ack?.ok) setError(ack?.error ?? "Failed to join");
              resolve(ack ?? { ok: false });
            }
          );
        }),
      enterMatchmaking: () => {
        emit("matchmake:enter", { name: name.trim() || "Player" });
        setMatchmaking(true);
      },
      cancelMatchmaking: () => emit("matchmake:cancel"),
      startGame: () => emit("game:start"),
      nextRound: () => emit("game:next"),
      kingCommand: () => emit("game:king-command"),
      ministerPass: () => emit("game:minister-pass"),
      soldierPick: (targetId: string) => emit("game:soldier-pick", { targetId }),
      leaveRoom: () => {
        emit("room:leave");
        setRoom(null);
        setYou(null);
      },
    }),
    [connected, name, room, you, matchmaking, queuePosition, errorMessage]
  );

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame() {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
