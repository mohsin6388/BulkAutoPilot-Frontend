import axios from "axios";
import { startLoading } from "./loading";

// Access token lives in memory only. The refresh token is an httpOnly cookie (path /api/auth) handled by the browser.
let accessToken = null;
let onAuthLost = () => {};
export const setToken = (t) => { accessToken = t || null; };
export const getToken = () => accessToken;
export const setAuthLostHandler = (fn) => { onAuthLost = fn; };

const http = axios.create({ baseURL: "/api", withCredentials: true, timeout: 60000 });

http.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  return cfg;
});

let refreshing = null;
export function refreshAccessToken() {
  if (!refreshing) {
    refreshing = axios.post("/api/auth/refresh", {}, { withCredentials: true })
      .then((r) => { accessToken = r.data?.data?.accessToken || null; return accessToken; })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

const NO_REFRESH = ["/auth/login", "/auth/signup", "/auth/refresh", "/auth/verify-email", "/auth/forgot-password", "/auth/reset-password", "/auth/accept-invite"];

http.interceptors.response.use(
  (r) => r,
  async (err) => {
    const cfg = err.config || {};
    if (err.response?.status === 401 && !cfg._retried && !NO_REFRESH.some((p) => (cfg.url || "").startsWith(p))) {
      cfg._retried = true;
      try {
        const t = await refreshAccessToken();
        if (!t) throw new Error("no token");
        cfg.headers.Authorization = `Bearer ${t}`;
        return http(cfg);
      } catch {
        accessToken = null;
        onAuthLost();
      }
    }
    return Promise.reject(toApiError(err));
  }
);

export class ApiError extends Error {
  constructor(message, { status, code, errors } = {}) { super(message); this.status = status; this.code = code; this.errors = errors; }
}
function toApiError(err) {
  if (err instanceof ApiError) return err;
  const d = err.response?.data;
  if (!err.response) return new ApiError(err.code === "ECONNABORTED" ? "The request took too long. Please try again." : "Cannot reach the server. Check your internet connection.", { status: 0 });
  return new ApiError(d?.message || "Something went wrong. Please try again.", { status: err.response.status, code: d?.code, errors: d?.errors });
}

const unwrap = (p) => { const done = startLoading(); return p.then((r) => r.data?.data).finally(done); };
export const A = {
  get: (url, params) => unwrap(http.get(url, { params })),
  post: (url, body, cfg) => unwrap(http.post(url, body ?? {}, cfg)),
  put: (url, body) => unwrap(http.put(url, body ?? {})),
  patch: (url, body) => unwrap(http.patch(url, body ?? {})),
  del: (url, body) => unwrap(http.delete(url, body ? { data: body } : undefined)),
  /** same as post but also returns the server's friendly message */
  postM: (url, body) => http.post(url, body ?? {}).then((r) => ({ data: r.data?.data, message: r.data?.message })),
  putM: (url, body) => http.put(url, body ?? {}).then((r) => ({ data: r.data?.data, message: r.data?.message })),
  upload: (url, file, params) => { const f = new FormData(); f.append("file", file); return unwrap(http.post(url, f, { params, timeout: 180000 })); },
  /** authenticated file download (CSV export) */
  download: async (url, params, fallbackName = "download.csv") => {
    const r = await http.get(url, { params, responseType: "blob" });
    const href = URL.createObjectURL(r.data);
    const a = document.createElement("a");
    const cd = r.headers["content-disposition"] || "";
    a.href = href; a.download = /filename="?([^"]+)"?/.exec(cd)?.[1] || fallbackName;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href), 2000);
  },
};
export default http;
