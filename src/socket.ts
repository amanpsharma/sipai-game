import { io, Socket } from "socket.io-client";
import { getServerUrl } from "./config";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (socket && socket.connected) return socket;
  if (!socket) {
    socket = io(getServerUrl(), {
      transports: ["websocket"],
      autoConnect: true,
      reconnection: true,
    });
  } else if (!socket.connected) {
    socket.connect();
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
