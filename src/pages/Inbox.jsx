import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { A } from "../api.js";
import { useSocket } from "../socket.js";
import { Alert, Badge, Loading, Modal, Spinner, useToast } from "../ui.jsx";
import { cap, debounce, fmtDate, fmtTime, initials, prettyPhone, timeAgo } from "../util.js";

const FILTERS = [["all", "All"], ["unread", "Unread"], ["unhandled", "Needs reply"], ["ai_paused", "AI paused"], ["handled", "Handled"]];
const TICK = { sent: "✓", delivered: "✓✓", read: "✓✓", failed: "⚠", pending: "…" };

function TemplateReply({ onClose, onSend }) {
  const [tpls, setTpls] = useState(null);
  const [tid, setTid] = useState("");
  const [params, setParams] = useState([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { A.get("/templates", { status: "APPROVED", limit: 100 }).then(setTpls).catch(() => setTpls({ items: [] })); }, []);
  const t = tpls?.items.find((x) => x.id === tid);
  return (
    <Modal title="Send a template message" onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={!t || busy} onClick={async () => { setBusy(true); try { await onSend({ templateId: tid, params: Array.from({ length: t.variableCount || 0 }, (_, i) => params[i] || "") }); } finally { setBusy(false); } }}>{busy ? "Sending..." : "Send"}</button></>}>
      <div className="col">
        <Alert kind="info">The 24-hour reply window is closed, so WhatsApp only allows an approved template message now. When the customer replies, you can chat normally again.</Alert>
        {!tpls ? <Spinner /> : <select value={tid} onChange={(e) => { setTid(e.target.value); setParams([]); }}><option value="">Choose a template...</option>{tpls.items.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.language})</option>)}</select>}
        {t && <div className="preview"><div className="bub">{t.body?.text}</div></div>}
        {t && Array.from({ length: t.variableCount || 0 }, (_, i) => <input key={i} placeholder={`Value for {{${i + 1}}}`} value={params[i] || ""} onChange={(e) => { const a = [...params]; a[i] = e.target.value; setParams(a); }} />)}
      </div>
    </Modal>
  );
}

