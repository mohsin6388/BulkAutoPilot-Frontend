// import { useEffect, useRef, useState } from "react";
// import { A } from "../api.js";
// import { useAuth } from "../auth.jsx";
// import { Alert, Badge, Confirm, ErrorBox, Field, Loading, Modal, PageHead, Spinner, useLoad, useToast } from "../ui.jsx";
// import { fmtDate, prettyPhone } from "../util.js";

// /* ---------- Meta Embedded Signup (Facebook JS SDK) ---------- */
// function loadFbSdk(appId, version) {
//   return new Promise((resolve, reject) => {
//     if (window.FB) { resolve(window.FB); return; }
//     window.fbAsyncInit = () => { window.FB.init({ appId, autoLogAppEvents: true, xfbml: false, version: version || "v23.0" }); resolve(window.FB); };
//     const s = document.createElement("script");
//     s.src = "https://connect.facebook.net/en_US/sdk.js"; s.async = true; s.defer = true; s.crossOrigin = "anonymous";
//     s.onerror = () => reject(new Error("Could not load Facebook's login script. Disable ad-blockers for this page and try again."));
//     document.body.appendChild(s);
//   });
// }

// function ConnectModal({ cfg, onClose, onDone }) {
//   const toast = useToast();
//   const [step, setStep] = useState("start"); // start | working | pick | pin | manual
//   const [err, setErr] = useState("");
//   const [prep, setPrep] = useState(null);
//   const [pick, setPick] = useState("");
//   const [pin, setPin] = useState("");
//   const [busy, setBusy] = useState(false);
//   const [man, setMan] = useState({ phoneNumberId: "", wabaId: "", accessToken: "" });
//   const sessionRef = useRef({}); // { phone_number_id, waba_id } from the popup's postMessage

//   useEffect(() => {
//     const h = (ev) => {
//       if (!/(^|\.)facebook\.com$/.test(new URL(ev.origin).hostname)) return;
//       try {
//         const d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
//         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "FINISH") sessionRef.current = { phoneNumberId: d.data?.phone_number_id, wabaId: d.data?.waba_id };
//         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "CANCEL") setErr("You closed the Meta window before finishing. You can start again anytime.");
//       } catch { /* not ours */ }
//     };
//     window.addEventListener("message", h);
//     return () => window.removeEventListener("message", h);
//   }, []);

//   const start = async () => {
//     setErr(""); setStep("working");
//     try {
//       const FB = await loadFbSdk(cfg.appId, cfg.apiVersion);
//       const resp = await new Promise((resolve) => {
//         FB.login((r) => resolve(r), { config_id: cfg.configId, response_type: "code", override_default_response_type: true, extras: { setup: {}, featureType: "", sessionInfoVersion: "3" } });
//       });
//       const code = resp?.authResponse?.code;
//       if (!code) { setErr("Connection was cancelled. Nothing was changed."); setStep("start"); return; }
//       await new Promise((r) => setTimeout(r, 600)); // let the FINISH postMessage arrive
//       const data = await A.post("/whatsapp/connect/prepare", { code, ...(sessionRef.current.wabaId ? { wabaId: sessionRef.current.wabaId } : {}), ...(sessionRef.current.phoneNumberId ? { phoneNumberId: sessionRef.current.phoneNumberId } : {}) });
//       setPrep(data);
//       const usable = data.numbers.filter((n) => !n.usedByOther);
//       const pre = usable.find((n) => n.phoneNumberId === sessionRef.current.phoneNumberId) || usable[0];
//       setPick(pre?.phoneNumberId || "");
//       if (!usable.length) { setErr("All numbers on this WhatsApp account are already connected to another workspace."); setStep("start"); return; }
//       if (usable.length === 1 || data.needsNumberSelection === false) { if (pre && !pre.needsPin) await complete(data, pre.phoneNumberId, ""); else setStep("pin"); }
//       else setStep("pick");
//     } catch (e) { setErr(e.message); setStep("start"); }
//   };

//   const complete = async (data = prep, phoneNumberId = pick, pinVal = pin) => {
//     setBusy(true); setErr("");
//     try {
//       await A.post("/whatsapp/connect/complete", { attemptId: data.attemptId, phoneNumberId, ...(pinVal ? { pin: pinVal } : {}) });
//       toast.ok("WhatsApp connected."); onDone();
//     } catch (e) {
//       // PIN problems keep the attempt alive: the user can retry without redoing the Meta popup
//       setErr(e.message); setStep("pin");
//     } finally { setBusy(false); }
//   };

