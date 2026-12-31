import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { A } from "../api.js";
import { useSocket } from "../socket.js";
import { Badge, Empty, ErrorBox, Field, Loading, Modal, PageHead, Pager, TagInput, useLoad, useToast } from "../ui.jsx";
import { cap, debounce, fmtDate, fmtNum, prettyPhone } from "../util.js";

const STATUSES = ["new", "interested", "not_interested", "converted"];

function LeadModal({ id, onClose, onChanged }) {
  const toast = useToast();
  const nav = useNavigate();
  const { data, loading, reload, setData } = useLoad(() => A.get(`/leads/${id}`), [id]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const patch = async (b) => { try { setData(await A.patch(`/leads/${id}`, b)); onChanged(); } catch (e) { toast.err(e); } };
  const addNote = async () => { setBusy(true); try { await A.post(`/leads/${id}/notes`, { text: note }); setNote(""); reload(true); } catch (e) { toast.err(e); } finally { setBusy(false); } };
  return (
    <Modal wide title={data ? data.name || prettyPhone(data.phone) : "Lead"} onClose={onClose} footer={<button className="btn" onClick={onClose}>Close</button>}>
      {loading && !data ? <Loading /> : data && (
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="col">
            <dl className="kv"><dt>Phone</dt><dd>{prettyPhone(data.phone)}</dd><dt>Source</dt><dd>{cap(data.createdFrom)}</dd><dt>Last message</dt><dd>{data.lastMessage || "-"}<div className="muted small">{fmtDate(data.lastMessageAt)}</div></dd><dt>Created</dt><dd>{fmtDate(data.createdAt)}</dd></dl>
            <Field label="Status"><select value={data.status} onChange={(e) => patch({ status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select></Field>
            <Field label="Tags"><TagInput value={data.tags || []} onChange={(tags) => patch({ tags })} /></Field>
            {data.conversationId && <button className="btn" onClick={() => nav(`/inbox/${data.conversationId}`)}>Open chat</button>}
          </div>
          <div className="col">
            <b>Notes</b>
            <div className="row" style={{ flexWrap: "nowrap" }}><input value={note} maxLength={1000} placeholder="Add a note" onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) addNote(); }} /><button className="btn primary" disabled={!note.trim() || busy} onClick={addNote}>Add</button></div>
            {(data.notes || []).length === 0 && <div className="muted small">No notes yet.</div>}
            {[...(data.notes || [])].reverse().map((n) => <div key={n.id} className="card" style={{ padding: 10 }}><div>{n.text}</div><div className="row between muted small"><span>{fmtDate(n.at)}</span><button className="btn sm ghost" onClick={async () => { await A.del(`/leads/${id}/notes/${n.id}`); reload(true); }}>Delete</button></div></div>)}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Leads() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const goTo = useNavigate();
  // open the chat directly; if the list row has no conversation id, the lead detail provides it
  const goChat = async (l) => {
    try {
      const d = l.conversationId ? l : await A.get(`/leads/${l.id}`);
      if (d?.conversationId) goTo(`/inbox/${d.conversationId}`);
      else setOpen(l.id);
    } catch {
      setOpen(l.id); // the lead popup shows its own error
    }
  };
  const setQd = useMemo(() => debounce((v) => { setQ(v); setPage(1); }, 350), []);
  const { data, error, loading, reload } = useLoad(() => A.get("/leads", { page, limit: 25, status: status || undefined, search: q || undefined }), [page, status, q]);
  useSocket("lead:update", () => reload(true));
  const exportCsv = async () => { try { await A.download("/leads/export", { status: status || undefined, search: q || undefined }, "leads.csv"); } catch (e) { toast.err(e); } };
  return (
    <>
      <PageHead title="Leads" sub="People who replied with interest. Created automatically from conversations"><button className="btn" onClick={exportCsv}>Export CSV</button></PageHead>
      <div className="row mb">
        <input style={{ maxWidth: 260 }} placeholder="Search name or number" value={search} onChange={(e) => { setSearch(e.target.value); setQd(e.target.value); }} />
        <div className="chips">{[["", "All"], ...STATUSES.map((s) => [s, cap(s)])].map(([k, l]) => <button key={k} className="chip" style={{ cursor: "pointer", border: 0, background: status === k ? "var(--g)" : undefined, color: status === k ? "#fff" : undefined }} onClick={() => { setStatus(k); setPage(1); }}>{l}{k && data?.counts ? ` (${fmtNum(data.counts[k] || 0)})` : ""}</button>)}</div>
      </div>
      <ErrorBox error={error} retry={reload} />
      <div className="card flush">
        {loading && !data ? <Loading /> : data?.items.length === 0 ? <Empty title="No leads yet">When a customer replies positively, or the AI marks them as interested, they appear here.</Empty> : (
          <div className="tw"><table className="t"><thead><tr><th>Lead</th><th>Status</th><th>Last message</th><th>Tags</th><th>When</th><th></th></tr></thead><tbody>
            {data?.items.map((l) => <tr key={l.id} className="click" onClick={() => setOpen(l.id)}><td><b>{l.name || "-"}</b><div className="muted small">{prettyPhone(l.phone)}</div></td><td><Badge v={l.status} /></td><td className="ellipsis small" style={{ maxWidth: 320 }}>{l.lastMessage}</td><td><div className="chips">{(l.tags || []).slice(0, 3).map((t) => <span className="chip" key={t}>{t}</span>)}</div></td><td className="small muted nowrap">{fmtDate(l.lastMessageAt || l.createdAt)}</td><td><button className="btn sm primary" onClick={(e) => { e.stopPropagation(); goChat(l); }}>Open chat</button></td></tr>)}
          </tbody></table></div>
        )}
        {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
      </div>
      {open && <LeadModal id={open} onClose={() => setOpen(null)} onChanged={() => reload(true)} />}
    </>
  );
}