function Chat({ id, onBack, onChanged }) {
  const toast = useToast();
  const [conv, setConv] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  const box = useRef(null);
  const stick = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, m] = await Promise.all([A.get(`/inbox/conversations/${id}`), A.get(`/inbox/conversations/${id}/messages`, { limit: 40 })]);
      setConv(c); setMsgs(m.items); setMore(m.hasMore); stick.current = true;
      if (c.unreadCount > 0) A.post(`/inbox/conversations/${id}/read`).then(onChanged).catch(() => {});
    } catch (e) { toast.err(e); } finally { setLoading(false); }
  }, [id]); // eslint-disable-line
  useEffect(() => { setConv(null); setMsgs([]); setText(""); load(); }, [load]);
  useEffect(() => { if (stick.current && box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs]);

  useSocket("message:new", (p) => {
    if (p.conversationId !== id) return;
    setMsgs((a) => (a.some((m) => m.id === p.message.id) ? a.map((m) => (m.id === p.message.id ? p.message : m)) : [...a, p.message]));
    if (p.message.direction === "inbound") { A.post(`/inbox/conversations/${id}/read`).catch(() => {}); A.get(`/inbox/conversations/${id}`).then(setConv).catch(() => {}); }
  });
  useSocket("message:status", (p) => { if (p.conversationId === id) setMsgs((a) => a.map((m) => (m.id === p.messageId ? { ...m, status: p.status, errorMessage: p.errorMessage ?? m.errorMessage } : m))); });
  useSocket("conversation:update", (p) => { if ((p.id || "") === id) setConv((c) => (c ? { ...c, ...p } : c)); });

  const older = async () => {
    const first = msgs[0]; if (!first) return;
    const el = box.current; const prev = el.scrollHeight; stick.current = false;
    const m = await A.get(`/inbox/conversations/${id}/messages`, { limit: 40, before: first.id });
    setMsgs((a) => [...m.items, ...a]); setMore(m.hasMore);
    requestAnimationFrame(() => { el.scrollTop = el.scrollHeight - prev; });
  };
  const send = async (body) => {
    setSending(true);
    try { const m = await A.post(`/inbox/conversations/${id}/reply`, body); stick.current = true; setMsgs((a) => (a.some((x) => x.id === m.id) ? a : [...a, m])); setText(""); setTplOpen(false); onChanged(); }
    catch (e) { toast.err(e); } finally { setSending(false); }
  };
  const toggleAi = async () => { try { await A.post(`/inbox/conversations/${id}/ai`, { paused: !conv.aiPaused }); setConv({ ...conv, aiPaused: !conv.aiPaused }); onChanged(); } catch (e) { toast.err(e); } };
  const toggleHandled = async () => { try { await A.post(`/inbox/conversations/${id}/handled`, { handled: !conv.handled }); setConv({ ...conv, handled: !conv.handled }); onChanged(); } catch (e) { toast.err(e); } };

  if (loading && !conv) return <div className="chat"><Loading /></div>;
  if (!conv) return <div className="chat"><div className="empty">Conversation not found.</div></div>;
  const closed = conv.windowOpen === false;
  return (
    <div className="chat">
      <div className="head">
        <button className="btn sm burger" style={{ display: "inline-flex" }} onClick={onBack}>←</button>
        <div className="av">{initials(conv.name, conv.phone)}</div>
        <div className="grow"><b>{conv.name || prettyPhone(conv.phone)}</b><div className="muted small">{prettyPhone(conv.phone)}{conv.language ? ` · ${conv.language}` : ""}{conv.contact?.optedOut ? " · opted out" : ""}</div></div>
        {conv.aiPaused ? <Badge v="amber">AI paused{conv.aiPausedReason ? `: ${cap(conv.aiPausedReason)}` : ""}</Badge> : <Badge v="green">AI on</Badge>}
        <button className="btn sm" onClick={toggleAi}>{conv.aiPaused ? "Resume AI" : "Pause AI"}</button>
        <button className="btn sm" onClick={toggleHandled}>{conv.handled ? "Reopen" : "Mark handled"}</button>
      </div>
      <div className="msgs" ref={box} onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; }}>
        {more && <button className="btn sm" style={{ alignSelf: "center" }} onClick={older}>Load older messages</button>}
        {msgs.map((m) => (
          <div key={m.id} className={`bub ${m.direction === "outbound" ? "out" : ""}`}>
            {m.templateName && <div className="small muted">Template: {m.templateName}</div>}
            {m.media && <div className="small muted">📎 {m.type}</div>}
            {m.text || (!m.media && <span className="muted">[{m.type}]</span>)}
            <div className="meta">{m.source === "ai" ? "🤖 " : ""}{fmtTime(m.createdAt)} {m.direction === "outbound" && <span style={{ color: m.status === "read" ? "#53bdeb" : m.status === "failed" ? "var(--rd)" : undefined }}>{TICK[m.status] || ""}</span>}{m.status === "failed" && m.errorMessage ? ` ${m.errorMessage}` : ""}</div>
          </div>
        ))}
      </div>
      {conv.contact?.optedOut && <div style={{ padding: "8px 12px", background: "#fff" }}><Alert kind="warn">This contact opted out. You can still reply while their window is open, but campaigns and the AI will not message them.</Alert></div>}
      {closed ? (
        <div className="compose" style={{ justifyContent: "space-between", alignItems: "center" }}><span className="small muted">Window closed{conv.windowClosesAt ? ` (${fmtDate(conv.windowClosesAt)})` : ""}. Only template messages can be sent.</span><button className="btn primary" onClick={() => setTplOpen(true)}>Send template</button></div>
      ) : (
        <div className="compose">
          <textarea rows={1} placeholder="Type a message (Enter to send, Shift+Enter for new line)" value={text} maxLength={4000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (text.trim() && !sending) send({ text: text.trim() }); } }} />
          <button className="btn primary" disabled={!text.trim() || sending} onClick={() => send({ text: text.trim() })}>{sending ? "..." : "Send"}</button>
        </div>
      )}
      {tplOpen && <TemplateReply onClose={() => setTplOpen(false)} onSend={(b) => send(b)} />}
    </div>
  );
}

