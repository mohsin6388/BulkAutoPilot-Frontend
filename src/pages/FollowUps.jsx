import { useState } from "react";
import { A } from "../api.js";
import { useAuth } from "../auth.jsx";
import VariableMap, { normalizeMap } from "../VariableMap.jsx";
import { Alert, Badge, Confirm, Empty, ErrorBox, Field, Loading, Modal, PageHead, Switch, useLoad, useSubmit, useToast } from "../ui.jsx";
import { fmtNum } from "../util.js";

const unit = (m) => (m % 1440 === 0 ? [m / 1440, "days"] : m % 60 === 0 ? [m / 60, "hours"] : [m, "minutes"]);
const toMin = (n, u) => Math.round(Number(n) * (u === "days" ? 1440 : u === "hours" ? 60 : 1));
export const humanDelay = (m) => { const [n, u] = unit(m); return `${n} ${n === 1 ? u.slice(0, -1) : u}`; };

function RuleForm({ rule, templates, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(() => rule ? { name: rule.name, enabled: rule.enabled, maxFollowUps: rule.maxFollowUps, stopOnReply: rule.stopOnReply, respectSendWindow: rule.respectSendWindow, steps: rule.steps.map((s) => { const [n, u] = unit(s.delayMinutes); return { n, u, templateId: s.templateId, variableMap: s.variableMap || [] }; }) }
    : { name: "", enabled: true, maxFollowUps: 1, stopOnReply: true, respectSendWindow: true, steps: [{ n: 1, u: "days", templateId: "", variableMap: [] }] });
  const tpl = (id) => templates.find((t) => t.id === id);
  const setStep = (i, p) => setF((s) => ({ ...s, steps: s.steps.map((x, j) => (j === i ? { ...x, ...p } : x)) }));
  const { run, busy, errors } = useSubmit(async () => {
    const body = { name: f.name.trim(), enabled: f.enabled, maxFollowUps: Math.min(f.maxFollowUps, f.steps.length), stopOnReply: f.stopOnReply, respectSendWindow: f.respectSendWindow, steps: f.steps.map((s) => ({ delayMinutes: toMin(s.n, s.u), templateId: s.templateId, variableMap: normalizeMap(tpl(s.templateId), s.variableMap) })) };
    if (rule) await A.patch(`/followups/${rule.id}`, body); else await A.post("/followups", body);
    toast.ok("Follow-up rule saved."); onSaved();
  });
  const ok = f.name.trim() && f.steps.every((s) => s.templateId && Number(s.n) > 0 && toMin(s.n, s.u) >= 5);
  return (
    <Modal wide title={rule ? "Edit follow-up rule" : "New follow-up rule"} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy || !ok} onClick={run}>{busy ? "Saving..." : "Save"}</button></>}>
      <div className="col">
        <Alert kind="info">A follow-up is sent only to people who got your campaign message but did not reply. Attach a rule when creating a campaign. Automatic follow-ups only run while Automation is ON.</Alert>
        <Field label="Rule name" error={errors.name}><input value={f.name} maxLength={120} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Reminder after 1 day" /></Field>
        {f.steps.map((s, i) => (
          <div key={i} className="card" style={{ background: "#f8fafc" }}>
            <div className="row between mb"><b>Step {i + 1}</b>{f.steps.length > 1 && <button className="btn sm" onClick={() => setF({ ...f, steps: f.steps.filter((_, j) => j !== i) })}>Remove</button>}</div>
            <div className="grid g2">
              <Field label={i === 0 ? "Send after the campaign message" : "Send after the previous follow-up"} hint="Minimum 5 minutes"><div className="row" style={{ flexWrap: "nowrap" }}><input type="number" min={1} value={s.n} onChange={(e) => setStep(i, { n: e.target.value })} /><select style={{ width: 110 }} value={s.u} onChange={(e) => setStep(i, { u: e.target.value })}><option value="minutes">minutes</option><option value="hours">hours</option><option value="days">days</option></select></div></Field>
              <Field label="Template"><select value={s.templateId} onChange={(e) => setStep(i, { templateId: e.target.value, variableMap: [] })}><option value="">Choose approved template...</option>{templates.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.language})</option>)}</select></Field>
            </div>
            {s.templateId && <div className="mt"><VariableMap template={tpl(s.templateId)} value={s.variableMap} onChange={(v) => setStep(i, { variableMap: v })} /></div>}
          </div>
        ))}
        {f.steps.length < 5 && <div><button className="btn" onClick={() => setF({ ...f, steps: [...f.steps, { n: 2, u: "days", templateId: "", variableMap: [] }] })}>+ Add another step</button></div>}
        <div className="grid g2">
          <Field label="Maximum follow-ups per person" hint="Never more than the number of steps"><input type="number" min={1} max={f.steps.length} value={Math.min(f.maxFollowUps, f.steps.length)} onChange={(e) => setF({ ...f, maxFollowUps: Number(e.target.value) })} /></Field>
        </div>
        <label className="check"><input type="checkbox" checked={f.stopOnReply} onChange={(e) => setF({ ...f, stopOnReply: e.target.checked })} /><span>Stop if the person replies</span></label>
        <label className="check"><input type="checkbox" checked={f.respectSendWindow} onChange={(e) => setF({ ...f, respectSendWindow: e.target.checked })} /><span>Only send inside my send window (Settings)</span></label>
      </div>
    </Modal>
  );
}