//   const chosen = prep?.numbers?.find((n) => n.phoneNumberId === pick);
//   const manual = async () => {
//     setBusy(true); setErr("");
//     try { await A.post("/whatsapp/connect/manual", man); toast.ok("WhatsApp connected."); onDone(); } catch (e) { setErr(e.message); } finally { setBusy(false); }
//   };

//   return (
//     <Modal title="Connect WhatsApp" onClose={onClose} locked={step === "working" || busy}>
//       <div className="col">
//         {err && <Alert kind="err">{err}</Alert>}
//         {step === "start" && (
//           <>
//             <p style={{ margin: 0 }}>You'll log in with Facebook, pick or create your WhatsApp Business account and verify your number. The number stays <b>yours</b>: messages are sent from your own WhatsApp Business account, and the platform never uses a shared number.</p>
//             {cfg.embeddedSignupAvailable
//               ? <button className="btn primary" onClick={start}>Continue with Facebook</button>
//               : <Alert kind="warn">Quick connect is not configured on this server yet. Use manual connect below.</Alert>}
//             <button className="btn ghost sm" onClick={() => { setErr(""); setStep("manual"); }}>Advanced: connect manually with an access token</button>
//           </>
//         )}
//         {step === "working" && <div className="center"><Spinner /><div className="muted" style={{ marginTop: 10 }}>Waiting for Meta... keep the popup window open until it finishes.</div></div>}
//         {step === "pick" && prep && (
//           <>
//             <b>Which number do you want to use?</b>
//             {prep.numbers.map((n) => (
//               <label key={n.phoneNumberId} className="check card" style={{ padding: 12, opacity: n.usedByOther ? 0.5 : 1 }}>
//                 <input type="radio" name="num" disabled={n.usedByOther} checked={pick === n.phoneNumberId} onChange={() => setPick(n.phoneNumberId)} />
//                 <span><b>{n.displayPhone || n.phoneNumberId}</b> {n.verifiedName && <span className="muted">· {n.verifiedName}</span>}{n.isOnBizApp && <> <Badge v="blue">Coexistence</Badge></>}{n.usedByOther && <> <Badge v="red">Used by another workspace</Badge></>}{n.alreadyConnected && <> <Badge v="green">Already connected</Badge></>}</span>
//               </label>
//             ))}
//             <button className="btn primary" disabled={!pick || busy} onClick={() => (chosen?.needsPin ? setStep("pin") : complete())}>{busy ? "Connecting..." : "Continue"}</button>
//           </>
//         )}
//         {step === "pin" && (
//           <>
//             <b>Two-step verification PIN</b>
//             <div className="muted">Enter the 6-digit PIN for <b>{chosen?.displayPhone || "this number"}</b>. If this number never had a PIN, choose a new 6-digit one now; you will need it if you ever re-register the number.</div>
//             <Field label="6-digit PIN"><input inputMode="numeric" maxLength={6} value={pin} autoFocus onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••••" /></Field>
//             <button className="btn primary" disabled={pin.length !== 6 || busy} onClick={() => complete()}>{busy ? "Connecting..." : "Connect number"}</button>
//             <div className="small muted">A wrong PIN doesn't lose your progress, just enter it again.</div>
//           </>
//         )}
//         {step === "manual" && (
//           <>
//             <Alert kind="info">Get these from Meta Business → WhatsApp → API Setup. Use a permanent (system user) access token; it is stored encrypted and is never shown again.</Alert>
//             <Field label="Phone number ID"><input value={man.phoneNumberId} onChange={(e) => setMan({ ...man, phoneNumberId: e.target.value.trim() })} /></Field>
//             <Field label="WhatsApp Business Account ID"><input value={man.wabaId} onChange={(e) => setMan({ ...man, wabaId: e.target.value.trim() })} /></Field>
//             <Field label="Access token"><textarea style={{ minHeight: 70 }} value={man.accessToken} onChange={(e) => setMan({ ...man, accessToken: e.target.value })} autoComplete="off" spellCheck={false} /></Field>
//             <div className="row"><button className="btn primary" disabled={busy || !man.phoneNumberId || !man.wabaId || man.accessToken.length < 20} onClick={manual}>{busy ? "Connecting..." : "Connect"}</button><button className="btn" onClick={() => setStep("start")}>Back</button></div>
//           </>
//         )}
//       </div>
//     </Modal>
//   );
// }

