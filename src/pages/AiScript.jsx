import { useEffect, useState } from "react";
import { A } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Alert, Confirm, ErrorBox, Field, Loading, PageHead, Switch, useLoad, useToast } from "../ui.jsx";

export default function AiScript() {
  const toast = useToast();
  const { me, isOwner, setMe } = useAuth();
  const { data, error, loading, reload } = useLoad(() => A.get("/ai/script"), []);
  const ex = useLoad(() => A.get("/ai/script/examples"), []);
  const [f, setF] = useState({ botName: "", gender: "neutral", instructions: "" });
  const [busy, setBusy] = useState("");
  const [reset, setReset] = useState(false);
  const [before, setBefore] = useState(null);
  useEffect(() => { if (data) setF({ botName: data.botName, gender: data.gender, instructions: data.instructions }); }, [data]);
  const max = data?.maxLength || 3000;
  const dirty = data && (f.botName !== data.botName || f.gender !== data.gender || f.instructions !== data.instructions);

  const save = async () => { setBusy("save"); try { await A.put("/ai/script", f); toast.ok("AI script saved. New replies use it right away."); setBefore(null); reload(true); } catch (e) { toast.err(e); } finally { setBusy(""); } };
  const improve = async () => {
    setBusy("improve");
    try { const r = await A.post("/ai/script/improve", { instructions: f.instructions, botName: f.botName }); setBefore(f.instructions); setF({ ...f, instructions: r.instructions }); toast.info("Improved version ready. Read it, then Save."); } catch (e) { toast.err(e); } finally { setBusy(""); }
  };
  const toggleAuto = async (on) => { try { const { data: d } = await A.putM("/settings/automation", { enabled: on }); setMe({ ...me, organization: { ...me.organization, automationEnabled: d.enabled } }); } catch (e) { toast.err(e); } };

  if (loading && !data) return <Loading />;
  return (
    <>
      <PageHead title="AI assistant" sub="Your own script: the AI answers customers only from what you write here" />
      <ErrorBox error={error} retry={reload} />
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="card col">
          <div className="row between"><div><b>Automatic replies</b><div className="muted small">Master switch for the AI and automatic follow-ups</div></div><Switch on={me.organization.automationEnabled} onChange={toggleAuto} disabled={!isOwner} label="Automation" /></div>
          <div className="grid g2">
            <Field label="Assistant name"><input value={f.botName} maxLength={60} onChange={(e) => setF({ ...f, botName: e.target.value })} /></Field>
            <Field label="Voice"><select value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })}><option value="neutral">Neutral</option><option value="female">Female</option><option value="male">Male</option></select></Field>
          </div>
          <Field label="Instructions: about your business, prices, timings, policies, tone" hint={`${f.instructions.length}/${max} characters. The AI never invents prices or offers that aren't written here.`}>
            <textarea rows={16} maxLength={max} value={f.instructions} onChange={(e) => setF({ ...f, instructions: e.target.value })} />
          </Field>
          <div className="row">
            <button className="btn primary" disabled={!dirty || busy || !f.instructions.trim()} onClick={save}>{busy === "save" ? "Saving..." : "Save script"}</button>
            <button className="btn" disabled={busy || f.instructions.trim().length < 10} onClick={improve}>{busy === "improve" ? "Improving..." : "✦ Improve my prompt"}</button>
            {before != null && <button className="btn ghost" onClick={() => { setF({ ...f, instructions: before }); setBefore(null); }}>Undo improvement</button>}
            <button className="btn ghost" onClick={() => setReset(true)}>Reset to default</button>
          </div>
        </div>
        <div className="col">
          <Alert kind="info"><b>How it works</b><br />When a customer messages you, the AI answers using only this script, in the customer's language. If the customer wants a human or the AI is unsure, it hands over to you and pauses itself for that chat. If you reply manually, it pauses automatically.</Alert>
          <div className="card col">
            <h3>Example scripts</h3><div className="muted small">Click to use as a starting point (replaces the text on the left, not saved until you press Save).</div>
            {ex.data?.items?.map((e, i) => <button key={i} className="btn" style={{ justifyContent: "flex-start", textAlign: "left", whiteSpace: "normal" }} onClick={() => { setBefore(f.instructions); setF({ ...f, instructions: e.instructions || e.text || "", botName: e.botName || f.botName }); }}><div><b>{e.title || e.name || `Example ${i + 1}`}</b><div className="muted small">{(e.instructions || e.text || "").slice(0, 110)}...</div></div></button>)}
          </div>
        </div>
      </div>
      {reset && <Confirm title="Reset to the default script?" confirmText="Reset" message="Your current script will be replaced by the default one." onClose={() => setReset(false)} onConfirm={async () => { await A.post("/ai/script/reset"); toast.ok("Reset to default."); setBefore(null); reload(true); }} />}
    </>
  );
}
