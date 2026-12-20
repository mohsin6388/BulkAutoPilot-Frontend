import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { A } from "../api.js";
import { useAuth } from "../auth.jsx";
import ImportWizard from "../ImportWizard.jsx";
import VariableMap, { normalizeMap } from "../VariableMap.jsx";
import { Alert, Badge, ErrorBox, Field, Loading, Modal, PageHead, TagInput, useLoad, useToast } from "../ui.jsx";
import { fmtNum, prettyPhone, TIMEZONES } from "../util.js";
import { TemplatePreview } from "./Templates.jsx";

const STEPS = ["Basics", "Audience", "Variables", "Follow-up", "Review & send"];

function ContactPicker({ selected, onClose, onSave }) {
  const [sel, setSel] = useState(new Set(selected));
  const [q, setQ] = useState("");
  const { data, loading } = useLoad(() => A.get("/contacts", { limit: 100, search: q || undefined, optedOut: false }), [q]);
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <Modal title="Choose contacts" onClose={onClose} footer={<><span className="muted grow">{sel.size} selected</span><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={() => onSave([...sel])}>Use these</button></>}>
      <input placeholder="Search name or number" value={q} onChange={(e) => setQ(e.target.value)} className="mb" />
      {loading ? <Loading /> : (data?.items || []).map((c) => <label key={c.id} className="check" style={{ padding: "6px 0" }}><input type="checkbox" checked={sel.has(c.id)} onChange={() => toggle(c.id)} /><span>{c.name || "(no name)"} <span className="muted">{prettyPhone(c.phone)}</span></span></label>)}
      {data && data.total > 100 && <div className="muted small mt">Showing the first 100. Use search to find others, or choose "By tag" / "Upload sheet" for big groups.</div>}
    </Modal>
  );
}