export default function FollowUps() {
  const toast = useToast();
  const { me } = useAuth();
  const rules = useLoad(() => A.get("/followups"), []);
  const sum = useLoad(() => A.get("/followups/summary"), []);
  const tpls = useLoad(() => A.get("/templates", { status: "APPROVED", limit: 100 }), []);
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const templates = tpls.data?.items || [];
  const toggle = async (r, enabled) => { try { await A.patch(`/followups/${r.id}`, { enabled }); rules.reload(true); } catch (e) { toast.err(e); } };
  return (
    <>
      <PageHead title="Follow-ups" sub="Automatic reminders for people who didn't reply to a campaign"><button className="btn primary" onClick={() => setForm({})}>+ New rule</button></PageHead>
      {!me.organization.automationEnabled && <div className="mb"><Alert kind="warn">Automation is OFF. Scheduled follow-ups are on hold until you turn it ON (top bar).</Alert></div>}
      {sum.data && <div className="grid g4 mb">{[["scheduled", "Waiting to send"], ["processing", "Sending"], ["done", "Sent"], ["stopped", "Stopped"]].map(([k, l]) => <div key={k} className="card stat"><span className="l">{l}</span><span className="v">{fmtNum(sum.data[k] || 0)}</span></div>)}</div>}
      <ErrorBox error={rules.error} retry={rules.reload} />
      {rules.loading && !rules.data ? <Loading /> : rules.data?.items.length === 0 ? <div className="card"><Empty title="No follow-up rules">Create a rule, then pick it in a campaign.</Empty></div> : (
        <div className="col">
          {rules.data?.items.map((r) => (
            <div className="card" key={r.id}>
              <div className="row between">
                <div><div className="row"><h3>{r.name}</h3>{!r.enabled && <Badge>Off</Badge>}</div><div className="muted small">{r.steps.map((s, i) => `Step ${i + 1}: after ${humanDelay(s.delayMinutes)} → ${templates.find((t) => t.id === s.templateId)?.name || "template"}`).join("  ·  ")}</div><div className="muted small">Max {r.maxFollowUps} per person{r.stopOnReply ? " · stops on reply" : ""}{r.respectSendWindow ? " · respects send window" : ""}</div></div>
                <div className="row"><Switch on={r.enabled} onChange={(v) => toggle(r, v)} label="Enabled" /><button className="btn sm" onClick={() => setForm(r)}>Edit</button><button className="btn sm danger" onClick={() => setDel(r)}>Delete</button></div>
              </div>
            </div>
          ))}
        </div>
      )}
      {form && <RuleForm rule={form.id ? form : null} templates={templates} onClose={() => setForm(null)} onSaved={() => { setForm(null); rules.reload(true); sum.reload(true); }} />}
      {del && <Confirm danger title="Delete follow-up rule?" confirmText="Delete" message={`"${del.name}" will be removed. Pending follow-ups from this rule will stop.`} onClose={() => setDel(null)} onConfirm={async () => { await A.del(`/followups/${del.id}`); toast.ok("Rule deleted."); rules.reload(true); sum.reload(true); }} />}
    </>
  );
}