// function Check({ ok, children }) { return <div className="row" style={{ gap: 8, alignItems: "flex-start" }}><span style={{ color: ok ? "var(--g2)" : "var(--rd)" }}>{ok ? "✔" : "✖"}</span><span>{children}</span></div>; }

// function HealthModal({ number, onClose, onChanged }) {
//   const toast = useToast();
//   const [tab, setTab] = useState("health");
//   const [res, setRes] = useState(null);
//   const [busy, setBusy] = useState(true);
//   const run = async (which) => {
//     setBusy(true); setTab(which);
//     try { setRes(await A.get(`/whatsapp/numbers/${number.id}/${which}`)); onChanged(); } catch (e) { toast.err(e); } finally { setBusy(false); }
//   };
//   useEffect(() => { run("health"); /* eslint-disable-next-line */ }, []);
//   const resub = async () => { setBusy(true); try { await A.post(`/whatsapp/numbers/${number.id}/resubscribe`); toast.ok("Webhook subscription refreshed."); await run("diagnostics"); } catch (e) { toast.err(e); setBusy(false); } };
//   return (
//     <Modal title={`Check ${prettyPhone(number.displayPhone) || "number"}`} onClose={onClose} wide footer={<button className="btn" onClick={onClose}>Close</button>}>
//       <div className="row mb"><button className={`btn sm ${tab === "health" ? "primary" : ""}`} onClick={() => run("health")}>Connection health</button><button className={`btn sm ${tab === "diagnostics" ? "primary" : ""}`} onClick={() => run("diagnostics")}>Webhook diagnostics</button></div>
//       {busy && <Loading />}
//       {!busy && res && tab === "health" && (
//         <div className="col">
//           <Alert kind={res.ok ? "ok" : "err"}>{res.ok ? "Everything looks healthy." : "There is a problem with this number. See the details below."}</Alert>
//           {(res.steps || []).map((s) => <Check key={s.key} ok={s.ok}>{s.message}</Check>)}
//         </div>
//       )}
//       {!busy && res && tab === "diagnostics" && (
//         <div className="col">
//           <Alert kind={res.ok ? "ok" : "warn"}>{res.summary}</Alert>
//           <dl className="kv small">
//             <dt>Expected URL</dt><dd className="mono" style={{ wordBreak: "break-all" }}>{res.expectedUrl || "-"}</dd>
//             <dt>Effective URL</dt><dd className="mono" style={{ wordBreak: "break-all" }}>{res.effectiveUrl || "-"}</dd>
//             <dt>App subscribed</dt><dd>{res.appSubscribed ? "Yes" : "No"}</dd>
//           </dl>
//           {(res.notes || []).map((n, i) => <div key={i} className="muted small">• {n}</div>)}
//           <div><button className="btn primary" onClick={resub}>Re-subscribe webhook</button></div>
//         </div>
//       )}
//     </Modal>
//   );
// }

// export default function WhatsApp() {
//   const { isOwner, loadMe } = useAuth();
//   const toast = useToast();
//   const cfg = useLoad(() => A.get("/whatsapp/config"), []);
//   const nums = useLoad(() => A.get("/whatsapp/numbers"), []);
//   const [connect, setConnect] = useState(false);
//   const [check, setCheck] = useState(null);
//   const [del, setDel] = useState(null);
//   const refresh = () => { nums.reload(true); loadMe().catch(() => {}); };

//   const makeDefault = async (n) => { try { await A.post(`/whatsapp/numbers/${n.id}/default`); toast.ok("Default number updated."); refresh(); } catch (e) { toast.err(e); } };
//   const sync = async (n) => { try { await A.post(`/whatsapp/numbers/${n.id}/coexistence-sync`); toast.ok("Sync requested. Contacts and chat history will arrive shortly."); } catch (e) { toast.err(e); } };