export default function CampaignWizard() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { me, loadMe } = useAuth();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState({ name: "", numberId: "", templateId: "", audience: { type: "all" }, variableMap: [], headerMediaUrl: "", followUpRuleId: "", confirmOptIn: false, when: "now", at: "", tz: me.organization.timezone });
  const [pickContacts, setPickContacts] = useState(false);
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
    setF((s) => ({ ...s, name: c.name, numberId: c.numberId, templateId: c.templateId, audience: c.audience, variableMap: c.variableMap || [], headerMediaUrl: c.headerMediaUrl || "", followUpRuleId: c.followUpRuleId || "" }));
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
    if (step !== 1 && step !== 4) return;
    if (!audValid()) { setEst(null); return; }
    A.post("/campaigns/estimate", { audience: aud() }).then(setEst).catch(() => setEst(null));
    // eslint-disable-next-line
  }, [step, JSON.stringify(f.audience)]);

  const payload = () => ({ name: f.name.trim(), templateId: f.templateId, numberId: f.numberId, audience: aud(), variableMap: normalizeMap(tpl, f.variableMap), ...(f.headerMediaUrl ? { headerMediaUrl: f.headerMediaUrl } : {}), followUpRuleId: f.followUpRuleId || null });

  const can = [!!f.name.trim() && !!f.templateId && !!f.numberId, !!audValid(), !(mediaHeader && !f.headerMediaUrl), true, f.confirmOptIn && (f.when === "now" || f.at)];

  const save = async (launch) => {
    setBusy(true); setErr("");
    try {
      const body = payload();
      let c = id ? await A.patch(`/campaigns/${id}`, body) : await A.post("/campaigns", body);
      if (launch) {
        const sched = f.when === "later" && f.at ? { scheduleAt: f.at, timezone: f.tz } : {};
        c = await A.post(`/campaigns/${c.id}/launch`, { confirmOptIn: true, ...sched });
        toast.ok(f.when === "later" ? "Campaign scheduled." : "Campaign started.");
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
      <PageHead title={id ? "Edit campaign" : "New campaign"} sub="Send an approved template to a group of contacts" />
      <div className="steps">{STEPS.map((s, i) => <span key={s} className={i === step ? "on" : i < step ? "done" : ""}>{i + 1}. {s}</span>)}</div>
      {err && <div className="mb"><Alert kind="err">{err}</Alert></div>}
      <ErrorBox error={nums.error || tpls.error} />
      <div className="card col">
        {step === 0 && (
          <>
            {connected.length === 0 && <Alert kind="warn">No connected WhatsApp number. Connect one first from the WhatsApp page.</Alert>}
            <Field label="Campaign name *"><input value={f.name} maxLength={160} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Diwali sale - Oct" autoFocus /></Field>
            <Field label="Send from"><select value={f.numberId} onChange={(e) => set({ numberId: e.target.value })}>{connected.map((n) => <option key={n.id} value={n.id}>{prettyPhone(n.displayPhone)} {n.verifiedName ? `· ${n.verifiedName}` : ""}</option>)}</select></Field>
            <Field label="Template *" hint="Only approved templates can be sent. Create one on the Templates page.">
              <select value={f.templateId} onChange={(e) => set({ templateId: e.target.value, variableMap: [] })}><option value="">Choose a template...</option>{(tpls.data?.items || []).map((t) => <option key={t.id} value={t.id}>{t.name} ({t.language})</option>)}</select>
            </Field>
            {tpl && <TemplatePreview t={tpl} />}
          </>
        )}
        {step === 1 && (
          <>
            <Field label="Who should receive it?">
              <select value={f.audience.type} onChange={(e) => set({ audience: { type: e.target.value } })}>
                <option value="all">All my contacts</option><option value="tags">Contacts with certain tags</option><option value="contacts">Specific contacts</option><option value="sheet">Upload a sheet (CSV / Excel)</option>
              </select>
            </Field>
            {f.audience.type === "tags" && <Field label="Tags" hint="People with ANY of these tags"><TagInput value={f.audience.tags || []} onChange={(t) => set({ audience: { type: "tags", tags: t } })} />{(tags.data || []).length > 0 && <div className="chips" style={{ marginTop: 6 }}>{tags.data.slice(0, 15).map((t) => <button key={t.tag} type="button" className="chip" style={{ cursor: "pointer", border: 0 }} onClick={() => set({ audience: { type: "tags", tags: [...new Set([...(f.audience.tags || []), t.tag])] } })}>{t.tag} ({t.count})</button>)}</div>}</Field>}
            {f.audience.type === "contacts" && <div className="row"><button className="btn" onClick={() => setPickContacts(true)}>Choose contacts</button><span className="muted">{(f.audience.contactIds || []).length} selected</span></div>}
            {f.audience.type === "sheet" && <div className="row"><button className="btn" onClick={() => setSheet(true)}>{f.audience.importJobId ? "Upload a different sheet" : "Upload sheet"}</button>{f.audience.importJobId && <Badge v="green">Sheet ready</Badge>}</div>}
            <Alert kind="info">Contacts who opted out (replied STOP) are always excluded. Numbers are de-duplicated.</Alert>
            {est && <Alert kind={est.withinPlan === false ? "err" : "ok"}><b>{fmtNum(est.eligible)}</b> people will receive this.{est.excludedOptedOut ? ` ${fmtNum(est.excludedOptedOut)} opted-out excluded.` : ""}{est.bulkMessagesRemaining != null && <> Your plan has <b>{fmtNum(est.bulkMessagesRemaining)}</b> bulk messages left.</>}{est.withinPlan === false && " This is more than your plan allows, pick a smaller audience or upgrade."}</Alert>}
          </>
        )}
        {step === 2 && (
          <>
            {tpl && <div className="grid g2" style={{ alignItems: "start" }}><div><h3 className="mb">Fill the variables</h3><VariableMap template={tpl} value={f.variableMap} onChange={(v) => set({ variableMap: v })} /></div><TemplatePreview t={tpl} /></div>}
            {mediaHeader && <Field label={`${tpl.header.format.toLowerCase()} link *`} hint="A public https:// link to the file that should be sent with this campaign. Upload a file below to get one."><input value={f.headerMediaUrl} placeholder="https://..." onChange={(e) => set({ headerMediaUrl: e.target.value })} />
              <input type="file" accept={tpl.header.format === "IMAGE" ? "image/jpeg,image/png" : tpl.header.format === "VIDEO" ? "video/mp4" : "application/pdf"} onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { const r = await A.upload("/templates/media", file); set({ headerMediaUrl: r.mediaUrl }); toast.ok("File uploaded."); } catch (x) { toast.err(x); } }} /></Field>}
            <div className="card" style={{ background: "#f8fafc" }}>
              <b>Send a test first</b><div className="muted small mb">Sends this template to one number. It doesn't count as a bulk message.</div>
              <div className="row"><input style={{ maxWidth: 220 }} placeholder="Your number with country code" value={test.phone} onChange={(e) => setTest({ ...test, phone: e.target.value })} /><input style={{ maxWidth: 160 }} placeholder="Sample name" value={test.sampleName} onChange={(e) => setTest({ ...test, sampleName: e.target.value })} /><button className="btn" disabled={testing || !test.phone || (mediaHeader && !f.headerMediaUrl)} onClick={sendTest}>{testing ? "Sending..." : "Send test"}</button></div>
              <div className="muted small mt">Test variables use the contact name you type and the fixed text from your mapping.</div>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <Field label="Automatic follow-up (optional)" hint="Send a reminder to people who don't reply. Create rules on the Follow-ups page. Works only while Automation is ON.">
              <select value={f.followUpRuleId} onChange={(e) => set({ followUpRuleId: e.target.value })}><option value="">No follow-up</option>{(rules.data?.items || []).filter((r) => r.enabled).map((r) => <option key={r.id} value={r.id}>{r.name} ({r.steps.length} step{r.steps.length > 1 ? "s" : ""})</option>)}</select>
            </Field>
          </>
        )}
        {step === 4 && (
          <>
            <dl className="kv"><dt>Name</dt><dd>{f.name}</dd><dt>From</dt><dd>{prettyPhone(connected.find((n) => n.id === f.numberId)?.displayPhone)}</dd><dt>Template</dt><dd>{tpl?.name} ({tpl?.language})</dd><dt>Audience</dt><dd>{f.audience.type === "all" ? "All contacts" : f.audience.type === "tags" ? `Tags: ${(f.audience.tags || []).join(", ")}` : f.audience.type === "sheet" ? "Uploaded sheet" : `${(f.audience.contactIds || []).length} chosen contacts`}{est && <> · <b>{fmtNum(est.eligible)}</b> people</>}</dd><dt>Follow-up</dt><dd>{(rules.data?.items || []).find((r) => r.id === f.followUpRuleId)?.name || "None"}</dd></dl>
            {tpl && <TemplatePreview t={tpl} />}
            <div className="row">
              <label className="check"><input type="radio" checked={f.when === "now"} onChange={() => set({ when: "now" })} />Send now</label>
              <label className="check"><input type="radio" checked={f.when === "later"} onChange={() => set({ when: "later" })} />Schedule</label>
            </div>
            {f.when === "later" && <div className="grid g2"><Field label="Date and time"><input type="datetime-local" value={f.at} onChange={(e) => set({ at: e.target.value })} /></Field><Field label="Timezone"><select value={f.tz} onChange={(e) => set({ tz: e.target.value })}>{TIMEZONES.map((t) => <option key={t}>{t}</option>)}</select></Field></div>}
            {me.organization.sendWindow?.enabled && <Alert kind="info">Your send window is {me.organization.sendWindow.start}-{me.organization.sendWindow.end}. Messages outside it wait until the window opens.</Alert>}
            <label className="check"><input type="checkbox" checked={f.confirmOptIn} onChange={(e) => set({ confirmOptIn: e.target.checked })} /><span><b>I confirm</b> that these contacts agreed to receive WhatsApp messages from my business.</span></label>
          </>
        )}
        <div className="row between" style={{ marginTop: 8 }}>
          <div className="row"><button className="btn" onClick={() => nav("/campaigns")} disabled={busy}>Cancel</button>{step > 0 && <button className="btn" onClick={() => setStep(step - 1)} disabled={busy}>Back</button>}</div>
          <div className="row">
            {step >= 2 && <button className="btn" disabled={busy || !can[0] || !can[1]} onClick={() => save(false)}>Save draft</button>}
            {step < 4 ? <button className="btn primary" disabled={!can[step]} onClick={() => setStep(step + 1)}>Next</button> : <button className="btn primary" disabled={busy || !can[4] || est?.withinPlan === false} onClick={() => save(true)}>{busy ? "Please wait..." : f.when === "later" ? "Schedule campaign" : "Start campaign"}</button>}
          </div>
        </div>
      </div>
      {pickContacts && <ContactPicker selected={f.audience.contactIds || []} onClose={() => setPickContacts(false)} onSave={(ids) => { set({ audience: { type: "contacts", contactIds: ids } }); setPickContacts(false); }} />}
      {sheet && <ImportWizard purpose="audience" onClose={() => setSheet(false)} onDone={(job) => set({ audience: { type: "sheet", importJobId: job.id } })} />}
    </>
  );
}
