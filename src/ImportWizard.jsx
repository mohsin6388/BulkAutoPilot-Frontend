import { useEffect, useRef, useState } from "react";
import { A } from "./api.js";
import { Alert, Field, Modal, Progress, Spinner, TagInput, useToast } from "./ui.jsx";
import { fmtNum } from "./util.js";

/**
 * Upload CSV/XLSX -> choose columns -> check -> import.
 * purpose "contacts": adds to the contact list. purpose "audience": a one-off sheet used as a campaign audience.
 */
export default function ImportWizard({ purpose = "contacts", onClose, onDone }) {
  const toast = useToast();
  const fileRef = useRef(null);
  const [step, setStep] = useState("upload"); // upload | map | running | done
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [prev, setPrev] = useState(null);
  const [map, setMap] = useState({ phone: "", name: "", tags: "", custom: {} });
  const [report, setReport] = useState(null);
  const [tags, setTags] = useState([]);
  const [update, setUpdate] = useState(false);
  const [job, setJob] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const upload = async (file) => {
    if (!file) return;
    setErr(""); setBusy(true);
    try {
      const d = await A.upload(purpose === "audience" ? "/contacts/import/audience-preview" : "/contacts/import/preview", file);
      setPrev(d);
      const sm = d.suggestedMapping || {};
      setMap({ phone: sm.phone || "", name: sm.name || "", tags: sm.tags || "", custom: sm.custom || {} });
      setReport(d.report || null);
      setStep("map");
    } catch (e) { setErr(e.message); } finally { setBusy(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const body = () => ({ phone: map.phone, name: map.name || null, tags: map.tags || null, custom: map.custom });
  const check = async () => {
    setErr(""); setBusy(true);
    try { const d = await A.post(`/contacts/import/${prev.importId}/validate`, { mapping: body() }); setReport(d.report); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const poll = (id) => {
    A.get(`/contacts/imports/${id}`).then((j) => {
      setJob(j);
      if (j.status === "completed" || j.status === "failed") { setStep("done"); if (j.status === "completed") onDone?.(j); return; }
      timer.current = setTimeout(() => poll(id), 1500);
    }).catch(() => { timer.current = setTimeout(() => poll(id), 3000); });
  };
  const start = async () => {
    setErr(""); setBusy(true);
    try {
      const j = await A.post(`/contacts/import/${prev.importId}/confirm`, { mapping: body(), defaultTags: tags, updateExisting: update });
      setJob(j); setStep("running"); poll(prev.importId);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  const customCols = prev ? prev.headers.filter((h) => ![map.phone, map.name, map.tags].includes(h)) : [];
  const toggleCustom = (h) => {
    const next = { ...map.custom };
    const key = Object.keys(next).find((k) => next[k] === h);
    if (key) delete next[key];
    else { let k = h.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "field"; while (next[k]) k += "_"; next[k] = h; }
    setMap({ ...map, custom: next });
  };
  const pct = job?.totalRows ? Math.round(((job.processed || 0) / job.totalRows) * 100) : 0;

  return (
    <Modal wide title={purpose === "audience" ? "Upload an audience sheet" : "Import contacts"} onClose={onClose} locked={busy || step === "running"}
      footer={
        step === "upload" ? <button className="btn" onClick={onClose}>Cancel</button> :
        step === "map" ? <><button className="btn" onClick={check} disabled={busy || !map.phone}>Check file</button><button className="btn primary" onClick={start} disabled={busy || !map.phone || (report && report.valid === 0)}>{busy ? "Starting..." : `Import ${report ? fmtNum(report.valid) : ""} contacts`}</button></> :
        step === "done" ? <button className="btn primary" onClick={onClose}>Close</button> : null
      }>
      <div className="col">
        {err && <Alert kind="err">{err}</Alert>}
        {step === "upload" && (
          <>
            <p style={{ margin: 0 }}>Upload a <b>.csv</b> or <b>.xlsx</b> file with one row per person. You'll choose which column is the phone number next. {purpose === "audience" && "These people are used only for this campaign audience; they are also saved as contacts."}</p>
            <Alert kind="info">Only upload people who agreed to receive WhatsApp messages from your business. Phone numbers should include the country code, or be local numbers from your workspace's country.</Alert>
            <input ref={fileRef} type="file" accept=".csv,.xlsx" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
            {busy && <div className="row"><Spinner /> <span className="muted">Reading your file...</span></div>}
          </>
        )}
        {step === "map" && prev && (
          <>
            <div className="muted small">{prev.fileName} · {fmtNum(prev.totalRows)} rows</div>
            <div className="grid g3">
              <Field label="Phone number column *"><select value={map.phone} onChange={(e) => setMap({ ...map, phone: e.target.value })}><option value="">Choose...</option>{prev.headers.map((h) => <option key={h}>{h}</option>)}</select></Field>
              <Field label="Name column"><select value={map.name || ""} onChange={(e) => setMap({ ...map, name: e.target.value })}><option value="">(none)</option>{prev.headers.map((h) => <option key={h}>{h}</option>)}</select></Field>
              <Field label="Tags column" hint="Separate tags with , or ;"><select value={map.tags || ""} onChange={(e) => setMap({ ...map, tags: e.target.value })}><option value="">(none)</option>{prev.headers.map((h) => <option key={h}>{h}</option>)}</select></Field>
            </div>
            {customCols.length > 0 && (
              <div><div className="small" style={{ fontWeight: 500, marginBottom: 6 }}>Keep other columns as custom fields (usable as template variables)</div>
                <div className="chips">{customCols.map((h) => { const on = Object.values(map.custom).includes(h); return <button type="button" key={h} className={`chip`} style={{ cursor: "pointer", border: on ? "1px solid var(--g)" : "1px solid transparent", background: on ? "var(--gl)" : undefined }} onClick={() => toggleCustom(h)}>{on ? "✔ " : ""}{h}</button>; })}</div></div>
            )}
            <Field label="Add tags to everyone in this file" hint="Handy for targeting this group in a campaign later"><TagInput value={tags} onChange={setTags} /></Field>
            {purpose === "contacts" && <label className="check"><input type="checkbox" checked={update} onChange={(e) => setUpdate(e.target.checked)} /><span>Update names, tags and fields of contacts that already exist</span></label>}
            {report && (
              <Alert kind={report.invalid ? "warn" : "ok"}>
                <b>{fmtNum(report.valid)}</b> valid numbers{report.existing ? <> · <b>{fmtNum(report.existing)}</b> already in your contacts</> : null}{report.duplicateInFile ? <> · <b>{fmtNum(report.duplicateInFile)}</b> duplicates in the file</> : null}{report.invalid ? <> · <b>{fmtNum(report.invalid)}</b> invalid</> : null}{report.overLimit ? <> · <b>{fmtNum(report.overLimit)}</b> over your plan's contact limit (will be skipped)</> : null}
                {report.invalidSamples?.length > 0 && <div className="small" style={{ marginTop: 6 }}>Examples: {report.invalidSamples.slice(0, 5).map((s) => `row ${s.row} "${s.value}"`).join(", ")}</div>}
              </Alert>
            )}
            <div className="tw card flush"><table className="t"><thead><tr>{prev.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{(prev.sample || []).slice(0, 5).map((r, i) => <tr key={i}>{prev.headers.map((h, j) => <td key={j} className="small">{String(r[j] ?? "")}</td>)}</tr>)}</tbody></table></div>
          </>
        )}
        {step === "running" && <div className="col"><b>Importing...</b><Progress value={job?.processed || 0} max={job?.totalRows || 1} /><div className="muted small">{pct}% · you can leave this window open, it takes a moment.</div></div>}
        {step === "done" && job && (job.status === "completed"
          ? <Alert kind="ok"><b>Import finished.</b> {fmtNum(job.result?.inserted)} added{job.result?.updated ? `, ${fmtNum(job.result.updated)} updated` : ""}, {fmtNum(job.result?.skipped)} skipped.</Alert>
          : <Alert kind="err">The import failed. {job.error || "Please try again."}</Alert>)}
      </div>
    </Modal>
  );
}
