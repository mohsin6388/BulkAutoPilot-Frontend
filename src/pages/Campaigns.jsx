import { useState } from "react";
import { A } from "../api.js";
import { Badge, Empty, ErrorBox, Loading, Modal, PageHead, Pager, useLoad } from "../ui.jsx";
import { fmtDate } from "../util.js";
import CampaignWizard from "./CampaignWizard";
import CampaignDetail from "./CampaignDetail";

export default function Campaigns() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState(null);
  const [create, setCreate] = useState(false);
  const { data, loading, error, reload } = useLoad(() => A.get("/campaigns", { page, limit: 12, status: status || undefined }), [page, status]);
  return (
    <>
      <PageHead title="Campaigns" sub="Click a campaign to see every number and any errors">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ width: "auto" }}>
          <option value="">All</option>
          {["draft", "running", "paused", "completed", "failed", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn primary" onClick={() => setCreate(true)}>Create bulk campaign</button>
      </PageHead>
      <ErrorBox error={error} />
      {loading && !data ? <Loading /> : data?.items.length === 0 ? <div className="card"><Empty title="No campaigns yet" /></div> : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {data?.items.map((c) => (
            <button type="button" key={c.id} className="card col" style={{ textAlign: "left", outline: sel === c.id ? "2px solid #059669" : "none" }} onClick={() => setSel(sel === c.id ? null : c.id)}>
              <div className="row between"><b style={{ overflowWrap: "anywhere" }}>{c.name}</b><Badge v={c.status} /></div>
              <div className="small muted">{fmtDate(c.createdAt)}</div>
              <div className="row small"><span>Total {c.counters?.total || 0}</span><span style={{ color: "#047857" }}>Sent {c.counters?.sent || 0}</span><span style={{ color: "#dc2626" }}>Failed {c.counters?.failed || 0}</span></div>
            </button>
          ))}
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
      {sel && <div className="mt"><CampaignDetail key={sel} embedId={sel} /></div>}
      {create && <Modal wide title="Create WhatsApp campaign" onClose={() => { setCreate(false); reload(true); }}><CampaignWizard onClose={() => { setCreate(false); reload(true); }} /></Modal>}
    </>
  );
}