//   return (
//     <>
//       <PageHead title="WhatsApp numbers" sub="Each workspace uses its own WhatsApp Business number."><button className="btn primary" disabled={!isOwner || !cfg.data} onClick={() => setConnect(true)}>+ Connect number</button></PageHead>
//       {!isOwner && <div className="mb"><Alert kind="info">Only the workspace owner can connect or disconnect numbers.</Alert></div>}
//       <ErrorBox error={nums.error} retry={nums.reload} />
//       {nums.loading && <Loading />}
//       {nums.data && nums.data.items.length === 0 && (
//         <div className="card"><div className="empty"><h3>No number connected</h3><p>Connect your WhatsApp Business number to send campaigns, receive replies and use the AI assistant.</p>{isOwner && <button className="btn primary" onClick={() => setConnect(true)}>Connect WhatsApp</button>}</div></div>
//       )}
//       <div className="col">
//         {nums.data?.items.map((n) => (
//           <div className="card" key={n.id}>
//             <div className="row between">
//               <div>
//                 <div className="row"><h3>{prettyPhone(n.displayPhone) || n.phoneNumberId}</h3><Badge v={n.status} />{n.isDefault && <Badge v="blue">Default</Badge>}{n.isCoexistence && <Badge v="blue">Coexistence</Badge>}{n.quality && <Badge v={n.quality}>Quality: {n.quality}</Badge>}{n.sendPaused && <Badge v="red">Sending paused</Badge>}</div>
//                 <div className="muted small">{n.verifiedName} · {n.connectionMethod} · connected {fmtDate(n.connectedAt)}{n.dailyLimit ? ` · limit ${n.dailyLimit}/day` : ""}</div>
//               </div>
//               <div className="row">
//                 <button className="btn sm" onClick={() => setCheck(n)}>Check connection</button>
//                 {isOwner && !n.isDefault && <button className="btn sm" onClick={() => makeDefault(n)}>Make default</button>}
//                 {isOwner && n.isCoexistence && <button className="btn sm" onClick={() => sync(n)}>Sync chats</button>}
//                 {isOwner && <button className="btn sm danger" onClick={() => setDel(n)}>Disconnect</button>}
//               </div>
//             </div>
//             {n.lastError && <div className="mt"><Alert kind="err"><b>Needs attention:</b> {n.lastError.message}{n.lastError.reconnectRequired && " Please reconnect this number."}</Alert></div>}
//             {n.sendPaused && n.sendPausedReason && <div className="mt"><Alert kind="warn">{n.sendPausedReason}</Alert></div>}
//             {n.paymentIssue && <div className="mt"><Alert kind="warn">Meta reports a payment-method problem on your WhatsApp Business account. Fix it in Meta Business Manager so messages can be sent.</Alert></div>}
//             {!n.webhookSubscribed && n.status === "connected" && <div className="mt"><Alert kind="warn">Incoming messages may not arrive because the webhook is not subscribed. Open "Check connection" and press Re-subscribe.</Alert></div>}
//           </div>
//         ))}
//       </div>
//       {connect && cfg.data && <ConnectModal cfg={cfg.data} onClose={() => setConnect(false)} onDone={() => { setConnect(false); refresh(); }} />}
//       {check && <HealthModal number={check} onClose={() => setCheck(null)} onChanged={() => nums.reload(true)} />}
//       {del && <Confirm danger title="Disconnect this number?" confirmText="Disconnect" message={<>Campaigns and the AI will stop for <b>{prettyPhone(del.displayPhone)}</b>. Your contacts and chat history are kept. You can reconnect later.</>} onClose={() => setDel(null)} onConfirm={async () => { await A.del(`/whatsapp/numbers/${del.id}`); toast.ok("Disconnected."); refresh(); }} />}
//     </>
//   );
// }

import { useEffect, useRef, useState } from "react";
import { A } from "../api.js";
import { useAuth } from "../auth.jsx";
import {
  Alert,
  Badge,
  Confirm,
  ErrorBox,
  Field,
  Loading,
  Modal,
  PageHead,
  Spinner,
  useLoad,
  useToast,
} from "../ui.jsx";
import { fmtDate, prettyPhone } from "../util.js";

/* ---------- Meta Embedded Signup (Facebook JS SDK) ---------- */
function loadFbSdk(appId, version) {
  return new Promise((resolve, reject) => {
    if (window.FB) {
      resolve(window.FB);
      return;
    }
    window.fbAsyncInit = () => {
      window.FB.init({
        appId,
        autoLogAppEvents: true,
        xfbml: false,
        version: version || "v23.0",
      });
      resolve(window.FB);
    };
    const s = document.createElement("script");
    s.src = "https://connect.facebook.net/en_US/sdk.js";
    s.async = true;
    s.defer = true;
    s.crossOrigin = "anonymous";
    s.onerror = () =>
      reject(
        new Error(
          "Could not load Facebook's login script. Disable ad-blockers for this page and try again.",
        ),
      );
    document.body.appendChild(s);
  });
}

