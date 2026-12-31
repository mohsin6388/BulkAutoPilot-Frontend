import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { A } from "../api.js";
import { useSocket } from "../socket.js";
import { Alert, Badge, Confirm, Empty, ErrorBox, Loading, Modal, PageHead, Pager, Progress, useLoad, useToast } from "../ui.jsx";
import { cap, fmtDate, fmtNum, prettyPhone } from "../util.js";

const FUNNEL = [["total", "Total"], ["pending", "Waiting"], ["sent", "Sent"], ["delivered", "Delivered"], ["read", "Read"], ["replied", "Replied"], ["failed", "Failed"], ["skipped", "Skipped"]];

export default function CampaignDetail({ embedId }) {
  const params = useParams();
  const id = embedId || params.id;
  const [why, setWhy] = useState(null);
  const nav = useNavigate();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [rs, setRs] = useState("");
  const [confirm, setConfirm] = useState(null);
  const st = useLoad(() => A.get(`/campaigns/${id}/stats`), [id]);
  const rec = useLoad(() => A.get(`/campaigns/${id}/recipients`, { page, limit: 25, status: rs || undefined }), [id, page, rs]);
  const fails = useLoad(() => A.get(`/campaigns/${id}/failures`), [id]);
  const c = st.data?.campaign;
  const live = c && ["running", "scheduled", "paused"].includes(c.status);
  const refresh = () => { st.reload(true); rec.reload(true); fails.reload(true); };
  useSocket("campaign:update", (p) => { if (p?.id === id) refresh(); });
  useSocket("message:status", () => { if (live) st.reload(true); });
  useEffect(() => { if (!live) return; const t = setInterval(() => { st.reload(true); rec.reload(true); }, 6000); return () => clearInterval(t); }, [live, id, page, rs]); // eslint-disable-line

  const act = async (what, msg) => { try { await A.post(`/campaigns/${id}/${what}`); toast.ok(msg); refresh(); } catch (e) { toast.err(e); } };
  if (st.loading && !st.data) return <Loading />;
  if (st.error) return <ErrorBox error={st.error} retry={st.reload} />;
  const f = st.data.funnel, r = st.data.rates;
  return (
    <>
      <PageHead title={c.name} sub={<span className="row" style={{ gap: 8 }}><Badge v={c.status} /> Template: {c.template?.name} · Started {fmtDate(c.startedAt || c.scheduledAt)}</span>}>
        {c.status === "running" && <button className="btn" onClick={() => act("pause", "Campaign paused.")}>Pause</button>}
        {c.status === "paused" && <button className="btn primary" onClick={() => act("resume", "Campaign resumed.")}>Resume</button>}
        {["running", "paused", "scheduled"].includes(c.status) && <button className="btn danger" onClick={() => setConfirm("cancel")}>Cancel</button>}
        {f.failed > 0 && !["running"].includes(c.status) && <button className="btn" onClick={() => setConfirm("retry")}>Retry failed ({fmtNum(f.failed)})</button>}
        <Link to="/campaigns" className="btn">Back</Link>
      </PageHead>
      {c.pausedReason && c.status === "paused" && <div className="mb"><Alert kind="warn"><b>Paused:</b> {c.pausedReason}</Alert></div>}
      {c.lastError?.message && <div className="mb"><Alert kind="err">{c.lastError.message}</Alert></div>}
      {c.status === "scheduled" && <div className="mb"><Alert kind="info">Scheduled for {fmtDate(c.scheduledAt)}.</Alert></div>}
      <div className="card mb">
        <div className="row between mb"><b>Progress</b><span className="muted small">{fmtNum(f.total - f.pending)} of {fmtNum(f.total)} processed</span></div>
        <Progress value={f.total - f.pending} max={f.total || 1} />
        <div className="grid g4 mt">{FUNNEL.map(([k, l]) => <div key={k} className="stat"><span className="l">{l}</span><span className="v" style={{ fontSize: 22 }}>{fmtNum(f[k])}</span></div>)}</div>
        <div className="row mt small muted" style={{ gap: 18 }}><span>Delivery rate <b>{r.deliveryRate}%</b></span><span>Read rate <b>{r.readRate}%</b></span><span>Reply rate <b>{r.replyRate}%</b></span><span>Failure rate <b>{r.failureRate}%</b></span></div>
      </div>
      {fails.data?.items?.length > 0 && (
        <div className="card mb"><h3 className="mb">Why messages failed or were skipped</h3>
          {fails.data.items.map((x, i) => <div key={i} className="row between" style={{ borderTop: i ? "1px solid #f1f5f9" : 0, padding: "6px 0" }}><span>{x.message || cap(x.skipReason) || "Unknown error"}{x.code ? <span className="muted small"> (code {x.code})</span> : ""}</span><b>{fmtNum(x.count)}</b></div>)}
        </div>
      )}
      <div className="card flush">
        <div className="row between" style={{ padding: 14 }}><h3>Recipients</h3>
          <select style={{ width: "auto" }} value={rs} onChange={(e) => { setRs(e.target.value); setPage(1); }}><option value="">All</option>{["pending", "sent", "delivered", "read", "replied", "failed", "skipped"].map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select></div>
        {rec.loading && !rec.data ? <Loading /> : rec.data?.items.length === 0 ? <Empty title="No recipients here" /> : (
          <div className="tw"><table className="t"><thead><tr><th>Contact</th><th>Status</th><th>Sent</th><th>Delivered</th><th>Read</th><th>Details</th></tr></thead><tbody>
            {rec.data?.items.map((x) => <tr key={x.id}><td>{x.name || "-"}<div className="muted small">{prettyPhone(x.phone)}</div></td><td><Badge v={x.repliedAt ? "replied" : x.status} /></td><td className="small nowrap">{fmtDate(x.sentAt)}</td><td className="small nowrap">{fmtDate(x.deliveredAt)}</td><td className="small nowrap">{fmtDate(x.readAt)}</td><td>{(x.errorMessage || x.skipReason) && <button className="btn sm danger" onClick={() => setWhy(x)}>Why?</button>}</td></tr>)}
          </tbody></table></div>
        )}
        {rec.data && <Pager page={rec.data.page} pages={rec.data.pages} total={rec.data.total} onPage={setPage} />}
      </div>
      {why && <Modal title="Why the message failed" onClose={() => setWhy(null)}><p className="muted">{why.name || "-"} · {prettyPhone(why.phone)}</p><Alert kind="err">{why.errorMessage || cap(String(why.skipReason).replace(/_/g, " "))}</Alert>{why.errorCode && <p className="small">Error code: {why.errorCode}</p>}</Modal>}
      {confirm === "cancel" && <Confirm danger title="Cancel this campaign?" confirmText="Cancel campaign" message="Messages not yet sent will not be sent. This cannot be undone." onClose={() => setConfirm(null)} onConfirm={async () => { await A.post(`/campaigns/${id}/cancel`); toast.ok("Campaign cancelled."); refresh(); }} />}
      {confirm === "retry" && <Confirm title="Retry failed messages?" confirmText="Retry" message="Failed messages will be queued again. Messages where WhatsApp did not confirm the result are never re-sent automatically, to avoid duplicates." onClose={() => setConfirm(null)} onConfirm={async () => { const r = await A.post(`/campaigns/${id}/retry-failed`); toast.ok(`${r?.requeued ?? 0} queued again.`); refresh(); }} />}
    </>
  );
}
