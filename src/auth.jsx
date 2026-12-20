import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { A, refreshAccessToken, setAuthLostHandler, setToken } from "./api.js";
import { connectSocket, disconnectSocket } from "./socket.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null); // { user, organization, subscription, limits, usage, whatsapp, productName }
  const [booting, setBooting] = useState(true);

  const clear = useCallback(() => { setToken(null); setMe(null); disconnectSocket(); }, []);
  useEffect(() => { setAuthLostHandler(clear); }, [clear]);

  const loadMe = useCallback(async () => { const d = await A.get("/auth/me"); setMe(d); return d; }, []);

  // restore the session from the httpOnly refresh cookie on page load
  useEffect(() => {
    (async () => {
      try { const t = await refreshAccessToken(); if (t) { await loadMe(); connectSocket(); } }
      catch { clear(); }
      finally { setBooting(false); }
    })();
  }, [loadMe, clear]);

  /** after login / verify / invite: data = { accessToken, user, organization, ... } */
  const startSession = useCallback((data) => {
    setToken(data.accessToken);
    const { accessToken, ...rest } = data; // eslint-disable-line no-unused-vars
    setMe(rest);
    connectSocket();
  }, []);

  const logout = useCallback(async () => { try { await A.post("/auth/logout"); } catch { /* ignore */ } clear(); }, [clear]);

  const isOwner = me?.user?.role === "owner";
  return <Ctx.Provider value={{ me, booting, loadMe, startSession, logout, isOwner, setMe }}>{children}</Ctx.Provider>;
}
