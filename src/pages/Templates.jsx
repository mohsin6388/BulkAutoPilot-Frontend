import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { A } from "../api.js";
import { Alert, Badge, Confirm, Empty, ErrorBox, Field, Loading, Modal, PageHead, Pager, useLoad, useSubmit, useToast } from "../ui.jsx";
import { cap, debounce, fmtDate } from "../util.js";

const LANGS = [["en", "English"], ["en_US", "English (US)"], ["en_GB", "English (UK)"], ["hi", "Hindi"], ["mr", "Marathi"], ["gu", "Gujarati"], ["ta", "Tamil"], ["te", "Telugu"], ["kn", "Kannada"], ["ml", "Malayalam"], ["bn", "Bengali"], ["pa", "Punjabi"], ["ur", "Urdu"], ["ar", "Arabic"], ["es", "Spanish"], ["pt_BR", "Portuguese (BR)"], ["fr", "French"], ["de", "German"], ["id", "Indonesian"]];
export const varCount = (text) => { const m = [...String(text || "").matchAll(/\{\{(\d+)\}\}/g)].map((x) => Number(x[1])); return m.length ? Math.max(...m) : 0; };

export function TemplatePreview({ t }) {
  const body = (t.body?.text || "").replace(/\{\{(\d+)\}\}/g, (_, n) => t.body?.examples?.[n - 1] || `{{${n}}}`);
  return (
    <div className="preview">
      <div className="bub" style={{ maxWidth: 340 }}>
        {t.header?.format && t.header.format !== "NONE" && (t.header.format === "TEXT" ? <b>{t.header.text}</b> : <div className="muted small" style={{ background: "#e2e8f0", padding: 18, borderRadius: 8, textAlign: "center", marginBottom: 6 }}>{t.header.format} header</div>)}
        <div>{body || <span className="muted">Message text appears here</span>}</div>
        {t.footer && <div className="small muted" style={{ marginTop: 6 }}>{t.footer}</div>}
      </div>
      {(t.buttons || []).map((b, i) => <div key={i} className="bub" style={{ maxWidth: 340, marginTop: 4, textAlign: "center", color: "#0369a1" }}>{b.type === "URL" ? "🔗 " : b.type === "PHONE_NUMBER" ? "📞 " : "↩ "}{b.text}</div>)}
    </div>
  );
}

