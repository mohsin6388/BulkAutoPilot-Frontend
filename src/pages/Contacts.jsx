import { useEffect, useMemo, useState } from "react";
import { A } from "../api.js";
import ImportWizard from "../ImportWizard.jsx";
import { Alert, Badge, Confirm, Empty, ErrorBox, Field, Loading, Modal, PageHead, Pager, TagInput, Tabs, useLoad, useSubmit, useToast } from "../ui.jsx";
import { cap, debounce, fmtDate, fmtNum, prettyPhone } from "../util.js";

function ContactForm({ contact, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ phone: contact?.phone ? `+${contact.phone}` : "", name: contact?.name || "", tags: contact?.tags || [], optedOut: !!contact?.optedOut, custom: Object.entries(contact?.customFields || {}).map(([k, v]) => ({ k, v })) });
  const { run, busy, errors } = useSubmit(async () => {
    const customFields = {};
    f.custom.filter((x) => x.k.trim()).forEach((x) => { customFields[x.k.trim().toLowerCase().replace(/[^a-z0-9_]+/g, "_")] = x.v; });
    if (contact) await A.patch(`/contacts/${contact.id}`, { name: f.name, phone: f.phone, tags: f.tags, customFields, optedOut: f.optedOut });
    else await A.post("/contacts", { phone: f.phone, name: f.name || undefined, tags: f.tags, customFields });
    toast.ok(contact ? "Contact updated." : "Contact added.");
    onSaved();
  });
  return (
    <Modal title={contact ? "Edit contact" : "Add contact"} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy || !f.phone} onClick={run}>{busy ? "Saving..." : "Save"}</button></>}>
      <div className="col">
        <Field label="Phone number *" hint="With country code, e.g. +91 98765 43210" error={errors.phone}><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoFocus /></Field>
        <Field label="Name" error={errors.name}><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Tags" error={errors.tags}><TagInput value={f.tags} onChange={(tags) => setF({ ...f, tags })} /></Field>
        <div>
          <div className="small" style={{ fontWeight: 500, marginBottom: 6 }}>Custom fields <span className="muted">(usable as template variables)</span></div>
          {f.custom.map((x, i) => (
            <div key={i} className="row" style={{ marginBottom: 6, flexWrap: "nowrap" }}>
              <input placeholder="field_name" value={x.k} onChange={(e) => setF({ ...f, custom: f.custom.map((y, j) => (j === i ? { ...y, k: e.target.value } : y)) })} />
              <input placeholder="value" value={x.v} onChange={(e) => setF({ ...f, custom: f.custom.map((y, j) => (j === i ? { ...y, v: e.target.value } : y)) })} />
              <button className="btn sm" onClick={() => setF({ ...f, custom: f.custom.filter((_, j) => j !== i) })}>✕</button>
            </div>
          ))}
          {f.custom.length < 20 && <button className="btn sm" onClick={() => setF({ ...f, custom: [...f.custom, { k: "", v: "" }] })}>+ Add field</button>}
          {errors.customFields && <div className="small" style={{ color: "var(--rd)" }}>{errors.customFields}</div>}
        </div>
        {contact && <label className="check"><input type="checkbox" checked={f.optedOut} onChange={(e) => setF({ ...f, optedOut: e.target.checked })} /><span>Opted out (never receives campaigns or AI messages)</span></label>}
      </div>
    </Modal>
  );
}

function BulkTag({ ids, onClose, onDone }) {
  const toast = useToast();
  const [add, setAdd] = useState([]);
  const [remove, setRemove] = useState([]);
  const { run, busy } = useSubmit(async () => { await A.post("/contacts/bulk-tags", { ids, add, remove }); toast.ok("Tags updated."); onDone(); });
  return (
    <Modal title={`Edit tags for ${ids.length} contacts`} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy || (!add.length && !remove.length)} onClick={run}>Apply</button></>}>
      <div className="col"><Field label="Add tags"><TagInput value={add} onChange={setAdd} /></Field><Field label="Remove tags"><TagInput value={remove} onChange={setRemove} /></Field></div>
    </Modal>
  );
}

function Imports() {
  const { data, error, loading, reload } = useLoad(() => A.get("/contacts/imports", { limit: 20 }), []);
  useEffect(() => { const t = setInterval(() => reload(true), 5000); return () => clearInterval(t); }, [reload]);
  if (loading && !data) return <Loading />;
  return (
    <div className="card flush">
      <ErrorBox error={error} />
      {data?.items.length === 0 ? <Empty title="No imports yet">Use "Import file" to upload a CSV or Excel sheet.</Empty> : (
        <div className="tw"><table className="t"><thead><tr><th>File</th><th>Status</th><th>Added</th><th>Updated</th><th>Skipped</th><th>When</th></tr></thead><tbody>
          {data?.items.map((j) => <tr key={j.id}><td>{j.fileName}</td><td><Badge v={j.status === "completed" ? "completed" : j.status === "failed" ? "failed" : "running"}>{cap(j.status)}</Badge></td><td>{fmtNum(j.result?.inserted)}</td><td>{fmtNum(j.result?.updated)}</td><td>{fmtNum(j.result?.skipped)}</td><td className="small muted">{fmtDate(j.createdAt)}</td></tr>)}
        </tbody></table></div>
      )}
    </div>
  );
}

