import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2, X, XCircle } from "lucide-react";
import { cap, fieldErrors } from "./util.js";

/* ---------- toasts (Visitsly look: tinted card + icon, bottom right) ---------- */
const TONE = {
  ok: ["border-emerald-200 bg-emerald-50 text-emerald-900", CheckCircle2],
  err: ["border-red-200 bg-red-50 text-red-900", XCircle],
  info: ["border-sky-200 bg-sky-50 text-sky-900", Info],
};
const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);
/* What the person can do next, for the error codes the API sends. */
const ERROR_HELP = {
  RECONNECT_REQUIRED: "Open the WhatsApp page and connect your number again.",
  OUTSIDE_WINDOW: "Send an approved template message instead.",
  SUBSCRIPTION_EXPIRED: "Renew or upgrade your plan in Settings.",
  PLAN_LIMIT: "Upgrade your plan in Settings.",
  NUMBER_IN_USE: "Disconnect it from the other workspace first.",
  PIN_REQUIRED: "Enter the 6-digit PIN of this number.",
};

function ErrorPopup({ error, more, onClose }) {
  useEffect(() => {
    // capture + stop: Escape closes only this popup, not the modal underneath
    const h = (e) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } };
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, [onClose]);
  const help = ERROR_HELP[error.code];
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/40 p-4">
      <div role="alertdialog" aria-modal="true" aria-label={error.title} className="w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-2xl">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600"><XCircle size={24} /></span>
        <h2 className="mt-3 font-display text-lg font-bold text-ink-900">{error.title}</h2>
        <p className="mt-1.5 text-sm leading-6 text-ink-600 [overflow-wrap:anywhere]">{error.message}</p>
        {help && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{help}</p>}
        {more > 0 && <p className="mt-2 text-xs text-ink-400">{more} more message{more > 1 ? "s" : ""} after this</p>}
        <button type="button" autoFocus onClick={onClose} className="btn-primary mt-4 w-full justify-center !py-2.5">OK</button>
      </div>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState([]);
  const pushError = useCallback((e, title = "Something went wrong") => {
    const message = typeof e === "string" ? e : e?.message || "Please try again.";
    // the same error is queued only once
    setErrors((a) => (a.some((x) => x.message === message) ? a : [...a.slice(-4), { title, message, code: e?.code }]));
  }, []);
  const closeError = useCallback(() => setErrors((a) => a.slice(1)), []);
  const push = useCallback((message, kind = "info") => {
    const id = Math.random().toString(36).slice(2);
    setItems((a) => [...a.slice(-3), { id, message, kind }]);
    setTimeout(() => setItems((a) => a.filter((x) => x.id !== id)), kind === "err" ? 7000 : 4500);
  }, []);
  const api = useRef({ ok: (m) => push(m, "ok"), err: (e, title) => pushError(e, title), info: (m) => push(m, "info") });
  return (
    <ToastCtx.Provider value={api.current}>
      {children}
      {errors[0] && <ErrorPopup error={errors[0]} more={errors.length - 1} onClose={closeError} />}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        {items.map((t) => {
          const [cls, Icon] = TONE[t.kind] || TONE.info;
          return (
            <div key={t.id} role={t.kind === "err" ? "alert" : "status"} className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm shadow-lg ${cls}`}>
              <Icon size={18} className="mt-0.5 shrink-0" />
              <p className="min-w-0 flex-1 leading-5">{t.message}</p>
              <button type="button" onClick={() => setItems((a) => a.filter((x) => x.id !== t.id))} aria-label="Close" className="shrink-0 opacity-60 hover:opacity-100"><X size={15} /></button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- small pieces ---------- */
export const Spinner = ({ size = 16, className = "" }) => <Loader2 size={size} className={`animate-spin ${className}`} />;
export const Skeleton = ({ className = "" }) => <div className={`skeleton-shimmer rounded-lg bg-ink-100 ${className}`} />;
export function Loading() {
  return (
    <div className="space-y-3 py-6" role="status" aria-label="Loading">
      <div className="top-loadbar rounded-full bg-emerald-100" />
      <div className="flex items-center justify-center gap-2 text-sm text-ink-500"><span className="spin" />Loading...</div>
      <Skeleton className="h-6 w-1/3" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
      <Skeleton className="h-40" />
    </div>
  );
}
export const Empty = ({ title, children }) => (
  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-100 text-ink-400"><Info size={22} /></span>
    <p className="mt-3 font-semibold text-ink-700">{title}</p>
    {children && <div className="mt-1 max-w-sm text-sm text-ink-500">{children}</div>}
  </div>
);
const ALERT_ICON = { info: Info, warn: AlertTriangle, err: XCircle, ok: CheckCircle2 };
export function Alert({ kind = "info", children }) {
  const Icon = ALERT_ICON[kind] || Info;
  return <div className={`alert ${kind}`}><Icon size={17} className="mt-0.5 shrink-0" /><div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{children}</div></div>;
}
export const ErrorBox = ({ error, retry }) => error ? (
  <div className="alert err"><XCircle size={17} className="mt-0.5 shrink-0" /><div className="min-w-0 flex-1">{error.message || String(error)}</div>{retry && <button className="btn sm" onClick={() => retry()}>Try again</button>}</div>
) : null;

const BADGE = {
  APPROVED: "green", PENDING: "amber", REJECTED: "red", PAUSED: "amber", DISABLED: "red", IN_APPEAL: "amber", FLAGGED: "red",
  connected: "green", disconnected: "red", error: "red", running: "green", completed: "blue", scheduled: "blue", paused: "amber", failed: "red",
  new: "blue", interested: "green", converted: "green", sent: "blue", delivered: "green", read: "green", skipped: "amber", replied: "green", processing: "amber", pending: "amber",
  GREEN: "green", YELLOW: "amber", RED: "red", active: "green", invited: "amber", deactivated: "red", owner: "blue",
};
export const Badge = ({ v, children }) => <span className={`badge ${BADGE[v] ?? ""}`}>{children ?? cap(String(v ?? ""))}</span>;

export function Switch({ on, onChange, disabled, label }) {
  return <button type="button" role="switch" aria-checked={!!on} aria-label={label} className={`switch ${on ? "on" : ""}`} disabled={disabled} onClick={() => onChange(!on)} />;
}

export function Field({ label, hint, error, children }) {
  return <label className="f">{label}{children}{hint && !error && <span className="hint">{hint}</span>}{error && <span className="err">{error}</span>}</label>;
}

/* ---------- modals ---------- */
export function Modal({ title, onClose, children, footer, wide, locked }) {
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape" && !locked) onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, locked]);
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-3" onMouseDown={(e) => { if (e.target === e.currentTarget && !locked) onClose(); }}>
      <div role="dialog" aria-modal="true" className={`flex max-h-[92vh] w-full ${wide ? "max-w-5xl" : "max-w-xl"} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}>
        <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-ink-900">{title}</h2>
          {!locked && <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100"><X size={18} /></button>}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink-100 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Confirm({ title = "Are you sure?", message, confirmText = "Confirm", danger, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const go = async () => { setBusy(true); try { await onConfirm(); onClose(); } catch (e) { toast.err(e); setBusy(false); } };
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, busy]);
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div role="alertdialog" aria-modal="true" aria-label={title} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${danger ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"}`}><AlertTriangle size={18} /></span>
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-ink-900">{title}</h2>
            <div className="mt-1 text-sm leading-6 text-ink-600 [overflow-wrap:anywhere]">{message}</div>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary !py-2" onClick={onClose} disabled={busy} autoFocus>Cancel</button>
          <button type="button" onClick={go} disabled={busy} className={danger ? "inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60" : "btn-primary !py-2"}>{busy ? "Please wait..." : confirmText}</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- page furniture ---------- */
export function Pager({ page, pages, total, onPage }) {
  if (!pages || pages <= 1) return total != null ? <div className="pager text-xs text-ink-500">{total} total</div> : null;
  return (
    <div className="pager">
      <span className="text-xs text-ink-500">Page {page} of {pages}{total != null ? ` · ${total} total` : ""}</span>
      <button className="btn sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <button className="btn sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}

export const PageHead = ({ title, sub, children }) => (
  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
    <div className="min-w-0">
      <h1 className="font-display text-2xl font-bold text-ink-900">{title}</h1>
      {sub && <p className="mt-1 text-sm text-ink-500">{sub}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

export function Progress({ value, max, warnAt = 0.8 }) {
  const p = max ? Math.min(1, value / max) : 0;
  return <div className={`bar ${p >= 1 ? "bad" : p >= warnAt ? "warn" : ""}`}><i style={{ width: `${Math.round(p * 100)}%` }} /></div>;
}

export function Tabs({ tabs, value, onChange }) {
  return <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={value === k ? "on" : ""} onClick={() => onChange(k)}>{l}</button>)}</div>;
}

export function TagInput({ value = [], onChange, placeholder = "Type and press Enter" }) {
  const [txt, setTxt] = useState("");
  const add = () => {
    const parts = txt.split(/[,\n]/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (parts.length) onChange([...new Set([...value, ...parts])].slice(0, 20));
    setTxt("");
  };
  return (
    <div>
      <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={placeholder} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } }} onBlur={add} />
      {value.length > 0 && <div className="chips mt-2">{value.map((t) => <span key={t} className="chip">{t}<button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove ${t}`}><X size={12} /></button></span>)}</div>}
    </div>
  );
}

/** Generic async loader: const { data, error, loading, reload } = useLoad(() => A.get(...), [deps]) */
export function useLoad(fn, deps = []) {
  const [state, set] = useState({ data: null, error: null, loading: true });
  const seq = useRef(0);
  const reload = useCallback(async (silent) => {
    const my = ++seq.current;
    if (!silent) set((s) => ({ ...s, loading: true, error: null }));
    try { const data = await fn(); if (my === seq.current) set({ data, error: null, loading: false }); }
    catch (error) { if (my === seq.current) set((s) => ({ data: silent ? s.data : null, error, loading: false })); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload, setData: (data) => set((s) => ({ ...s, data })) };
}

/** form helper: handles busy state, toast and server-side field errors */
export function useSubmit(fn) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const run = async (...args) => {
    setBusy(true); setErrors({});
    try { return await fn(...args); }
    catch (e) { setErrors(fieldErrors(e)); toast.err(e); return undefined; }
    finally { setBusy(false); }
  };
  return { run, busy, errors };
}