export default function Inbox() {
  const { id } = useParams();
  const nav = useNavigate();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [list, setList] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const setQd = useMemo(() => debounce((v) => setQ(v), 350), []);

  const load = useCallback(async (reset = true, p = 1) => {
    if (reset) setLoading(true);
    try {
      const d = await A.get("/inbox/conversations", { page: p, limit: 30, filter, search: q || undefined });
      setList((cur) => (p > 1 && cur ? { ...d, items: [...cur.items, ...d.items] } : d)); setPage(p);
    } catch { /* keep old list */ } finally { setLoading(false); }
  }, [filter, q]);
  useEffect(() => { load(true, 1); }, [load]);

  const refresh = () => load(false, 1);
  useSocket("conversation:update", (p) => {
    if (!p.phone && !p.contactId) { setList((l) => (l ? { ...l, items: l.items.map((c) => (c.id === p.id ? { ...c, ...p } : c)) } : l)); return; }
    setList((l) => {
      if (!l) return l;
      const rest = l.items.filter((c) => c.id !== p.id);
      const merged = { ...(l.items.find((c) => c.id === p.id) || {}), ...p };
      return { ...l, items: [merged, ...rest] };
    });
  });
  useSocket("conversation:read", (p) => setList((l) => (l ? { ...l, items: l.items.map((c) => (c.id === p.conversationId ? { ...c, unreadCount: 0 } : c)) } : l)));

  return (
    <div className={`inbox ${id ? "chatopen" : ""}`}>
      <div className="list">
        <div style={{ padding: 10, borderBottom: "1px solid var(--bd)" }} className="col">
          <input placeholder="Search name or number" value={search} onChange={(e) => { setSearch(e.target.value); setQd(e.target.value); }} />
          <div className="chips">{FILTERS.map(([k, l]) => <button key={k} className="chip" style={{ cursor: "pointer", border: 0, background: filter === k ? "var(--g)" : undefined, color: filter === k ? "#fff" : undefined }} onClick={() => setFilter(k)}>{l}</button>)}</div>
        </div>
        <div className="scroll">
          {loading && !list ? <Loading /> : list?.items.length === 0 ? <div className="empty small">No conversations here yet.<br />Replies from your customers will appear in real time.</div> : list?.items.map((c) => (
            <div key={c.id} className={`conv ${c.id === id ? "on" : ""}`} onClick={() => nav(`/inbox/${c.id}`)}>
              <div className="av">{initials(c.name, c.phone)}</div>
              <div className="grow">
                <div className="row between" style={{ gap: 6, flexWrap: "nowrap" }}><b className="ellipsis">{c.name || prettyPhone(c.phone)}</b><span className="muted small nowrap">{timeAgo(c.lastMessageAt)}</span></div>
                <div className="row between" style={{ gap: 6, flexWrap: "nowrap" }}><span className="muted small ellipsis">{c.lastMessageDirection === "outbound" ? "You: " : ""}{c.lastMessagePreview}</span>{c.unreadCount > 0 && <span className="badge green">{c.unreadCount}</span>}</div>
                {c.aiPaused && <span className="small" style={{ color: "var(--am)" }}>AI paused</span>}
              </div>
            </div>
          ))}
          {list && page < list.pages && <div className="center"><button className="btn sm" onClick={() => load(false, page + 1)}>Load more</button></div>}
        </div>
      </div>
      {id ? <Chat key={id} id={id} onBack={() => nav("/inbox")} onChanged={refresh} /> : <div className="chat"><div className="empty" style={{ margin: "auto" }}><h3>Select a conversation</h3>Customer replies and AI chats show up here live.</div></div>}
    </div>
  );
}
