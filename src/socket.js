import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { getToken } from "./api.js";

let socket = null;
export function connectSocket() {
  if (socket) return socket;
  socket = io("/", { path: "/socket.io", auth: (cb) => cb({ token: getToken() }), transports: ["websocket", "polling"], reconnectionDelayMax: 10000 });
  socket.on("connect_error", () => { /* token may have expired: the next reconnect attempt sends the refreshed one */ });
  return socket;
}
export function disconnectSocket() { if (socket) { socket.disconnect(); socket = null; } }

/** useSocket("message:new", (payload) => ...) - always calls the latest handler, cleans up on unmount */
export function useSocket(event, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const s = connectSocket();
    const fn = (p) => ref.current?.(p);
    s.on(event, fn);
    return () => s.off(event, fn);
  }, [event]);
}