export default function Contacts() {
  const toast = useToast();
  const [tab, setTab] = useState("list");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [flt, setFlt] = useState(""); // "", opted, lead
  const [sel, setSel] = useState(new Set());
  const [form, setForm] = useState(null); // null | {} | contact
  const [imp, setImp] = useState(false);
  const [del, setDel] = useState(null);
  const [bt, setBt] = useState(false);
  const setQd = useMemo(() => debounce((v) => { setQ(v); setPage(1); }, 350), []);
  const tags = useLoad(() => A.get("/contacts/tags"), []);
  const { data, error, loading, reload } = useLoad(() => A.get("/contacts", { page, limit: 25, search: q || undefined, tag: tag || undefined, optedOut: flt === "opted" ? true : undefined, isLead: flt === "lead" ? true : undefined }), [page, q, tag, flt]);
  useEffect(() => { setSel(new Set()); }, [page, q, tag, flt]);

  const items = data?.items || [];
  const allOn = items.length > 0 && items.every((c) => sel.has(c.id));
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const refresh = () => { reload(true); tags.reload(true); };

  return (
    <>
      <PageHead title="Contacts" sub={data ? `${fmtNum(data.total)} contacts` : ""}>
        <button className="btn" onClick={() => setImp(true)}>Import file</button>
        <button className="btn primary" onClick={() => setForm({})}>+ Add contact</button>
      </PageHead>
      <Tabs tabs={[["list", "All contacts"], ["imports", "Import history"]]} value={tab} onChange={setTab} />
      {tab === "imports" ? <Imports /> : (
        <>
          <div className="row mb">
            <input style={{ maxWidth: 280 }} placeholder="Search name or number" value={search} onChange={(e) => { setSearch(e.target.value); setQd(e.target.value); }} />
            <select style={{ width: "auto" }} value={tag} onChange={(e) => { setTag(e.target.value); setPage(1); }}><option value="">All tags</option>{(tags.data || []).map((t) => <option key={t.tag} value={t.tag}>{t.tag} ({t.count})</option>)}</select>
            <select style={{ width: "auto" }} value={flt} onChange={(e) => { setFlt(e.target.value); setPage(1); }}><option value="">Everyone</option><option value="lead">Leads</option><option value="opted">Opted out</option></select>
            {sel.size > 0 && <><span className="muted">{sel.size} selected</span><button className="btn sm" onClick={() => setBt(true)}>Edit tags</button><button className="btn sm danger" onClick={() => setDel([...sel])}>Delete</button></>}
          </div>
          <ErrorBox error={error} retry={reload} />
          <div className="card flush">
            {loading && !data ? <Loading /> : items.length === 0 ? (
              <Empty title="No contacts found">{q || tag || flt ? "Try changing your search or filters." : <>Add contacts one by one or import a CSV/Excel file. <br />Only add people who agreed to hear from you on WhatsApp.</>}</Empty>
            ) : (
              <div className="tw"><table className="t"><thead><tr><th style={{ width: 36 }}><input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(items.map((c) => c.id)))} /></th><th>Name</th><th>Phone</th><th>Tags</th><th>Status</th><th>Added</th><th /></tr></thead><tbody>
                {items.map((c) => (
                  <tr key={c.id}>
                    <td><input type="checkbox" checked={sel.has(c.id)} onChange={() => toggle(c.id)} /></td>
                    <td>{c.name || <span className="muted">-</span>}</td>
                    <td className="nowrap">{prettyPhone(c.phone)}</td>
                    <td><div className="chips">{c.tags.slice(0, 4).map((t) => <span className="chip" key={t}>{t}</span>)}{c.tags.length > 4 && <span className="muted small">+{c.tags.length - 4}</span>}</div></td>
                    <td>{c.optedOut ? <Badge v="red">Opted out</Badge> : c.isLead ? <Badge v="green">Lead</Badge> : <Badge>{cap(c.source || "contact")}</Badge>}</td>
                    <td className="small muted nowrap">{fmtDate(c.createdAt)}</td>
                    <td className="right nowrap"><button className="btn sm" onClick={() => setForm(c)}>Edit</button> <button className="btn sm danger" onClick={() => setDel([c.id])}>Delete</button></td>
                  </tr>
                ))}
              </tbody></table></div>
            )}
            {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
          </div>
        </>
      )}
      {form && <ContactForm contact={form.id ? form : null} onClose={() => setForm(null)} onSaved={() => { setForm(null); refresh(); }} />}
      {imp && <ImportWizard purpose="contacts" onClose={() => { setImp(false); refresh(); }} onDone={refresh} />}
      {bt && <BulkTag ids={[...sel]} onClose={() => setBt(false)} onDone={() => { setBt(false); setSel(new Set()); refresh(); }} />}
      {del && <Confirm danger title="Delete contacts?" confirmText="Delete" message={<>This permanently removes {del.length} contact{del.length > 1 ? "s" : ""} together with their chats and lead records. This cannot be undone.<br />Contacts used by a running campaign cannot be deleted.</>} onClose={() => setDel(null)} onConfirm={async () => { const r = await A.post("/contacts/bulk-delete", { ids: del }); toast.ok(`${r?.deleted ?? del.length} deleted.`); setSel(new Set()); refresh(); }} />}
    </>
  );
}