function CreateTemplate({ onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ name: "", language: "en", category: "MARKETING", headerFormat: "NONE", headerText: "", headerExample: "", headerMedia: null, body: "", examples: [], footer: "", buttons: [], addSecurity: true, codeMinutes: 10 });
  const [uploading, setUploading] = useState(false);
  const bodyVars = varCount(f.body);
  const headVars = f.headerFormat === "TEXT" ? varCount(f.headerText) : 0;
  const isAuth = f.category === "AUTHENTICATION";
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const ex = (i) => f.examples[i] || "";
  const setEx = (i, v) => { const a = [...f.examples]; a[i] = v; set("examples", a); };

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try { const r = await A.upload("/templates/media", file); set("headerMedia", { ...r, name: file.name }); } catch (e) { toast.err(e); } finally { setUploading(false); }
  };
  const addBtn = (type) => set("buttons", [...f.buttons, type === "QUICK_REPLY" ? { type, text: "" } : type === "URL" ? { type, text: "", url: "" } : { type, text: "", phone: "" }]);
  const upBtn = (i, patch) => set("buttons", f.buttons.map((b, j) => (j === i ? { ...b, ...patch } : b)));

  const { run, busy, errors } = useSubmit(async () => {
    const header = isAuth ? { format: "NONE" } : f.headerFormat === "NONE" ? { format: "NONE" } : f.headerFormat === "TEXT" ? { format: "TEXT", text: f.headerText, ...(headVars ? { example: f.headerExample } : {}) } : { format: f.headerFormat, handle: f.headerMedia?.handle, mediaUrl: f.headerMedia?.mediaUrl };
    const body = { category: f.category, name: f.name.trim().toLowerCase(), language: f.language, header,
      body: { text: isAuth ? "" : f.body, examples: Array.from({ length: bodyVars }, (_, i) => ex(i)) },
      ...(!isAuth && f.footer ? { footer: f.footer } : {}), buttons: isAuth ? [] : f.buttons,
      ...(isAuth ? { auth: { addSecurityRecommendation: f.addSecurity, codeExpirationMinutes: Number(f.codeMinutes) || undefined } } : {}) };
    await A.post("/templates", body);
    toast.ok("Template submitted to WhatsApp for approval. This usually takes a few minutes.");
    onSaved();
  });
  const preview = { header: { format: f.headerFormat, text: f.headerText }, body: { text: isAuth ? "{{1}} is your verification code." : f.body, examples: f.examples }, footer: f.footer, buttons: f.buttons };

  return (
    <Modal wide title="New message template" onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy || uploading || !f.name} onClick={run}>{busy ? "Submitting..." : "Submit for approval"}</button></>}>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="col">
          <Field label="Template name" hint="lowercase letters, numbers and underscores, e.g. diwali_offer" error={errors.name}><input value={f.name} onChange={(e) => set("name", e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_"))} maxLength={512} /></Field>
          <div className="grid g2">
            <Field label="Category" hint="Marketing = offers & promotions" error={errors.category}><select value={f.category} onChange={(e) => set("category", e.target.value)}><option value="MARKETING">Marketing</option><option value="UTILITY">Utility</option><option value="AUTHENTICATION">Authentication (OTP)</option></select></Field>
            <Field label="Language" error={errors.language}><select value={f.language} onChange={(e) => set("language", e.target.value)}>{LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select></Field>
          </div>
          {isAuth ? (
            <>
              <Alert kind="info">Authentication templates have a fixed WhatsApp format: "{"{{1}}"} is your verification code" with a copy-code button.</Alert>
              <label className="check"><input type="checkbox" checked={f.addSecurity} onChange={(e) => set("addSecurity", e.target.checked)} />Add "do not share this code" line</label>
              <Field label="Code expiry (minutes)"><input type="number" min={1} max={90} value={f.codeMinutes} onChange={(e) => set("codeMinutes", e.target.value)} /></Field>
            </>
          ) : (
            <>
              <Field label="Header (optional)" error={errors.header}>
                <select value={f.headerFormat} onChange={(e) => set("headerFormat", e.target.value)}><option value="NONE">None</option><option value="TEXT">Text</option><option value="IMAGE">Image</option><option value="VIDEO">Video</option><option value="DOCUMENT">Document (PDF)</option></select>
              </Field>
              {f.headerFormat === "TEXT" && <><Field label="Header text" hint="Up to 60 characters. One {{1}} allowed."><input value={f.headerText} maxLength={60} onChange={(e) => set("headerText", e.target.value)} /></Field>{headVars > 0 && <Field label="Header sample for {{1}}"><input value={f.headerExample} onChange={(e) => set("headerExample", e.target.value)} /></Field>}</>}
              {["IMAGE", "VIDEO", "DOCUMENT"].includes(f.headerFormat) && (
                <Field label="Sample file" hint="WhatsApp reviews a sample. You can send a different file in each campaign.">
                  <input type="file" accept={f.headerFormat === "IMAGE" ? "image/jpeg,image/png" : f.headerFormat === "VIDEO" ? "video/mp4" : "application/pdf"} onChange={(e) => upload(e.target.files?.[0])} />
                  {uploading && <span className="muted small">Uploading...</span>}{f.headerMedia && <span className="small" style={{ color: "var(--g2)" }}>✔ {f.headerMedia.name}</span>}
                </Field>
              )}
              <Field label="Message text *" hint={`Use {{1}}, {{2}} for variables (name, offer...). Max 1024 characters. ${f.body.length}/1024`} error={errors.body || errors.text}>
                <textarea rows={6} maxLength={1024} value={f.body} onChange={(e) => set("body", e.target.value)} placeholder={"Hi {{1}}, our Diwali sale is live! Get 20% off on everything till Sunday."} />
              </Field>
              {bodyVars > 0 && <div className="col"><div className="small" style={{ fontWeight: 500 }}>Sample values (required by WhatsApp review)</div>{Array.from({ length: bodyVars }, (_, i) => <input key={i} placeholder={`Example for {{${i + 1}}}`} value={ex(i)} onChange={(e) => setEx(i, e.target.value)} />)}</div>}
              <Field label="Footer (optional)" hint="e.g. Reply STOP to opt out"><input maxLength={60} value={f.footer} onChange={(e) => set("footer", e.target.value)} /></Field>
              <div>
                <div className="small" style={{ fontWeight: 500, marginBottom: 6 }}>Buttons (optional)</div>
                {f.buttons.map((b, i) => (
                  <div key={i} className="row" style={{ marginBottom: 6, flexWrap: "nowrap" }}>
                    <Badge>{b.type === "QUICK_REPLY" ? "Reply" : b.type === "URL" ? "Link" : "Call"}</Badge>
                    <input placeholder="Button text" maxLength={25} value={b.text} onChange={(e) => upBtn(i, { text: e.target.value })} />
                    {b.type === "URL" && <input placeholder="https://..." value={b.url} onChange={(e) => upBtn(i, { url: e.target.value })} />}
                    {b.type === "PHONE_NUMBER" && <input placeholder="+91..." value={b.phone} onChange={(e) => upBtn(i, { phone: e.target.value })} />}
                    <button className="btn sm" onClick={() => set("buttons", f.buttons.filter((_, j) => j !== i))}>✕</button>
                  </div>
                ))}
                <div className="row"><button className="btn sm" onClick={() => addBtn("QUICK_REPLY")}>+ Quick reply</button><button className="btn sm" onClick={() => addBtn("URL")}>+ Link</button><button className="btn sm" onClick={() => addBtn("PHONE_NUMBER")}>+ Call</button></div>
              </div>
            </>
          )}
        </div>
        <div><div className="small muted mb">Preview</div><TemplatePreview t={preview} /><div className="muted small mt">WhatsApp reviews every template. Marketing templates need a clear opt-out path such as a "Stop" quick reply or footer.</div></div>
      </div>
    </Modal>
  );
}

export default function Templates() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [create, setCreate] = useState(false);
  const [view, setView] = useState(null);
  const [chosen, setPick] = useState(null);
  const [del, setDel] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const setQd = useMemo(() => debounce((v) => { setQ(v); setPage(1); }, 350), []);
  const { data, error, loading, reload } = useLoad(() => A.get("/templates", { page, limit: 20, status: status || undefined, search: q || undefined }), [page, status, q]);

  const sync = async () => {
    setSyncing(true);
    try { const r = await A.post("/templates/sync"); toast.ok(`Synced with WhatsApp${r?.created != null ? `: ${r.created} new, ${r.updated} updated` : ""}.`); reload(true); } catch (e) { toast.err(e); } finally { setSyncing(false); }
  };

  const pick = data?.items.find((t) => t.id === chosen?.id) || data?.items[0];
  return (
    <>
      <PageHead title="Templates" sub="Pre-approved messages you can send in campaigns and follow-ups"><button className="btn" onClick={sync} disabled={syncing}>{syncing ? "Syncing..." : "Sync from WhatsApp"}</button><button className="btn primary" onClick={() => setCreate(true)}>+ New template</button></PageHead>
      <div className="row mb">
        <input style={{ maxWidth: 260 }} placeholder="Search by name" value={search} onChange={(e) => { setSearch(e.target.value); setQd(e.target.value); }} />
        <select style={{ width: "auto" }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="APPROVED">Approved</option><option value="PENDING">Pending</option><option value="REJECTED">Rejected</option><option value="PAUSED">Paused</option></select>
      </div>
      <ErrorBox error={error} retry={reload} />
      {loading && !data ? <Loading /> : data?.items.length === 0 ? <div className="card"><Empty title="No templates yet">Create a template, or press "Sync from WhatsApp" to import the ones already in your account.</Empty></div> : (
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]" style={{ alignItems: "start" }}>
          <div className="card col">
            {data?.items.map((t) => (
              <button type="button" key={t.id} className="row between" style={{ textAlign: "left", padding: 12, borderRadius: 12, border: `1px solid ${pick?.id === t.id ? "#059669" : "#e5e7eb"}` }} onClick={() => setPick(t)}>
                <span><b style={{ overflowWrap: "anywhere" }}>{t.name}</b><span className="muted small" style={{ display: "block" }}>{t.category} · {t.language}</span></span><Badge v={t.status} />
              </button>
            ))}
          </div>
          {pick && <div className="card col">
            <div className="row between"><h3>{pick.name}</h3><Badge v={pick.status} /></div>
            <TemplatePreview t={pick} />
            {pick.status === "REJECTED" && pick.rejectedReason && <Alert kind="err">{pick.rejectedReason}</Alert>}
            <div className="row">
              <button className="btn danger" onClick={() => setDel(pick)}>Delete from Meta</button>
              {pick.status === "APPROVED" && <Link className="btn primary" to={`/campaigns/new?template=${pick.id}`}>Use in campaign</Link>}
            </div>
          </div>}
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
      {create && <CreateTemplate onClose={() => setCreate(false)} onSaved={() => { setCreate(false); reload(true); }} />}
      {view && <Modal title={view.name} onClose={() => setView(null)} footer={<button className="btn" onClick={() => setView(null)}>Close</button>}><div className="col"><div className="row"><Badge v={view.status} /><span className="muted small">{view.category} · {view.language} · {view.variableCount} variable(s)</span></div>{view.status === "REJECTED" && <Alert kind="err">Rejected: {view.rejectedReason || "WhatsApp did not give a reason."}</Alert>}<TemplatePreview t={view} /></div></Modal>}
      {del && <Confirm danger title="Delete template?" confirmText="Delete" message={<>"{del.name}" will be deleted from WhatsApp too (all languages of this name). Running campaigns that use it are not affected, but you can no longer use it.</>} onClose={() => setDel(null)} onConfirm={async () => { await A.del(`/templates/${del.id}`); toast.ok("Template deleted."); reload(true); }} />}
    </>
  );
}