function ConnectModal({ cfg, onClose, onDone }) {
  const toast = useToast();
  const [step, setStep] = useState("start"); // start | working | pick | pin | manual
  const [err, setErr] = useState("");
  const [prep, setPrep] = useState(null);
  const [pick, setPick] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [man, setMan] = useState({
    phoneNumberId: "",
    wabaId: "",
    accessToken: "",
  });
  const sessionRef = useRef({}); // { phone_number_id, waba_id } from the popup's postMessage

  useEffect(() => {
    const h = (ev) => {
      if (!/(^|\.)facebook\.com$/.test(new URL(ev.origin).hostname)) return;
      try {
        const d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
        if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "FINISH")
          sessionRef.current = {
            phoneNumberId: d.data?.phone_number_id,
            wabaId: d.data?.waba_id,
          };
        if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "CANCEL")
          setErr(
            "You closed the Meta window before finishing. You can start again anytime.",
          );
      } catch {
        /* not ours */
      }
    };
    window.addEventListener("message", h);
    return () => window.removeEventListener("message", h);
  }, []);

  const start = async () => {
    setErr("");
    setStep("working");
    try {
      const FB = await loadFbSdk(cfg.appId, cfg.apiVersion);
      const resp = await new Promise((resolve) => {
        FB.login((r) => resolve(r), {
          config_id: cfg.configId,
          response_type: "code",
          override_default_response_type: true,
          extras: { setup: {}, featureType: "", sessionInfoVersion: "3" },
        });
      });
      const code = resp?.authResponse?.code;
      if (!code) {
        setErr("Connection was cancelled. Nothing was changed.");
        setStep("start");
        return;
      }
      await new Promise((r) => setTimeout(r, 600)); // let the FINISH postMessage arrive
      const data = await A.post("/whatsapp/connect/prepare", {
        code,
        ...(sessionRef.current.wabaId
          ? { wabaId: sessionRef.current.wabaId }
          : {}),
        ...(sessionRef.current.phoneNumberId
          ? { phoneNumberId: sessionRef.current.phoneNumberId }
          : {}),
      });
      setPrep(data);
      const usable = data.numbers.filter((n) => !n.usedByOther);
      const pre =
        usable.find(
          (n) => n.phoneNumberId === sessionRef.current.phoneNumberId,
        ) || usable[0];
      setPick(pre?.phoneNumberId || "");
      if (!usable.length) {
        setErr(
          "All numbers on this WhatsApp account are already connected to another workspace.",
        );
        setStep("start");
        return;
      }
      if (usable.length === 1 || data.needsNumberSelection === false) {
        if (pre && !pre.needsPin) await complete(data, pre.phoneNumberId, "");
        else setStep("pin");
      } else setStep("pick");
    } catch (e) {
      setErr(e.message);
      setStep("start");
    }
  };

  const complete = async (data = prep, phoneNumberId = pick, pinVal = pin) => {
    setBusy(true);
    setErr("");
    try {
      await A.post("/whatsapp/connect/complete", {
        attemptId: data.attemptId,
        phoneNumberId,
        ...(pinVal ? { pin: pinVal } : {}),
      });
      toast.ok("WhatsApp connected.");
      onDone();
    } catch (e) {
      // PIN problems keep the attempt alive: the user can retry without redoing the Meta popup
      setErr(e.message);
      setStep("pin");
    } finally {
      setBusy(false);
    }
  };

  const chosen = prep?.numbers?.find((n) => n.phoneNumberId === pick);
  const manual = async () => {
    setBusy(true);
    setErr("");
    try {
      await A.post("/whatsapp/connect/manual", man);
      toast.ok("WhatsApp connected.");
      onDone();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Connect WhatsApp"
      onClose={onClose}
      locked={step === "working" || busy}
    >
      <div className="col">
        {err && <Alert kind="err">{err}</Alert>}
        {step === "start" && (
          <>
            <p style={{ margin: 0 }}>
              You'll log in with Facebook, pick or create your WhatsApp Business
              account and verify your number. The number stays <b>yours</b>:
              messages are sent from your own WhatsApp Business account, and the
              platform never uses a shared number.
            </p>
            {cfg.embeddedSignupAvailable ? (
              <button className="btn primary" onClick={start}>
                Continue with Facebook
              </button>
            ) : (
              <Alert kind="warn">
                Quick connect is not configured on this server yet. Use manual
                connect below.
              </Alert>
            )}
            <button
              className="btn ghost sm"
              onClick={() => {
                setErr("");
                setStep("manual");
              }}
            >
              Advanced: connect manually with an access token
            </button>
          </>
        )}
        {step === "working" && (
          <div className="center">
            <Spinner />
            <div className="muted" style={{ marginTop: 10 }}>
              Waiting for Meta... keep the popup window open until it finishes.
            </div>
          </div>
        )}
        {step === "pick" && prep && (
          <>
            <b>Which number do you want to use?</b>
            {prep.numbers.map((n) => (
              <label
                key={n.phoneNumberId}
                className="check card"
                style={{ padding: 12, opacity: n.usedByOther ? 0.5 : 1 }}
              >
                <input
                  type="radio"
                  name="num"
                  disabled={n.usedByOther}
                  checked={pick === n.phoneNumberId}
                  onChange={() => setPick(n.phoneNumberId)}
                />
                <span>
                  <b>{n.displayPhone || n.phoneNumberId}</b>{" "}
                  {n.verifiedName && (
                    <span className="muted">· {n.verifiedName}</span>
                  )}
                  {n.isOnBizApp && (
                    <>
                      {" "}
                      <Badge v="blue">Coexistence</Badge>
                    </>
                  )}
                  {n.usedByOther && (
                    <>
                      {" "}
                      <Badge v="red">Used by another workspace</Badge>
                    </>
                  )}
                  {n.alreadyConnected && (
                    <>
                      {" "}
                      <Badge v="green">Already connected</Badge>
                    </>
                  )}
                </span>
              </label>
            ))}
            <button
              className="btn primary"
              disabled={!pick || busy}
              onClick={() => (chosen?.needsPin ? setStep("pin") : complete())}
            >
              {busy ? "Connecting..." : "Continue"}
            </button>
          </>
        )}
        {step === "pin" && (
          <>
            <b>Two-step verification PIN</b>
            <div className="muted">
              Enter the 6-digit PIN for{" "}
              <b>{chosen?.displayPhone || "this number"}</b>. If this number
              never had a PIN, choose a new 6-digit one now; you will need it if
              you ever re-register the number.
            </div>
            <Field label="6-digit PIN">
              <input
                inputMode="numeric"
                maxLength={6}
                value={pin}
                autoFocus
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••••"
              />
            </Field>
            <button
              className="btn primary"
              disabled={pin.length !== 6 || busy}
              onClick={() => complete()}
            >
              {busy ? "Connecting..." : "Connect number"}
            </button>
            <div className="small muted">
              A wrong PIN doesn't lose your progress, just enter it again.
            </div>
          </>
        )}
        {step === "manual" && (
          <>
            <Alert kind="info">
              Get these from Meta Business → WhatsApp → API Setup. Use a
              permanent (system user) access token; it is stored encrypted and
              is never shown again.
            </Alert>
            <Field label="Phone number ID">
              <input
                value={man.phoneNumberId}
                onChange={(e) =>
                  setMan({ ...man, phoneNumberId: e.target.value.trim() })
                }
              />
            </Field>
            <Field label="WhatsApp Business Account ID">
              <input
                value={man.wabaId}
                onChange={(e) =>
                  setMan({ ...man, wabaId: e.target.value.trim() })
                }
              />
            </Field>
            <Field label="Access token">
              <textarea
                style={{ minHeight: 70 }}
                value={man.accessToken}
                onChange={(e) =>
                  setMan({ ...man, accessToken: e.target.value })
                }
                autoComplete="off"
                spellCheck={false}
              />
            </Field>
            <div className="row">
              <button
                className="btn primary"
                disabled={
                  busy ||
                  !man.phoneNumberId ||
                  !man.wabaId ||
                  man.accessToken.length < 20
                }
                onClick={manual}
              >
                {busy ? "Connecting..." : "Connect"}
              </button>
              <button className="btn" onClick={() => setStep("start")}>
                Back
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

function Check({ ok, children }) {
  return (
    <div className="row" style={{ gap: 8, alignItems: "flex-start" }}>
      <span style={{ color: ok ? "var(--g2)" : "var(--rd)" }}>
        {ok ? "✔" : "✖"}
      </span>
      <span>{children}</span>
    </div>
  );
}

function HealthModal({ number, onClose, onChanged }) {
  const toast = useToast();
  const [tab, setTab] = useState("health");
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(true);
  const run = async (which) => {
    setBusy(true);
    setTab(which);
    try {
      setRes(await A.get(`/whatsapp/numbers/${number.id}/${which}`));
      onChanged();
    } catch (e) {
      toast.err(e);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    run("health"); /* eslint-disable-next-line */
  }, []);
  const resub = async () => {
    setBusy(true);
    try {
      await A.post(`/whatsapp/numbers/${number.id}/resubscribe`);
      toast.ok("Webhook subscription refreshed.");
      await run("diagnostics");
    } catch (e) {
      toast.err(e);
      setBusy(false);
    }
  };
  return (
    <Modal
      title={`Check ${prettyPhone(number.displayPhone) || "number"}`}
      onClose={onClose}
      wide
      footer={
        <button className="btn" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className="row mb">
        <button
          className={`btn sm ${tab === "health" ? "primary" : ""}`}
          onClick={() => run("health")}
        >
          Connection health
        </button>
        <button
          className={`btn sm ${tab === "diagnostics" ? "primary" : ""}`}
          onClick={() => run("diagnostics")}
        >
          Webhook diagnostics
        </button>
      </div>
      {busy && <Loading />}
      {!busy && res && tab === "health" && (
        <div className="col">
          <Alert kind={res.ok ? "ok" : "err"}>
            {res.ok
              ? "Everything looks healthy."
              : "There is a problem with this number. See the details below."}
          </Alert>
          {(res.steps || []).map((s) => (
            <Check key={s.key} ok={s.ok}>
              {s.message}
            </Check>
          ))}
        </div>
      )}
      {!busy && res && tab === "diagnostics" && (
        <div className="col">
          <Alert kind={res.ok ? "ok" : "warn"}>{res.summary}</Alert>
          <dl className="kv small">
            <dt>Delivery mode</dt>
            <dd>
              {res.mode === "forwarded" || !res.mode
                ? "Shared webhook (events are forwarded to this app)"
                : res.mode === "both"
                  ? "Shared webhook + direct"
                  : "Direct (this app's own webhook)"}
            </dd>
            {res.sharedUrl && (
              <>
                <dt>Shared webhook</dt>
                <dd className="mono" style={{ wordBreak: "break-all" }}>
                  {res.sharedUrl}
                </dd>
              </>
            )}
            {res.expectedUrl && (
              <>
                <dt>Expected URL</dt>
                <dd className="mono" style={{ wordBreak: "break-all" }}>
                  {res.expectedUrl}
                </dd>
              </>
            )}
            <dt>Effective URL</dt>
            <dd className="mono" style={{ wordBreak: "break-all" }}>
              {res.effectiveUrl || "-"}
            </dd>
            <dt>App subscribed</dt>
            <dd>{res.appSubscribed ? "Yes" : "No"}</dd>
          </dl>
          {(res.notes || []).map((n, i) => (
            <div key={i} className="muted small">
              • {n}
            </div>
          ))}
          <div>
            <button className="btn primary" onClick={resub}>
              Re-subscribe webhook
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function WhatsApp() {
  const { isOwner, loadMe } = useAuth();
  const toast = useToast();
  const cfg = useLoad(() => A.get("/whatsapp/config"), []);
  const nums = useLoad(() => A.get("/whatsapp/numbers"), []);
  const [connect, setConnect] = useState(false);
  const [check, setCheck] = useState(null);
  const [del, setDel] = useState(null);
  const refresh = () => {
    nums.reload(true);
    loadMe().catch(() => {});
  };

  const makeDefault = async (n) => {
    try {
      await A.post(`/whatsapp/numbers/${n.id}/default`);
      toast.ok("Default number updated.");
      refresh();
    } catch (e) {
      toast.err(e);
    }
  };
  const sync = async (n) => {
    try {
      await A.post(`/whatsapp/numbers/${n.id}/coexistence-sync`);
      toast.ok(
        "Sync requested. Contacts and chat history will arrive shortly.",
      );
    } catch (e) {
      toast.err(e);
    }
  };

  return (
    <>
      <PageHead
        title="WhatsApp numbers"
        sub="Each workspace uses its own WhatsApp Business number."
      >
        <button
          className="btn primary"
          disabled={!isOwner || !cfg.data}
          onClick={() => setConnect(true)}
        >
          + Connect number
        </button>
      </PageHead>
      {!isOwner && (
        <div className="mb">
          <Alert kind="info">
            Only the workspace owner can connect or disconnect numbers.
          </Alert>
        </div>
      )}
      <ErrorBox error={nums.error} retry={nums.reload} />
      {nums.loading && <Loading />}
      {nums.data && nums.data.items.length === 0 && (
        <div className="card">
          <div className="empty">
            <h3>No number connected</h3>
            <p>
              Connect your WhatsApp Business number to send campaigns, receive
              replies and use the AI assistant.
            </p>
            {isOwner && (
              <button className="btn primary" onClick={() => setConnect(true)}>
                Connect WhatsApp
              </button>
            )}
          </div>
        </div>
      )}
      <div className="col">
        {nums.data?.items.map((n) => (
          <div className="card" key={n.id}>
            <div className="row between">
              <div>
                <div className="row">
                  <h3>{prettyPhone(n.displayPhone) || n.phoneNumberId}</h3>
                  <Badge v={n.status} />
                  {n.isDefault && <Badge v="blue">Default</Badge>}
                  {n.isCoexistence && <Badge v="blue">Coexistence</Badge>}
                  {n.quality && (
                    <Badge v={n.quality}>Quality: {n.quality}</Badge>
                  )}
                  {n.sendPaused && <Badge v="red">Sending paused</Badge>}
                </div>
                <div className="muted small">
                  {n.verifiedName} · {n.connectionMethod} · connected{" "}
                  {fmtDate(n.connectedAt)}
                  {n.dailyLimit ? ` · limit ${n.dailyLimit}/day` : ""}
                </div>
              </div>
              <div className="row">
                <button className="btn sm" onClick={() => setCheck(n)}>
                  Check connection
                </button>
                {isOwner && !n.isDefault && (
                  <button className="btn sm" onClick={() => makeDefault(n)}>
                    Make default
                  </button>
                )}
                {isOwner && n.isCoexistence && (
                  <button className="btn sm" onClick={() => sync(n)}>
                    Sync chats
                  </button>
                )}
                {isOwner && (
                  <button className="btn sm danger" onClick={() => setDel(n)}>
                    Disconnect
                  </button>
                )}
              </div>
            </div>
            {n.lastError && (
              <div className="mt">
                <Alert kind="err">
                  <b>Needs attention:</b> {n.lastError.message}
                  {n.lastError.reconnectRequired &&
                    " Please reconnect this number."}
                </Alert>
              </div>
            )}
            {n.sendPaused && n.sendPausedReason && (
              <div className="mt">
                <Alert kind="warn">{n.sendPausedReason}</Alert>
              </div>
            )}
            {n.paymentIssue && (
              <div className="mt">
                <Alert kind="warn">
                  Meta reports a payment-method problem on your WhatsApp
                  Business account. Fix it in Meta Business Manager so messages
                  can be sent.
                </Alert>
              </div>
            )}
            {!n.webhookSubscribed && n.status === "connected" && (
              <div className="mt">
                <Alert kind="warn">
                  Incoming messages may not arrive because the webhook is not
                  subscribed. Open "Check connection" and press Re-subscribe.
                </Alert>
              </div>
            )}
          </div>
        ))}
      </div>
      {connect && cfg.data && (
        <ConnectModal
          cfg={cfg.data}
          onClose={() => setConnect(false)}
          onDone={() => {
            setConnect(false);
            refresh();
          }}
        />
      )}
      {check && (
        <HealthModal
          number={check}
          onClose={() => setCheck(null)}
          onChanged={() => nums.reload(true)}
        />
      )}
      {del && (
        <Confirm
          danger
          title="Disconnect this number?"
          confirmText="Disconnect"
          message={
            <>
              Campaigns and the AI will stop for{" "}
              <b>{prettyPhone(del.displayPhone)}</b>. Your contacts and chat
              history are kept. You can reconnect later.
            </>
          }
          onClose={() => setDel(null)}
          onConfirm={async () => {
            await A.del(`/whatsapp/numbers/${del.id}`);
            toast.ok("Disconnected.");
            refresh();
          }}
        />
      )}
    </>
  );
}
