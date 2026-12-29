import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { A } from "../api.js";
import { useAuth } from "../auth.jsx";
import ImportWizard from "../ImportWizard.jsx";
import VariableMap, { normalizeMap } from "../VariableMap.jsx";
import { Alert, Badge, ErrorBox, Field, Loading, PageHead, Pager, TagInput, useLoad, useToast } from "../ui.jsx";
import { fmtNum, prettyPhone } from "../util.js";
import { TemplatePreview } from "./Templates.jsx";

function ContactList({ selected, sheetId, onChange }) {
  const sel = new Set(selected);
  const [q, setQ] = useState("");
  const [delivery, setDelivery] = useState(sheetId ? "" : "unsent");
  const [page, setPage] = useState(1);
  const { data, loading, error } = useLoad(() => A.get("/contacts", { page, limit: 50, delivery: delivery || undefined, tag: sheetId ? `import-${sheetId}` : undefined, search: q || undefined, optedOut: false }), [q, page, delivery]);
  const items = data?.items || [];
  const allOnPage = items.length > 0 && items.every((c) => sel.has(c.id));
  const toggle = (ids, on) => { const n = new Set(sel); ids.forEach((id) => (on ? n.add(id) : n.delete(id))); onChange([...n]); };
  const pages = data?.pages || Math.max(1, Math.ceil((data?.total || 0) / 50));
  return (
    <div>
      <div className="muted small mb">{sel.size ? `${sel.size} selected${sel.size > 5000 ? " (maximum 5,000)" : ""}` : sheetId ? "Nothing ticked: the whole sheet will receive it." : "Tick the people who should receive it."}{sel.size > 0 && <> <button type="button" className="btn sm" onClick={() => onChange([])}>Clear</button></>}</div>
      <div className="row mb">
        {[["", "All"], ["unsent", "Not sent yet"], ["sent", "Previously sent"]].map(([v, l]) => <button key={v} type="button" className={`btn sm ${delivery === v ? "primary" : ""}`} onClick={() => { setDelivery(v); setPage(1) }}>{l}</button>)}
      </div>
      <input placeholder="Search name or number" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="mb" />
      <ErrorBox error={error} />
      {loading ? <Loading /> : items.length === 0 ? <div className="muted">No contacts match this filter.</div> : (
        <>
          <label className="check"><input type="checkbox" checked={allOnPage} onChange={() => toggle(items.map((c) => c.id), !allOnPage)} /><b>Select all on this page</b></label>
          {items.map((c) => <label key={c.id} className="check" style={{ padding: "6px 0" }}><input type="checkbox" checked={sel.has(c.id)} onChange={() => toggle([c.id], !sel.has(c.id))} /><span>{c.name || "(no name)"} <span className="muted">{prettyPhone(c.phone)}</span></span></label>)}
        </>
      )}
      {data && <Pager page={page} pages={pages} total={data.total} onPage={setPage} />}
    </div>
  );
}

