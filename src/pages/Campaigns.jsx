import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { A } from "../api.js";
import { useSocket } from "../socket.js";
import { Badge, Confirm, Empty, ErrorBox, Loading, PageHead, Pager, Progress, useLoad, useToast } from "../ui.jsx";
import { debounce, fmtDate, fmtNum } from "../util.js";

export default function Campaigns() {
  const nav = useNavigate();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [del, setDel] = useState(null);
  const setQd = useMemo(() => debounce((v) => { setQ(v); setPage(1); }, 350), []);
  const { data, error, loading, reload } = useLoad(() => A.get("/campaigns", { page, limit: 20, status: status || undefined, search: q || undefined }), [page, status, q]);
  useSocket("campaign:update", () => reload(true));

  const clone = async (c) => { try { const r = await A.post(`/campaigns/${c.id}/clone`); toast.ok("Copied as a new draft."); nav(`/campaigns/${r.id}/edit`); } catch (e) { toast.err(e); } };
  return (
    <>
      <PageHead title="Campaigns" sub="Bulk WhatsApp messages with live delivery tracking"><Link to="/campaigns/new" className="btn primary">+ New campaign</Link></PageHead>
      <div className="row mb">
        <input style={{ maxWidth: 260 }} placeholder="Search by name" value={search} onChange={(e) => { setSearch(e.target.value); setQd(e.target.value); }} />
        <select style={{ width: "auto" }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option>{["draft", "scheduled", "running", "paused", "completed", "cancelled", "failed"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select>
      </div>
      <ErrorBox error={error} retry={reload} />
      <div className="card flush">
        {loading && !data ? <Loading /> : data?.items.length === 0 ? <Empty title="No campaigns yet">Create your first campaign to message your contacts on WhatsApp.<div className="mt"><Link to="/campaigns/new" className="btn primary">Create campaign</Link></div></Empty> : (
          <div className="tw"><table className="t"><thead><tr><th>Campaign</th><th>Status</th><th>Progress</th><th>Sent</th><th>Delivered</th><th>Read</th><th>Replied</th><th>Failed</th><th>Created</th><th /></tr></thead><tbody>
            {data?.items.map((c) => {
              const k = c.counters || {}; const done = (k.total || 0) - (k.pending || 0);
              return (
                <tr key={c.id} className="click" onClick={() => nav(c.status === "draft" ? `/campaigns/${c.id}/edit` : `/campaigns/${c.id}`)}>
                  <td><b>{c.name}</b><div className="muted small">{c.template?.name}</div></td>
                  <td><Badge v={c.status} /></td>
                  <td style={{ minWidth: 120 }}>{k.total ? <><Progress value={done} max={k.total} /><span className="muted small">{fmtNum(done)} / {fmtNum(k.total)}</span></> : <span className="muted">-</span>}</td>
                  <td>{fmtNum(k.sent || 0)}</td><td>{fmtNum(k.delivered || 0)}</td><td>{fmtNum(k.read || 0)}</td><td>{fmtNum(k.replied || 0)}</td><td>{fmtNum(k.failed || 0)}</td>
                  <td className="small muted nowrap">{fmtDate(c.createdAt)}</td>
                  <td className="right nowrap" onClick={(e) => e.stopPropagation()}><button className="btn sm" onClick={() => clone(c)}>Copy</button>{["draft", "completed", "cancelled", "failed"].includes(c.status) && <> <button className="btn sm danger" onClick={() => setDel(c)}>Delete</button></>}</td>
                </tr>
              );
            })}
          </tbody></table></div>
        )}
        {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
      </div>
      {del && <Confirm danger title="Delete campaign?" confirmText="Delete" message={<>"{del.name}" and its recipient list will be removed. Messages already sent stay in the inbox.</>} onClose={() => setDel(null)} onConfirm={async () => { await A.del(`/campaigns/${del.id}`); toast.ok("Campaign deleted."); reload(true); }} />}
    </>
  );
}