export default function CampaignWizard() {
  const { id } = useParams();
  const nav = useNavigate();
  const [query] = useSearchParams();
  const toast = useToast();
  const { me, loadMe } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState({ name: "", numberId: "", templateId: query.get("template") || "", audience: { type: "all" }, variableMap: [], headerMediaUrl: "", followUpRuleId: "", dailyLimit: "100", confirmOptIn: false });
  const [sheet, setSheet] = useState(false);
  const [est, setEst] = useState(null);
  const [test, setTest] = useState({ phone: "", sampleName: "" });
  const [testing, setTesting] = useState(false);
  const set = (patch) => setF((s) => ({ ...s, ...patch }));

  const nums = useLoad(() => A.get("/whatsapp/numbers"), []);
  const tpls = useLoad(() => A.get("/templates", { status: "APPROVED", limit: 100 }), []);
  const rules = useLoad(() => A.get("/followups"), []);
  const tags = useLoad(() => A.get("/contacts/tags"), []);
  const existing = useLoad(async () => {
    if (!id) return null;
    const c = await A.get(`/campaigns/${id}`);
    setF((s) => ({ ...s, name: c.name, numberId: c.numberId, templateId: c.templateId, audience: c.audience, variableMap: c.variableMap || [], dailyLimit: String(c.dailyLimit || ""), headerMediaUrl: c.headerMediaUrl || "", followUpRuleId: c.followUpRuleId || "" }));
    return c;
  }, [id]);

  const connected = (nums.data?.items || []).filter((n) => n.status === "connected");
  useEffect(() => { if (!f.numberId && connected.length) set({ numberId: (connected.find((n) => n.isDefault) || connected[0]).id }); }, [nums.data]); // eslint-disable-line
  const tpl = (tpls.data?.items || []).find((t) => t.id === f.templateId);
  const mediaHeader = tpl && ["IMAGE", "VIDEO", "DOCUMENT"].includes(tpl.header?.format);

  const aud = () => {
    const a = f.audience;
    if (a.type === "tags") return { type: "tags", tags: a.tags || [] };
    if (a.type === "sheet") return { type: "sheet", importJobId: a.importJobId };
    if (a.type === "contacts") return { type: "contacts", contactIds: a.contactIds || [] };
    return { type: "all" };
  };
  const audValid = () => (f.audience.type === "tags" ? f.audience.tags?.length : f.audience.type === "sheet" ? f.audience.importJobId : f.audience.type === "contacts" ? f.audience.contactIds?.length : true);
  useEffect(() => {
    if (!audValid()) { setEst(null); return; }
    A.post("/campaigns/estimate", { audience: aud() }).then(setEst).catch(() => setEst(null));
    // eslint-disable-next-line
  }, [JSON.stringify(f.audience)]);

  const payload = () => ({ name: f.name.trim(), templateId: f.templateId, numberId: f.numberId, audience: aud(), variableMap: normalizeMap(tpl, f.variableMap), ...(f.headerMediaUrl ? { headerMediaUrl: f.headerMediaUrl } : {}), followUpRuleId: f.followUpRuleId || null, dailyLimit: Number(f.dailyLimit) || 0 });
  const perDay = Number(f.dailyLimit) || 0;
  const limitOk = Number.isInteger(perDay) && perDay >= 0 && perDay <= 5000;

  const ready = !!f.name.trim() && !!f.templateId && !!f.numberId && !!audValid() && !(mediaHeader && !f.headerMediaUrl) && limitOk;
  const save = async (launch) => {
    setBusy(true); setErr("");
    try {
      const body = payload();
      let c = id ? await A.patch(`/campaigns/${id}`, body) : await A.post("/campaigns", body);
      if (launch) {
        c = await A.post(`/campaigns/${c.id}/launch`, { confirmOptIn: true });
        toast.ok("Campaign started.");
      } else toast.ok("Draft saved.");
      loadMe().catch(() => {});
      nav(`/campaigns/${c.id}`);
    } catch (e) { setErr(e.message); window.scrollTo(0, 0); } finally { setBusy(false); }
  };
  const sendTest = async () => {
    setTesting(true);
    try { await A.post("/campaigns/test-send", { templateId: f.templateId, numberId: f.numberId, phone: test.phone, sampleName: test.sampleName || undefined, ...(f.headerMediaUrl ? { headerMediaUrl: f.headerMediaUrl } : {}), params: [] }); toast.ok("Test message sent."); } catch (e) { toast.err(e); } finally { setTesting(false); }
  };

  if ((id && existing.loading) || nums.loading || tpls.loading) return <Loading />;
  if (existing.data && existing.data.status !== "draft") return <Alert kind="warn">Only draft campaigns can be edited.</Alert>;

  return (
    <>
      <PageHead title={id ? "Edit campaign" : "Create WhatsApp campaign"} sub="Choose contacts, pick an approved template, then start" />
      {err && <div className="mb"><Alert kind="err">{err}</Alert></div>}
      <ErrorBox error={nums.error || tpls.error} />
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="card col">
            {connected.length === 0 && <Alert kind="warn">No connected WhatsApp number. Connect one first from the WhatsApp page.</Alert>}
            <Field label="Campaign name *"><input value={f.name} maxLength={160} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Diwali sale - Oct" autoFocus /></Field>
            <Field label="Send from"><select value={f.numberId} onChange={(e) => set({ numberId: e.target.value })}>{connected.map((n) => <option key={n.id} value={n.id}>{prettyPhone(n.displayPhone)} {n.verifiedName ? `· ${n.verifiedName}` : ""}</option>)}</select></Field>
            <Field label="Who should receive it?">
              <select value={f.audience.type} onChange={(e) => set({ audience: { type: e.target.value } })}>
                <option value="all">All my contacts</option><option value="tags">Contacts with certain tags</option><option value="contacts">Specific contacts</option><option value="sheet">Upload a sheet (CSV / Excel)</option>
              </select>
            </Field>
            {f.audience.type === "tags" && <Field label="Tags" hint="People with ANY of these tags"><TagInput value={f.audience.tags || []} onChange={(t) => set({ audience: { type: "tags", tags: t } })} />{(tags.data || []).length > 0 && <div className="chips" style={{ marginTop: 6 }}>{tags.data.slice(0, 15).map((t) => <button key={t.tag} type="button" className="chip" style={{ cursor: "pointer", border: 0 }} onClick={() => set({ audience: { type: "tags", tags: [...new Set([...(f.audience.tags || []), t.tag])] } })}>{t.tag} ({t.count})</button>)}</div>}</Field>}
            {f.audience.type === "sheet" && <div className="row"><button className="btn" onClick={() => setSheet(true)}>{f.audience.importJobId ? "Upload a different sheet" : "Upload sheet"}</button>{f.audience.importJobId && <Badge v="green">Sheet ready</Badge>}</div>}
            {(f.audience.type === "contacts" || (f.audience.type === "sheet" && f.audience.importJobId)) && (() => {
              const sheetId = f.audience.type === "sheet" ? f.audience.importJobId : f.audience.sheetId;
              return <ContactList key={sheetId || "all"} sheetId={sheetId} selected={f.audience.contactIds || []} onChange={(ids) => set({ audience: sheetId && !ids.length ? { type: "sheet", importJobId: sheetId } : { type: "contacts", contactIds: ids, sheetId } })} />;
            })()}
            <Alert kind="info">Contacts who opted out (replied STOP) are always excluded. Numbers are de-duplicated.</Alert>
            {est && <Alert kind={est.withinPlan === false ? "err" : "ok"}><b>{fmtNum(est.eligible)}</b> people will receive this.{est.excludedOptedOut ? ` ${fmtNum(est.excludedOptedOut)} opted-out excluded.` : ""}{est.bulkMessagesRemaining != null && <> Your plan has <b>{fmtNum(est.bulkMessagesRemaining)}</b> bulk messages left.</>}{est.withinPlan === false && " This is more than your plan allows, pick a smaller audience or upgrade."}</Alert>}
        </div>
        <div className="col">
          <div className="card col">
            <Field label="Template *" hint="Only approved templates can be sent. Create one on the Templates page.">
              <select value={f.templateId} onChange={(e) => set({ templateId: e.target.value, variableMap: [] })}><option value="">Choose a template...</option>{(tpls.data?.items || []).map((t) => <option key={t.id} value={t.id}>{t.name} · {t.language} · {t.category}</option>)}</select>
            </Field>
            {tpl && <><div className="row"><Badge v="APPROVED" /><span className="muted small">{tpl.language}</span></div><TemplatePreview t={tpl} /></>}
            {tpl && <div><h3 className="mb">Fill the variables</h3><VariableMap template={tpl} value={f.variableMap} onChange={(v) => set({ variableMap: v })} /></div>}
            {mediaHeader && <Field label={`${tpl.header.format.toLowerCase()} link *`} hint="A public https:// link to the file that should be sent with this campaign. Upload a file below to get one."><input value={f.headerMediaUrl} placeholder="https://..." onChange={(e) => set({ headerMediaUrl: e.target.value })} />
              <input type="file" accept={tpl.header.format === "IMAGE" ? "image/jpeg,image/png" : tpl.header.format === "VIDEO" ? "video/mp4" : "application/pdf"} onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { const r = await A.upload("/templates/media", file); set({ headerMediaUrl: r.mediaUrl }); toast.ok("File uploaded."); } catch (x) { toast.err(x); } }} /></Field>}
            <div className="card" >
              <b>Send a test first</b><div className="muted small mb">Sends this template to one number. It doesn't count as a bulk message.</div>
              <div className="row"><input style={{ maxWidth: 220 }} placeholder="Your number with country code" value={test.phone} onChange={(e) => setTest({ ...test, phone: e.target.value })} /><input style={{ maxWidth: 160 }} placeholder="Sample name" value={test.sampleName} onChange={(e) => setTest({ ...test, sampleName: e.target.value })} /><button className="btn" disabled={testing || !test.phone || (mediaHeader && !f.headerMediaUrl)} onClick={sendTest}>{testing ? "Sending..." : "Send test"}</button></div>
              <div className="muted small mt">Test variables use the contact name you type and the fixed text from your mapping.</div>
            </div>
          </div>
          <div className="card col">
            <Field label="Contacts per day" hint={!limitOk ? "Enter a whole number from 1 to 5000, or leave empty." : perDay && est ? `Finishes in about ${Math.ceil(est.eligible / perDay)} day(s). Each next day's batch goes at the same time you press Start.` : "Leave empty to send to everyone at once."}>
              <input type="number" min="1" max="5000" step="1" value={f.dailyLimit} onChange={(e) => set({ dailyLimit: e.target.value })} style={{ maxWidth: 180 }} />
            </Field>
            <Field label="Automatic follow-up (optional)" hint="Send a reminder to people who don't reply. Create rules on the Follow-ups page. Works only while Automation is ON.">
              <select value={f.followUpRuleId} onChange={(e) => set({ followUpRuleId: e.target.value })}><option value="">No follow-up</option>{(rules.data?.items || []).filter((r) => r.enabled).map((r) => <option key={r.id} value={r.id}>{r.name} ({r.steps.length} step{r.steps.length > 1 ? "s" : ""})</option>)}</select>
            </Field>
            {me.organization.sendWindow?.enabled && <Alert kind="info">Your send window is {me.organization.sendWindow.start}-{me.organization.sendWindow.end}. Messages outside it wait until the window opens.</Alert>}
          </div>
        </div>
      </div>
      <div className="card col" style={{ marginTop: 16 }}>
            <label className="check"><input type="checkbox" checked={f.confirmOptIn} onChange={(e) => set({ confirmOptIn: e.target.checked })} /><span><b>I confirm</b> that these contacts agreed to receive WhatsApp messages from my business.</span></label>
        <div className="row between">
          <button className="btn" onClick={() => nav("/campaigns")} disabled={busy}>Cancel</button>
          <div className="row">
            <button className="btn" disabled={busy || !ready} onClick={() => save(false)}>Save draft</button>
            <button className="btn primary" disabled={busy || !ready || !f.confirmOptIn || est?.withinPlan === false} onClick={() => save(true)}>{busy ? "Please wait..." : "Start campaign"}</button>
          </div>
        </div>
      </div>
      {sheet && <ImportWizard purpose="audience" onClose={() => setSheet(false)} onDone={(job) => set({ audience: { type: "sheet", importJobId: job.id } })} />}
    </>
  );
}
