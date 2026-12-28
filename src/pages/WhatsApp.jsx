// // // import { useEffect, useRef, useState } from "react";
// // // import { A } from "../api.js";
// // // import { useAuth } from "../auth.jsx";
// // // import {
// // //   Alert,
// // //   Badge,
// // //   Confirm,
// // //   ErrorBox,
// // //   Field,
// // //   Loading,
// // //   Modal,
// // //   PageHead,
// // //   Spinner,
// // //   useLoad,
// // //   useToast,
// // // } from "../ui.jsx";
// // // import { CheckCircle2, XCircle, RefreshCw, Phone } from "lucide-react";
// // // import { fmtDate, prettyPhone } from "../util.js";

// // // /* ---------- Meta Embedded Signup (Facebook JS SDK) ---------- */
// // // function loadFbSdk(appId, version) {
// // //   return new Promise((resolve, reject) => {
// // //     if (window.FB) {
// // //       resolve(window.FB);
// // //       return;
// // //     }
// // //     window.fbAsyncInit = () => {
// // //       window.FB.init({
// // //         appId,
// // //         autoLogAppEvents: true,
// // //         xfbml: false,
// // //         version: version || "v23.0",
// // //       });
// // //       resolve(window.FB);
// // //     };
// // //     const s = document.createElement("script");
// // //     s.src = "https://connect.facebook.net/en_US/sdk.js";
// // //     s.async = true;
// // //     s.defer = true;
// // //     s.crossOrigin = "anonymous";
// // //     s.onerror = () =>
// // //       reject(
// // //         new Error(
// // //           "Could not load Facebook's login script. Disable ad-blockers for this page and try again.",
// // //         ),
// // //       );
// // //     document.body.appendChild(s);
// // //   });
// // // }

// // // function ConnectModal({ cfg, onClose, onDone }) {
// // //   const toast = useToast();
// // //   const [step, setStep] = useState("start"); // start | working | pick | pin | manual
// // //   const [err, setErr] = useState("");
// // //   const [prep, setPrep] = useState(null);
// // //   const [pick, setPick] = useState("");
// // //   const [pin, setPin] = useState("");
// // //   const [busy, setBusy] = useState(false);
// // //   const [man, setMan] = useState({
// // //     phoneNumberId: "",
// // //     wabaId: "",
// // //     accessToken: "",
// // //   });
// // //   const sessionRef = useRef({}); // { phone_number_id, waba_id } from the popup's postMessage

// // //   useEffect(() => {
// // //     const h = (ev) => {
// // //       if (!/(^|\.)facebook\.com$/.test(new URL(ev.origin).hostname)) return;
// // //       try {
// // //         const d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
// // //         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "FINISH")
// // //           sessionRef.current = {
// // //             phoneNumberId: d.data?.phone_number_id,
// // //             wabaId: d.data?.waba_id,
// // //           };
// // //         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "CANCEL")
// // //           setErr(
// // //             "You closed the Meta window before finishing. You can start again anytime.",
// // //           );
// // //       } catch {
// // //         /* not ours */
// // //       }
// // //     };
// // //     window.addEventListener("message", h);
// // //     return () => window.removeEventListener("message", h);
// // //   }, []);

// // //   const start = async () => {
// // //     setErr("");
// // //     setStep("working");
// // //     try {
// // //       const FB = await loadFbSdk(cfg.appId, cfg.apiVersion);
// // //       const resp = await new Promise((resolve) => {
// // //         FB.login((r) => resolve(r), {
// // //           config_id: cfg.configId,
// // //           response_type: "code",
// // //           override_default_response_type: true,
// // //           extras: { setup: {}, featureType: "", sessionInfoVersion: "3" },
// // //         });
// // //       });
// // //       const code = resp?.authResponse?.code;
// // //       if (!code) {
// // //         setErr("Connection was cancelled. Nothing was changed.");
// // //         setStep("start");
// // //         return;
// // //       }
// // //       await new Promise((r) => setTimeout(r, 600)); // let the FINISH postMessage arrive
// // //       const data = await A.post("/whatsapp/connect/prepare", {
// // //         code,
// // //         ...(sessionRef.current.wabaId
// // //           ? { wabaId: sessionRef.current.wabaId }
// // //           : {}),
// // //         ...(sessionRef.current.phoneNumberId
// // //           ? { phoneNumberId: sessionRef.current.phoneNumberId }
// // //           : {}),
// // //       });
// // //       setPrep(data);
// // //       const usable = data.numbers.filter((n) => !n.usedByOther);
// // //       const pre =
// // //         usable.find(
// // //           (n) => n.phoneNumberId === sessionRef.current.phoneNumberId,
// // //         ) || usable[0];
// // //       setPick(pre?.phoneNumberId || "");
// // //       if (!usable.length) {
// // //         setErr(
// // //           "All numbers on this WhatsApp account are already connected to another workspace.",
// // //         );
// // //         setStep("start");
// // //         return;
// // //       }
// // //       if (usable.length === 1 || data.needsNumberSelection === false) {
// // //         if (pre && !pre.needsPin) await complete(data, pre.phoneNumberId, "");
// // //         else setStep("pin");
// // //       } else setStep("pick");
// // //     } catch (e) {
// // //       setErr(e.message);
// // //       setStep("start");
// // //     }
// // //   };

// // //   const complete = async (data = prep, phoneNumberId = pick, pinVal = pin) => {
// // //     setBusy(true);
// // //     setErr("");
// // //     try {
// // //       await A.post("/whatsapp/connect/complete", {
// // //         attemptId: data.attemptId,
// // //         phoneNumberId,
// // //         ...(pinVal ? { pin: pinVal } : {}),
// // //       });
// // //       toast.ok("WhatsApp connected.");
// // //       onDone();
// // //     } catch (e) {
// // //       // PIN problems keep the attempt alive: the user can retry without redoing the Meta popup
// // //       setErr(e.message);
// // //       setStep("pin");
// // //     } finally {
// // //       setBusy(false);
// // //     }
// // //   };

// // //   const chosen = prep?.numbers?.find((n) => n.phoneNumberId === pick);
// // //   const manual = async () => {
// // //     setBusy(true);
// // //     setErr("");
// // //     try {
// // //       await A.post("/whatsapp/connect/manual", man);
// // //       toast.ok("WhatsApp connected.");
// // //       onDone();
// // //     } catch (e) {
// // //       setErr(e.message);
// // //     } finally {
// // //       setBusy(false);
// // //     }
// // //   };

// // //   return (
// // //     <Modal
// // //       title="Connect WhatsApp"
// // //       onClose={onClose}
// // //       locked={step === "working" || busy}
// // //     >
// // //       <div className="col">
// // //         {err && <Alert kind="err">{err}</Alert>}
// // //         {step === "start" && (
// // //           <>
// // //             <p style={{ margin: 0 }}>
// // //               You'll log in with Facebook, pick or create your WhatsApp Business
// // //               account and verify your number. The number stays <b>yours</b>:
// // //               messages are sent from your own WhatsApp Business account, and the
// // //               platform never uses a shared number.
// // //             </p>
// // //             {cfg.embeddedSignupAvailable ? (
// // //               <button className="btn primary" onClick={start}>
// // //                 Continue with Facebook
// // //               </button>
// // //             ) : (
// // //               <Alert kind="warn">
// // //                 Quick connect is not configured on this server yet. Use manual
// // //                 connect below.
// // //               </Alert>
// // //             )}
// // //             <button
// // //               className="btn ghost sm"
// // //               onClick={() => {
// // //                 setErr("");
// // //                 setStep("manual");
// // //               }}
// // //             >
// // //               Advanced: connect manually with an access token
// // //             </button>
// // //           </>
// // //         )}
// // //         {step === "working" && (
// // //           <div className="center">
// // //             <Spinner />
// // //             <div className="muted" style={{ marginTop: 10 }}>
// // //               Waiting for Meta... keep the popup window open until it finishes.
// // //             </div>
// // //           </div>
// // //         )}
// // //         {step === "pick" && prep && (
// // //           <>
// // //             <b>Which number do you want to use?</b>
// // //             {prep.numbers.map((n) => (
// // //               <label
// // //                 key={n.phoneNumberId}
// // //                 className="check card"
// // //                 style={{ padding: 12, opacity: n.usedByOther ? 0.5 : 1 }}
// // //               >
// // //                 <input
// // //                   type="radio"
// // //                   name="num"
// // //                   disabled={n.usedByOther}
// // //                   checked={pick === n.phoneNumberId}
// // //                   onChange={() => setPick(n.phoneNumberId)}
// // //                 />
// // //                 <span>
// // //                   <b>{n.displayPhone || n.phoneNumberId}</b>{" "}
// // //                   {n.verifiedName && (
// // //                     <span className="muted">· {n.verifiedName}</span>
// // //                   )}
// // //                   {n.isOnBizApp && (
// // //                     <>
// // //                       {" "}
// // //                       <Badge v="blue">Coexistence</Badge>
// // //                     </>
// // //                   )}
// // //                   {n.usedByOther && (
// // //                     <>
// // //                       {" "}
// // //                       <Badge v="red">Used by another workspace</Badge>
// // //                     </>
// // //                   )}
// // //                   {n.alreadyConnected && (
// // //                     <>
// // //                       {" "}
// // //                       <Badge v="green">Already connected</Badge>
// // //                     </>
// // //                   )}
// // //                 </span>
// // //               </label>
// // //             ))}
// // //             <button
// // //               className="btn primary"
// // //               disabled={!pick || busy}
// // //               onClick={() => (chosen?.needsPin ? setStep("pin") : complete())}
// // //             >
// // //               {busy ? "Connecting..." : "Continue"}
// // //             </button>
// // //           </>
// // //         )}
// // //         {step === "pin" && (
// // //           <>
// // //             <b>Two-step verification PIN</b>
// // //             <div className="muted">
// // //               Enter the 6-digit PIN for{" "}
// // //               <b>{chosen?.displayPhone || "this number"}</b>. If this number
// // //               never had a PIN, choose a new 6-digit one now; you will need it if
// // //               you ever re-register the number.
// // //             </div>
// // //             <Field label="6-digit PIN">
// // //               <input
// // //                 inputMode="numeric"
// // //                 maxLength={6}
// // //                 value={pin}
// // //                 autoFocus
// // //                 onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
// // //                 placeholder="••••••"
// // //               />
// // //             </Field>
// // //             <button
// // //               className="btn primary"
// // //               disabled={pin.length !== 6 || busy}
// // //               onClick={() => complete()}
// // //             >
// // //               {busy ? "Connecting..." : "Connect number"}
// // //             </button>
// // //             <div className="small muted">
// // //               A wrong PIN doesn't lose your progress, just enter it again.
// // //             </div>
// // //           </>
// // //         )}
// // //         {step === "manual" && (
// // //           <>
// // //             <Alert kind="info">
// // //               Get these from Meta Business → WhatsApp → API Setup. Use a
// // //               permanent (system user) access token; it is stored encrypted and
// // //               is never shown again.
// // //             </Alert>
// // //             <Field label="Phone number ID">
// // //               <input
// // //                 value={man.phoneNumberId}
// // //                 onChange={(e) =>
// // //                   setMan({ ...man, phoneNumberId: e.target.value.trim() })
// // //                 }
// // //               />
// // //             </Field>
// // //             <Field label="WhatsApp Business Account ID">
// // //               <input
// // //                 value={man.wabaId}
// // //                 onChange={(e) =>
// // //                   setMan({ ...man, wabaId: e.target.value.trim() })
// // //                 }
// // //               />
// // //             </Field>
// // //             <Field label="Access token">
// // //               <textarea
// // //                 style={{ minHeight: 70 }}
// // //                 value={man.accessToken}
// // //                 onChange={(e) =>
// // //                   setMan({ ...man, accessToken: e.target.value })
// // //                 }
// // //                 autoComplete="off"
// // //                 spellCheck={false}
// // //               />
// // //             </Field>
// // //             <div className="row">
// // //               <button
// // //                 className="btn primary"
// // //                 disabled={
// // //                   busy ||
// // //                   !man.phoneNumberId ||
// // //                   !man.wabaId ||
// // //                   man.accessToken.length < 20
// // //                 }
// // //                 onClick={manual}
// // //               >
// // //                 {busy ? "Connecting..." : "Connect"}
// // //               </button>
// // //               <button className="btn" onClick={() => setStep("start")}>
// // //                 Back
// // //               </button>
// // //             </div>
// // //           </>
// // //         )}
// // //       </div>
// // //     </Modal>
// // //   );
// // // }

// // // function Check({ ok, children }) {
// // //   return (
// // //     <div className="row" style={{ gap: 8, alignItems: "flex-start" }}>
// // //       <span style={{ color: ok ? "var(--g2)" : "var(--rd)" }}>
// // //         {ok ? "✔" : "✖"}
// // //       </span>
// // //       <span>{children}</span>
// // //     </div>
// // //   );
// // // }

// // // function HealthModal({ number, onClose, onChanged }) {
// // //   const toast = useToast();
// // //   const [tab, setTab] = useState("health");
// // //   const [res, setRes] = useState(null);
// // //   const [busy, setBusy] = useState(true);
// // //   const run = async (which) => {
// // //     setBusy(true);
// // //     setTab(which);
// // //     try {
// // //       setRes(await A.get(`/whatsapp/numbers/${number.id}/${which}`));
// // //       onChanged();
// // //     } catch (e) {
// // //       toast.err(e);
// // //     } finally {
// // //       setBusy(false);
// // //     }
// // //   };
// // //   useEffect(() => {
// // //     run("health"); /* eslint-disable-next-line */
// // //   }, []);
// // //   const resub = async () => {
// // //     setBusy(true);
// // //     try {
// // //       await A.post(`/whatsapp/numbers/${number.id}/resubscribe`);
// // //       toast.ok("Webhook subscription refreshed.");
// // //       await run("diagnostics");
// // //     } catch (e) {
// // //       toast.err(e);
// // //       setBusy(false);
// // //     }
// // //   };
// // //   return (
// // //     <Modal
// // //       title={`Check ${prettyPhone(number.displayPhone) || "number"}`}
// // //       onClose={onClose}
// // //       wide
// // //       footer={
// // //         <button className="btn" onClick={onClose}>
// // //           Close
// // //         </button>
// // //       }
// // //     >
// // //       <div className="row mb">
// // //         <button
// // //           className={`btn sm ${tab === "health" ? "primary" : ""}`}
// // //           onClick={() => run("health")}
// // //         >
// // //           Connection health
// // //         </button>
// // //         <button
// // //           className={`btn sm ${tab === "diagnostics" ? "primary" : ""}`}
// // //           onClick={() => run("diagnostics")}
// // //         >
// // //           Webhook diagnostics
// // //         </button>
// // //       </div>
// // //       {busy && <Loading />}
// // //       {!busy && res && tab === "health" && (
// // //         <div className="col">
// // //           <Alert kind={res.ok ? "ok" : "err"}>
// // //             {res.ok
// // //               ? "Everything looks healthy."
// // //               : "There is a problem with this number. See the details below."}
// // //           </Alert>
// // //           {(res.steps || []).map((s) => (
// // //             <Check key={s.key} ok={s.ok}>
// // //               {s.message}
// // //             </Check>
// // //           ))}
// // //         </div>
// // //       )}
// // //       {!busy && res && tab === "diagnostics" && (
// // //         <div className="col">
// // //           <Alert kind={res.ok ? "ok" : "warn"}>{res.summary}</Alert>
// // //           <dl className="kv small">
// // //             <dt>Delivery mode</dt>
// // //             <dd>
// // //               {res.mode === "forwarded" || !res.mode
// // //                 ? "Shared webhook (events are forwarded to this app)"
// // //                 : res.mode === "both"
// // //                   ? "Shared webhook + direct"
// // //                   : "Direct (this app's own webhook)"}
// // //             </dd>
// // //             {res.sharedUrl && (
// // //               <>
// // //                 <dt>Shared webhook</dt>
// // //                 <dd className="mono" style={{ wordBreak: "break-all" }}>
// // //                   {res.sharedUrl}
// // //                 </dd>
// // //               </>
// // //             )}
// // //             {res.expectedUrl && (
// // //               <>
// // //                 <dt>Expected URL</dt>
// // //                 <dd className="mono" style={{ wordBreak: "break-all" }}>
// // //                   {res.expectedUrl}
// // //                 </dd>
// // //               </>
// // //             )}
// // //             <dt>Effective URL</dt>
// // //             <dd className="mono" style={{ wordBreak: "break-all" }}>
// // //               {res.effectiveUrl || "-"}
// // //             </dd>
// // //             <dt>App subscribed</dt>
// // //             <dd>{res.appSubscribed ? "Yes" : "No"}</dd>
// // //           </dl>
// // //           {(res.notes || []).map((n, i) => (
// // //             <div key={i} className="muted small">
// // //               • {n}
// // //             </div>
// // //           ))}
// // //           <div>
// // //             <button className="btn primary" onClick={resub}>
// // //               Re-subscribe webhook
// // //             </button>
// // //           </div>
// // //         </div>
// // //       )}
// // //     </Modal>
// // //   );
// // // }

// // // /* ---------- connected number: what the customer sees after connecting ---------- */
// // // function Row({ label, children }) {
// // //   return (
// // //     <div className="flex items-start justify-between gap-4 border-b border-ink-100 py-2.5 last:border-0">
// // //       <span className="text-sm text-ink-500">{label}</span>
// // //       <span className="text-right text-sm font-medium text-ink-900">
// // //         {children}
// // //       </span>
// // //     </div>
// // //   );
// // // }

// // // function setupSteps(n) {
// // //   const connected = n.status === "connected";
// // //   return [
// // //     {
// // //       ok: connected,
// // //       label: "Number connected",
// // //       fix: !connected && "Reconnect this number",
// // //     },
// // //     {
// // //       ok: connected && !n.lastError,
// // //       label: "Number active on WhatsApp",
// // //       fix: n.lastError?.message,
// // //     },
// // //     {
// // //       ok: !!n.verifiedName,
// // //       label: "Business name approved",
// // //       fix: !n.verifiedName && "Name is still under review by Meta",
// // //     },
// // //     {
// // //       ok: !n.paymentIssue,
// // //       label: "Payment method added in Meta",
// // //       fix: n.paymentIssue && "Add a card in Meta Business Manager",
// // //       link:
// // //         n.paymentIssue &&
// // //         "https://business.facebook.com/billing_hub/payment_methods",
// // //     },
// // //     {
// // //       ok: connected && n.webhookSubscribed !== false,
// // //       label: "Customer replies reach this app",
// // //       fix:
// // //         n.webhookSubscribed === false &&
// // //         "Press Check connection, then Re-subscribe",
// // //     },
// // //     {
// // //       ok: n.quality !== "RED" && !n.sendPaused,
// // //       label: "Sending is enabled",
// // //       fix: n.sendPaused
// // //         ? n.sendPausedReason || "Sending is paused"
// // //         : n.quality === "RED"
// // //           ? "Quality rating is low"
// // //           : false,
// // //     },
// // //   ];
// // // }

// // // function NumberCard({ n, isOwner, onCheck, onDefault, onSync, onDelete }) {
// // //   const steps = setupSteps(n);
// // //   const done = steps.filter((s) => s.ok).length;
// // //   const allOk = done === steps.length;
// // //   return (
// // //     <div className="grid gap-4 lg:grid-cols-5">
// // //       <div className="card lg:col-span-3">
// // //         <div className="flex flex-wrap items-center justify-between gap-2">
// // //           <div className="flex items-center gap-3">
// // //             <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
// // //               <Phone size={20} />
// // //             </span>
// // //             <div>
// // //               <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
// // //                 Connected WhatsApp number
// // //               </p>
// // //               <p className="font-display text-2xl font-bold text-ink-900">
// // //                 {prettyPhone(n.displayPhone) || n.phoneNumberId}
// // //               </p>
// // //             </div>
// // //           </div>
// // //           <div className="row" style={{ gap: 6 }}>
// // //             <Badge v={n.status} />
// // //             {n.isDefault && <Badge v="blue">Default</Badge>}
// // //             {n.sendPaused && <Badge v="red">Sending paused</Badge>}
// // //           </div>
// // //         </div>

// // //         <div className="mt-4">
// // //           <Row label="Business name">{n.verifiedName || "-"}</Row>
// // //           <Row label="Quality rating">
// // //             {n.quality ? <Badge v={n.quality}>{n.quality}</Badge> : "-"}
// // //           </Row>
// // //           <Row label="Daily sending limit">
// // //             {n.dailyLimit
// // //               ? `${Number(n.dailyLimit).toLocaleString("en-IN")} customers / day`
// // //               : "-"}
// // //           </Row>
// // //           <Row label="Connected via">
// // //             {n.isCoexistence
// // //               ? "WhatsApp Business app (Coexistence)"
// // //               : n.connectionMethod === "manual"
// // //                 ? "Manual (access token)"
// // //                 : "Facebook (Embedded Signup)"}
// // //           </Row>
// // //           <Row label="Connected on">{fmtDate(n.connectedAt)}</Row>
// // //           <Row label="Phone number ID">
// // //             <span className="mono text-xs">{n.phoneNumberId}</span>
// // //           </Row>
// // //         </div>

// // //         <div className="row mt-4">
// // //           <button className="btn sm" onClick={() => onCheck(n)}>
// // //             <RefreshCw size={13} /> Check connection
// // //           </button>
// // //           {isOwner && !n.isDefault && (
// // //             <button className="btn sm" onClick={() => onDefault(n)}>
// // //               Make default
// // //             </button>
// // //           )}
// // //           {isOwner && n.isCoexistence && (
// // //             <button className="btn sm" onClick={() => onSync(n)}>
// // //               Sync chats
// // //             </button>
// // //           )}
// // //           {isOwner && (
// // //             <button className="btn sm danger" onClick={() => onDelete(n)}>
// // //               Disconnect
// // //             </button>
// // //           )}
// // //         </div>
// // //       </div>

// // //       <div className="card lg:col-span-2">
// // //         <div className="flex items-center justify-between">
// // //           <h3 className="text-base font-bold text-ink-900">Setup status</h3>
// // //           <span
// // //             className={`text-xs font-semibold ${allOk ? "text-emerald-600" : "text-amber-600"}`}
// // //           >
// // //             {done} of {steps.length} done
// // //           </span>
// // //         </div>
// // //         <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
// // //           <div
// // //             className={`h-full rounded-full ${allOk ? "bg-emerald-500" : "bg-amber-400"}`}
// // //             style={{ width: `${(done / steps.length) * 100}%` }}
// // //           />
// // //         </div>
// // //         <ul className="mt-3 divide-y divide-ink-100">
// // //           {steps.map((s) => (
// // //             <li key={s.label} className="flex items-start gap-2.5 py-2.5">
// // //               {s.ok ? (
// // //                 <CheckCircle2
// // //                   size={18}
// // //                   className="mt-0.5 shrink-0 text-emerald-500"
// // //                 />
// // //               ) : (
// // //                 <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
// // //               )}
// // //               <div className="min-w-0 flex-1">
// // //                 <p
// // //                   className={`text-sm ${s.ok ? "text-ink-900" : "font-medium text-ink-900"}`}
// // //                 >
// // //                   {s.label}
// // //                 </p>
// // //                 {!s.ok && s.fix && (
// // //                   <p className="text-xs text-red-600">{s.fix}</p>
// // //                 )}
// // //               </div>
// // //               {!s.ok && s.link && (
// // //                 <a
// // //                   className="shrink-0 text-xs font-semibold text-brand-600"
// // //                   href={s.link}
// // //                   target="_blank"
// // //                   rel="noreferrer"
// // //                 >
// // //                   Add card
// // //                 </a>
// // //               )}
// // //             </li>
// // //           ))}
// // //         </ul>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // export default function WhatsApp() {
// // //   const { isOwner, loadMe } = useAuth();
// // //   const toast = useToast();
// // //   const cfg = useLoad(() => A.get("/whatsapp/config"), []);
// // //   const nums = useLoad(() => A.get("/whatsapp/numbers"), []);
// // //   const [connect, setConnect] = useState(false);
// // //   const [check, setCheck] = useState(null);
// // //   const [del, setDel] = useState(null);
// // //   const refresh = () => {
// // //     nums.reload(true);
// // //     loadMe().catch(() => {});
// // //   };

// // //   const makeDefault = async (n) => {
// // //     try {
// // //       await A.post(`/whatsapp/numbers/${n.id}/default`);
// // //       toast.ok("Default number updated.");
// // //       refresh();
// // //     } catch (e) {
// // //       toast.err(e);
// // //     }
// // //   };
// // //   const sync = async (n) => {
// // //     try {
// // //       await A.post(`/whatsapp/numbers/${n.id}/coexistence-sync`);
// // //       toast.ok(
// // //         "Sync requested. Contacts and chat history will arrive shortly.",
// // //       );
// // //     } catch (e) {
// // //       toast.err(e);
// // //     }
// // //   };

// // //   const items = nums.data?.items || [];
// // //   return (
// // //     <>
// // //       <PageHead
// // //         title="WhatsApp"
// // //         sub="The WhatsApp Business number your campaigns and AI replies are sent from."
// // //       >
// // //         <button className="btn" onClick={() => nums.reload(true)}>
// // //           <RefreshCw size={14} /> Refresh
// // //         </button>
// // //         {isOwner && (
// // //           <button
// // //             className="btn primary"
// // //             disabled={!cfg.data}
// // //             onClick={() => setConnect(true)}
// // //           >
// // //             {items.length ? "+ Add number" : "+ Connect number"}
// // //           </button>
// // //         )}
// // //       </PageHead>
// // //       {!isOwner && (
// // //         <div className="mb">
// // //           <Alert kind="info">
// // //             Only the workspace owner can connect or disconnect numbers.
// // //           </Alert>
// // //         </div>
// // //       )}
// // //       <ErrorBox error={nums.error} retry={nums.reload} />
// // //       {nums.loading && !nums.data && <Loading />}

// // //       {nums.data && items.length === 0 && (
// // //         <div className="card">
// // //           <div className="empty">
// // //             <h3>No number connected</h3>
// // //             <p>
// // //               Connect your WhatsApp Business number to send campaigns, receive
// // //               replies and use the AI assistant.
// // //             </p>
// // //             {isOwner && (
// // //               <button className="btn primary" onClick={() => setConnect(true)}>
// // //                 Connect WhatsApp
// // //               </button>
// // //             )}
// // //           </div>
// // //         </div>
// // //       )}

// // //       <div className="col" style={{ gap: 16 }}>
// // //         {items.map((n) => (
// // //           <div key={n.id} className="col">
// // //             {n.lastError && (
// // //               <Alert kind="err">
// // //                 <b>Needs attention:</b> {n.lastError.message}
// // //                 {n.lastError.reconnectRequired &&
// // //                   " Please reconnect this number."}
// // //               </Alert>
// // //             )}
// // //             {n.paymentIssue && (
// // //               <Alert kind="warn">
// // //                 Meta reports a payment-method problem on your WhatsApp Business
// // //                 account. Fix it in Meta Business Manager so messages can be
// // //                 sent.
// // //               </Alert>
// // //             )}
// // //             <NumberCard
// // //               n={n}
// // //               isOwner={isOwner}
// // //               onCheck={setCheck}
// // //               onDefault={makeDefault}
// // //               onSync={sync}
// // //               onDelete={setDel}
// // //             />
// // //           </div>
// // //         ))}
// // //       </div>

// // //       {connect && cfg.data && (
// // //         <ConnectModal
// // //           cfg={cfg.data}
// // //           onClose={() => setConnect(false)}
// // //           onDone={() => {
// // //             setConnect(false);
// // //             refresh();
// // //           }}
// // //         />
// // //       )}
// // //       {check && (
// // //         <HealthModal
// // //           number={check}
// // //           onClose={() => setCheck(null)}
// // //           onChanged={() => nums.reload(true)}
// // //         />
// // //       )}
// // //       {del && (
// // //         <Confirm
// // //           danger
// // //           title="Disconnect this number?"
// // //           confirmText="Disconnect"
// // //           message={
// // //             <>
// // //               Campaigns and the AI will stop for{" "}
// // //               <b>{prettyPhone(del.displayPhone)}</b>. Your contacts and chat
// // //               history are kept. You can reconnect later.
// // //             </>
// // //           }
// // //           onClose={() => setDel(null)}
// // //           onConfirm={async () => {
// // //             await A.del(`/whatsapp/numbers/${del.id}`);
// // //             toast.ok("Disconnected.");
// // //             refresh();
// // //           }}
// // //         />
// // //       )}
// // //     </>
// // //   );
// // // }

// // import { useEffect, useRef, useState } from "react";
// // import { A } from "../api.js";
// // import { useAuth } from "../auth.jsx";
// // import {
// //   Alert,
// //   Badge,
// //   Confirm,
// //   ErrorBox,
// //   Field,
// //   Loading,
// //   Modal,
// //   PageHead,
// //   Spinner,
// //   useLoad,
// //   useToast,
// // } from "../ui.jsx";
// // import { Link } from "react-router-dom";
// // import {
// //   CheckCircle2,
// //   XCircle,
// //   RefreshCw,
// //   Phone,
// //   Smartphone,
// //   KeyRound,
// //   ChevronRight,
// // } from "lucide-react";
// // import { fmtDate, prettyPhone } from "../util.js";

// // /* ---------- Meta Embedded Signup (Facebook JS SDK) ---------- */
// // function loadFbSdk(appId, version) {
// //   return new Promise((resolve, reject) => {
// //     if (window.FB) {
// //       resolve(window.FB);
// //       return;
// //     }
// //     window.fbAsyncInit = () => {
// //       window.FB.init({
// //         appId,
// //         autoLogAppEvents: true,
// //         xfbml: false,
// //         version: version || "v23.0",
// //       });
// //       resolve(window.FB);
// //     };
// //     const s = document.createElement("script");
// //     s.src = "https://connect.facebook.net/en_US/sdk.js";
// //     s.async = true;
// //     s.defer = true;
// //     s.crossOrigin = "anonymous";
// //     s.onerror = () =>
// //       reject(
// //         new Error(
// //           "Could not load Facebook's login script. Disable ad-blockers for this page and try again.",
// //         ),
// //       );
// //     document.body.appendChild(s);
// //   });
// // }

// // function ConnectModal({ cfg, mode = "coexistence", onClose, onDone }) {
// //   const toast = useToast();
// //   const [step, setStep] = useState(mode === "manual" ? "manual" : "start"); // start | working | pick | pin | manual
// //   const [err, setErr] = useState("");
// //   const [prep, setPrep] = useState(null);
// //   const [pick, setPick] = useState("");
// //   const [pin, setPin] = useState("");
// //   const [busy, setBusy] = useState(false);
// //   const [man, setMan] = useState({
// //     phoneNumberId: "",
// //     wabaId: "",
// //     accessToken: "",
// //   });
// //   const sessionRef = useRef({}); // { phone_number_id, waba_id } from the popup's postMessage

// //   useEffect(() => {
// //     const h = (ev) => {
// //       if (!/(^|\.)facebook\.com$/.test(new URL(ev.origin).hostname)) return;
// //       try {
// //         const d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
// //         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "FINISH")
// //           sessionRef.current = {
// //             phoneNumberId: d.data?.phone_number_id,
// //             wabaId: d.data?.waba_id,
// //           };
// //         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "CANCEL")
// //           setErr(
// //             "You closed the Meta window before finishing. You can start again anytime.",
// //           );
// //       } catch {
// //         /* not ours */
// //       }
// //     };
// //     window.addEventListener("message", h);
// //     return () => window.removeEventListener("message", h);
// //   }, []);

// //   const start = async () => {
// //     setErr("");
// //     setStep("working");
// //     try {
// //       const FB = await loadFbSdk(cfg.appId, cfg.apiVersion);
// //       const resp = await new Promise((resolve) => {
// //         FB.login((r) => resolve(r), {
// //           config_id: cfg.configId,
// //           response_type: "code",
// //           override_default_response_type: true,
// //           extras: {
// //             setup: {},
// //             featureType:
// //               mode === "coexistence" ? "whatsapp_business_app_onboarding" : "",
// //             sessionInfoVersion: "3",
// //           },
// //         });
// //       });
// //       const code = resp?.authResponse?.code;
// //       if (!code) {
// //         setErr("Connection was cancelled. Nothing was changed.");
// //         setStep("start");
// //         return;
// //       }
// //       await new Promise((r) => setTimeout(r, 600)); // let the FINISH postMessage arrive
// //       const data = await A.post("/whatsapp/connect/prepare", {
// //         code,
// //         ...(sessionRef.current.wabaId
// //           ? { wabaId: sessionRef.current.wabaId }
// //           : {}),
// //         ...(sessionRef.current.phoneNumberId
// //           ? { phoneNumberId: sessionRef.current.phoneNumberId }
// //           : {}),
// //       });
// //       setPrep(data);
// //       const usable = data.numbers.filter((n) => !n.usedByOther);
// //       const pre =
// //         usable.find(
// //           (n) => n.phoneNumberId === sessionRef.current.phoneNumberId,
// //         ) || usable[0];
// //       setPick(pre?.phoneNumberId || "");
// //       if (!usable.length) {
// //         setErr(
// //           "All numbers on this WhatsApp account are already connected to another workspace.",
// //         );
// //         setStep("start");
// //         return;
// //       }
// //       if (usable.length === 1 || data.needsNumberSelection === false) {
// //         if (pre && !pre.needsPin) await complete(data, pre.phoneNumberId, "");
// //         else setStep("pin");
// //       } else setStep("pick");
// //     } catch (e) {
// //       setErr(e.message);
// //       setStep("start");
// //     }
// //   };

// //   const complete = async (data = prep, phoneNumberId = pick, pinVal = pin) => {
// //     setBusy(true);
// //     setErr("");
// //     try {
// //       await A.post("/whatsapp/connect/complete", {
// //         attemptId: data.attemptId,
// //         phoneNumberId,
// //         ...(pinVal ? { pin: pinVal } : {}),
// //       });
// //       toast.ok("WhatsApp connected.");
// //       onDone();
// //     } catch (e) {
// //       // PIN problems keep the attempt alive: the user can retry without redoing the Meta popup
// //       setErr(e.message);
// //       setStep("pin");
// //     } finally {
// //       setBusy(false);
// //     }
// //   };

// //   const chosen = prep?.numbers?.find((n) => n.phoneNumberId === pick);
// //   const manual = async () => {
// //     setBusy(true);
// //     setErr("");
// //     try {
// //       await A.post("/whatsapp/connect/manual", man);
// //       toast.ok("WhatsApp connected.");
// //       onDone();
// //     } catch (e) {
// //       setErr(e.message);
// //     } finally {
// //       setBusy(false);
// //     }
// //   };

// //   return (
// //     <Modal
// //       title={
// //         mode === "manual"
// //           ? "Manual setup (advanced)"
// //           : mode === "coexistence"
// //             ? "Connect WhatsApp Business app"
// //             : "Connect a new number"
// //       }
// //       onClose={onClose}
// //       locked={step === "working" || busy}
// //     >
// //       <div className="col">
// //         {err && <Alert kind="err">{err}</Alert>}
// //         {step === "start" && (
// //           <>
// //             <p style={{ margin: 0 }}>
// //               {mode === "coexistence" ? (
// //                 <>
// //                   You'll log in with Facebook and link the number you already
// //                   use in the <b>WhatsApp Business app</b>. You keep chatting on
// //                   your phone, and campaigns and AI replies run from here.
// //                 </>
// //               ) : (
// //                 <>
// //                   You'll log in with Facebook, pick or create your WhatsApp
// //                   Business account and verify a <b>new number</b>. This number
// //                   will work only with this app, and you choose a 6-digit PIN for
// //                   it.
// //                 </>
// //               )}{" "}
// //               The number stays <b>yours</b>: messages are sent from your own
// //               WhatsApp Business account.
// //             </p>
// //             {cfg.embeddedSignupAvailable ? (
// //               <button className="btn primary" onClick={start}>
// //                 Continue with Facebook
// //               </button>
// //             ) : (
// //               <Alert kind="warn">
// //                 Quick connect is not configured on this server yet. Use manual
// //                 connect below.
// //               </Alert>
// //             )}
// //           </>
// //         )}
// //         {step === "working" && (
// //           <div className="center">
// //             <Spinner />
// //             <div className="muted" style={{ marginTop: 10 }}>
// //               Waiting for Meta... keep the popup window open until it finishes.
// //             </div>
// //           </div>
// //         )}
// //         {step === "pick" && prep && (
// //           <>
// //             <b>Which number do you want to use?</b>
// //             {prep.numbers.map((n) => (
// //               <label
// //                 key={n.phoneNumberId}
// //                 className="check card"
// //                 style={{ padding: 12, opacity: n.usedByOther ? 0.5 : 1 }}
// //               >
// //                 <input
// //                   type="radio"
// //                   name="num"
// //                   disabled={n.usedByOther}
// //                   checked={pick === n.phoneNumberId}
// //                   onChange={() => setPick(n.phoneNumberId)}
// //                 />
// //                 <span>
// //                   <b>{n.displayPhone || n.phoneNumberId}</b>{" "}
// //                   {n.verifiedName && (
// //                     <span className="muted">· {n.verifiedName}</span>
// //                   )}
// //                   {n.isOnBizApp && (
// //                     <>
// //                       {" "}
// //                       <Badge v="blue">Coexistence</Badge>
// //                     </>
// //                   )}
// //                   {n.usedByOther && (
// //                     <>
// //                       {" "}
// //                       <Badge v="red">Used by another workspace</Badge>
// //                     </>
// //                   )}
// //                   {n.alreadyConnected && (
// //                     <>
// //                       {" "}
// //                       <Badge v="green">Already connected</Badge>
// //                     </>
// //                   )}
// //                 </span>
// //               </label>
// //             ))}
// //             <button
// //               className="btn primary"
// //               disabled={!pick || busy}
// //               onClick={() => (chosen?.needsPin ? setStep("pin") : complete())}
// //             >
// //               {busy ? "Connecting..." : "Continue"}
// //             </button>
// //           </>
// //         )}
// //         {step === "pin" && (
// //           <>
// //             <b>Two-step verification PIN</b>
// //             <div className="muted">
// //               Enter the 6-digit PIN for{" "}
// //               <b>{chosen?.displayPhone || "this number"}</b>. If this number
// //               never had a PIN, choose a new 6-digit one now; you will need it if
// //               you ever re-register the number.
// //             </div>
// //             <Field label="6-digit PIN">
// //               <input
// //                 inputMode="numeric"
// //                 maxLength={6}
// //                 value={pin}
// //                 autoFocus
// //                 onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
// //                 placeholder="••••••"
// //               />
// //             </Field>
// //             <button
// //               className="btn primary"
// //               disabled={pin.length !== 6 || busy}
// //               onClick={() => complete()}
// //             >
// //               {busy ? "Connecting..." : "Connect number"}
// //             </button>
// //             <div className="small muted">
// //               A wrong PIN doesn't lose your progress, just enter it again.
// //             </div>
// //           </>
// //         )}
// //         {step === "manual" && (
// //           <>
// //             <Alert kind="info">
// //               Get these from Meta Business → WhatsApp → API Setup. Use a
// //               permanent (system user) access token; it is stored encrypted and
// //               is never shown again.
// //             </Alert>
// //             <Field label="Phone number ID">
// //               <input
// //                 value={man.phoneNumberId}
// //                 onChange={(e) =>
// //                   setMan({ ...man, phoneNumberId: e.target.value.trim() })
// //                 }
// //               />
// //             </Field>
// //             <Field label="WhatsApp Business Account ID">
// //               <input
// //                 value={man.wabaId}
// //                 onChange={(e) =>
// //                   setMan({ ...man, wabaId: e.target.value.trim() })
// //                 }
// //               />
// //             </Field>
// //             <Field label="Access token">
// //               <textarea
// //                 style={{ minHeight: 70 }}
// //                 value={man.accessToken}
// //                 onChange={(e) =>
// //                   setMan({ ...man, accessToken: e.target.value })
// //                 }
// //                 autoComplete="off"
// //                 spellCheck={false}
// //               />
// //             </Field>
// //             <div className="row">
// //               <button
// //                 className="btn primary"
// //                 disabled={
// //                   busy ||
// //                   !man.phoneNumberId ||
// //                   !man.wabaId ||
// //                   man.accessToken.length < 20
// //                 }
// //                 onClick={manual}
// //               >
// //                 {busy ? "Connecting..." : "Connect"}
// //               </button>
// //               <button
// //                 className="btn"
// //                 onClick={() =>
// //                   mode === "manual" ? onClose() : setStep("start")
// //                 }
// //               >
// //                 Back
// //               </button>
// //             </div>
// //           </>
// //         )}
// //       </div>
// //     </Modal>
// //   );
// // }

// // function Check({ ok, children }) {
// //   return (
// //     <div className="row" style={{ gap: 8, alignItems: "flex-start" }}>
// //       <span style={{ color: ok ? "var(--g2)" : "var(--rd)" }}>
// //         {ok ? "✔" : "✖"}
// //       </span>
// //       <span>{children}</span>
// //     </div>
// //   );
// // }

// // function HealthModal({ number, onClose, onChanged }) {
// //   const toast = useToast();
// //   const [tab, setTab] = useState("health");
// //   const [res, setRes] = useState(null);
// //   const [busy, setBusy] = useState(true);
// //   const run = async (which) => {
// //     setBusy(true);
// //     setTab(which);
// //     try {
// //       setRes(await A.get(`/whatsapp/numbers/${number.id}/${which}`));
// //       onChanged();
// //     } catch (e) {
// //       toast.err(e);
// //     } finally {
// //       setBusy(false);
// //     }
// //   };
// //   useEffect(() => {
// //     run("health"); /* eslint-disable-next-line */
// //   }, []);
// //   const resub = async () => {
// //     setBusy(true);
// //     try {
// //       await A.post(`/whatsapp/numbers/${number.id}/resubscribe`);
// //       toast.ok("Webhook subscription refreshed.");
// //       await run("diagnostics");
// //     } catch (e) {
// //       toast.err(e);
// //       setBusy(false);
// //     }
// //   };
// //   return (
// //     <Modal
// //       title={`Check ${prettyPhone(number.displayPhone) || "number"}`}
// //       onClose={onClose}
// //       wide
// //       footer={
// //         <button className="btn" onClick={onClose}>
// //           Close
// //         </button>
// //       }
// //     >
// //       <div className="row mb">
// //         <button
// //           className={`btn sm ${tab === "health" ? "primary" : ""}`}
// //           onClick={() => run("health")}
// //         >
// //           Connection health
// //         </button>
// //         <button
// //           className={`btn sm ${tab === "diagnostics" ? "primary" : ""}`}
// //           onClick={() => run("diagnostics")}
// //         >
// //           Webhook diagnostics
// //         </button>
// //       </div>
// //       {busy && <Loading />}
// //       {!busy && res && tab === "health" && (
// //         <div className="col">
// //           <Alert kind={res.ok ? "ok" : "err"}>
// //             {res.ok
// //               ? "Everything looks healthy."
// //               : "There is a problem with this number. See the details below."}
// //           </Alert>
// //           {(res.steps || []).map((s) => (
// //             <Check key={s.key} ok={s.ok}>
// //               {s.message}
// //             </Check>
// //           ))}
// //         </div>
// //       )}
// //       {!busy && res && tab === "diagnostics" && (
// //         <div className="col">
// //           <Alert kind={res.ok ? "ok" : "warn"}>{res.summary}</Alert>
// //           <dl className="kv small">
// //             <dt>Delivery mode</dt>
// //             <dd>
// //               {res.mode === "forwarded" || !res.mode
// //                 ? "Shared webhook (events are forwarded to this app)"
// //                 : res.mode === "both"
// //                   ? "Shared webhook + direct"
// //                   : "Direct (this app's own webhook)"}
// //             </dd>
// //             {res.sharedUrl && (
// //               <>
// //                 <dt>Shared webhook</dt>
// //                 <dd className="mono" style={{ wordBreak: "break-all" }}>
// //                   {res.sharedUrl}
// //                 </dd>
// //               </>
// //             )}
// //             {res.expectedUrl && (
// //               <>
// //                 <dt>Expected URL</dt>
// //                 <dd className="mono" style={{ wordBreak: "break-all" }}>
// //                   {res.expectedUrl}
// //                 </dd>
// //               </>
// //             )}
// //             <dt>Effective URL</dt>
// //             <dd className="mono" style={{ wordBreak: "break-all" }}>
// //               {res.effectiveUrl || "-"}
// //             </dd>
// //             <dt>App subscribed</dt>
// //             <dd>{res.appSubscribed ? "Yes" : "No"}</dd>
// //           </dl>
// //           {(res.notes || []).map((n, i) => (
// //             <div key={i} className="muted small">
// //               • {n}
// //             </div>
// //           ))}
// //           <div>
// //             <button className="btn primary" onClick={resub}>
// //               Re-subscribe webhook
// //             </button>
// //           </div>
// //         </div>
// //       )}
// //     </Modal>
// //   );
// // }

// // /* ---------- connected number + setup status ---------- */
// // const PAY_URL = "https://business.facebook.com/billing_hub/payment_methods";
// // const flagKey = (id, k) => `ba:wa:${id}:${k}`;
// // const readFlag = (id, k) => {
// //   try {
// //     return localStorage.getItem(flagKey(id, k)) === "1";
// //   } catch {
// //     return false;
// //   }
// // };
// // const writeFlag = (id, k, v) => {
// //   try {
// //     v
// //       ? localStorage.setItem(flagKey(id, k), "1")
// //       : localStorage.removeItem(flagKey(id, k));
// //   } catch {
// //     /* storage blocked */
// //   }
// // };

// // function Row({ label, children }) {
// //   return (
// //     <div className="flex items-start justify-between gap-4 border-b border-ink-100 py-2.5 last:border-0">
// //       <span className="text-sm text-ink-500">{label}</span>
// //       <span className="text-right text-sm font-medium text-ink-900">
// //         {children}
// //       </span>
// //     </div>
// //   );
// // }

// // function buildSteps(n, extra, flags, mark) {
// //   const connected = !!n && n.status === "connected";
// //   const payDone =
// //     !!n && !n.paymentIssue && (n.paymentConfirmed === true || flags.payment);
// //   return [
// //     { key: "connected", ok: connected, label: "Number connected" },
// //     {
// //       key: "active",
// //       ok: connected && !n?.lastError,
// //       label: "Number active on WhatsApp",
// //       fix: n?.lastError?.message,
// //     },
// //     {
// //       key: "name",
// //       ok: connected && !!n?.verifiedName,
// //       label: "Business name approved",
// //       fix:
// //         connected &&
// //         !n?.verifiedName &&
// //         "Display name is still under review at Meta",
// //     },
// //     {
// //       key: "payment",
// //       ok: payDone,
// //       label: "Payment method added in Meta",
// //       fix: n?.paymentIssue
// //         ? "Meta reports a payment problem. Fix it in Meta Business Manager."
// //         : !payDone &&
// //           connected &&
// //           "Meta needs a card to send campaigns. Add one, then press Mark done.",
// //       actions:
// //         !payDone && connected
// //           ? [
// //               { label: "Add card", href: PAY_URL },
// //               { label: "Mark done", onClick: () => mark("payment", true) },
// //             ]
// //           : payDone && flags.payment && n?.paymentConfirmed !== true
// //             ? [{ label: "Undo", onClick: () => mark("payment", false) }]
// //             : null,
// //     },
// //     {
// //       key: "replies",
// //       ok: connected && n?.webhookSubscribed !== false && extra.hasConversations,
// //       label: "Customer replies reach this app",
// //       fix:
// //         connected &&
// //         (n?.webhookSubscribed === false
// //           ? "Press Check connection, then Re-subscribe."
// //           : !extra.hasConversations &&
// //             "No customer message received yet. Send a message to your number from another phone."),
// //     },
// //     {
// //       key: "template",
// //       ok: connected && extra.hasTemplate,
// //       label: "Message template approved",
// //       fix:
// //         connected &&
// //         !extra.hasTemplate &&
// //         "No approved template yet. Campaigns need one.",
// //       actions:
// //         connected && !extra.hasTemplate
// //           ? [{ label: "Templates", to: "/templates" }]
// //           : null,
// //     },
// //     {
// //       key: "twoway",
// //       ok: connected && flags.twoway,
// //       label: "Two-way chat tested",
// //       fix:
// //         connected &&
// //         !flags.twoway &&
// //         "Message your number from another phone, then reply from the Inbox.",
// //       actions:
// //         connected && !flags.twoway
// //           ? [
// //               { label: "Open inbox", to: "/inbox" },
// //               { label: "Mark done", onClick: () => mark("twoway", true) },
// //             ]
// //           : null,
// //     },
// //   ];
// // }

// // function StepList({ steps }) {
// //   const done = steps.filter((s) => s.ok).length;
// //   const allOk = done === steps.length;
// //   return (
// //     <div className="card">
// //       <div className="flex items-center justify-between">
// //         <h3 className="text-base font-bold text-ink-900">Setup status</h3>
// //         <span
// //           className={`text-xs font-semibold ${allOk ? "text-emerald-600" : "text-amber-600"}`}
// //         >
// //           {done} of {steps.length} done
// //         </span>
// //       </div>
// //       <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
// //         <div
// //           className={`h-full rounded-full ${allOk ? "bg-emerald-500" : "bg-amber-400"}`}
// //           style={{ width: `${(done / steps.length) * 100}%` }}
// //         />
// //       </div>
// //       <ul className="mt-3 divide-y divide-ink-100">
// //         {steps.map((s) => (
// //           <li key={s.key} className="flex items-start gap-2.5 py-2.5">
// //             {s.ok ? (
// //               <CheckCircle2
// //                 size={18}
// //                 className="mt-0.5 shrink-0 text-emerald-500"
// //               />
// //             ) : (
// //               <XCircle size={18} className="mt-0.5 shrink-0 text-ink-300" />
// //             )}
// //             <div className="min-w-0 flex-1">
// //               <p
// //                 className={`text-sm ${s.ok ? "text-ink-900" : "font-medium text-ink-700"}`}
// //               >
// //                 {s.label}
// //               </p>
// //               {!s.ok && s.fix ? (
// //                 <p className="text-xs text-ink-500">{s.fix}</p>
// //               ) : null}
// //             </div>
// //             <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
// //               {(s.actions || []).map((a) =>
// //                 a.href ? (
// //                   <a
// //                     key={a.label}
// //                     className="text-brand-600"
// //                     href={a.href}
// //                     target="_blank"
// //                     rel="noreferrer"
// //                   >
// //                     {a.label}
// //                   </a>
// //                 ) : a.to ? (
// //                   <Link key={a.label} className="text-brand-600" to={a.to}>
// //                     {a.label}
// //                   </Link>
// //                 ) : (
// //                   <button
// //                     key={a.label}
// //                     type="button"
// //                     className="text-ink-500 hover:text-ink-900"
// //                     onClick={a.onClick}
// //                   >
// //                     {a.label}
// //                   </button>
// //                 ),
// //               )}
// //             </div>
// //           </li>
// //         ))}
// //       </ul>
// //     </div>
// //   );
// // }

// // function ConnectOption({ icon: Icon, title, sub, onClick, disabled }) {
// //   return (
// //     <button
// //       type="button"
// //       disabled={disabled}
// //       onClick={onClick}
// //       className="flex w-full items-center gap-3 rounded-xl border border-ink-200 bg-white p-3 text-left transition hover:border-brand-400 hover:bg-brand-50 disabled:opacity-60"
// //     >
// //       <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
// //         <Icon size={18} />
// //       </span>
// //       <span className="min-w-0 flex-1">
// //         <span className="block text-sm font-semibold text-ink-900">
// //           {title}
// //         </span>
// //         <span className="block text-xs text-ink-500">{sub}</span>
// //       </span>
// //       <ChevronRight size={16} className="text-ink-400" />
// //     </button>
// //   );
// // }

// // function ConnectCard({ isOwner, ready, onPick }) {
// //   return (
// //     <div className="card">
// //       <div className="flex items-center justify-between">
// //         <h3 className="text-base font-bold text-ink-900">WhatsApp number</h3>
// //         <span className="badge">Not connected</span>
// //       </div>
// //       {!isOwner ? (
// //         <p className="mt-3 text-sm text-ink-500">
// //           Only the workspace owner can connect a number.
// //         </p>
// //       ) : (
// //         <div className="col mt-3">
// //           <ConnectOption
// //             icon={Smartphone}
// //             title="I use the WhatsApp Business app"
// //             sub="Keep chatting on your phone. Recommended."
// //             disabled={!ready}
// //             onClick={() => onPick("coexistence")}
// //           />
// //           <ConnectOption
// //             icon={KeyRound}
// //             title="New number for this app only"
// //             sub="Needs a 6-digit PIN you choose."
// //             disabled={!ready}
// //             onClick={() => onPick("new")}
// //           />
// //           <button
// //             type="button"
// //             className="self-start text-xs font-semibold text-ink-500 hover:text-ink-900"
// //             disabled={!ready}
// //             onClick={() => onPick("manual")}
// //           >
// //             Manual setup (advanced)
// //           </button>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // function NumberCard({ n, isOwner, onCheck, onDefault, onSync, onDelete }) {
// //   return (
// //     <div className="card">
// //       <div className="flex flex-wrap items-center justify-between gap-2">
// //         <div className="flex items-center gap-3">
// //           <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
// //             <Phone size={20} />
// //           </span>
// //           <div>
// //             <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
// //               Connected WhatsApp number
// //             </p>
// //             <p className="font-display text-2xl font-bold text-ink-900">
// //               {prettyPhone(n.displayPhone) || n.phoneNumberId}
// //             </p>
// //           </div>
// //         </div>
// //         <div className="row" style={{ gap: 6 }}>
// //           <Badge v={n.status} />
// //           {n.isDefault && <Badge v="blue">Default</Badge>}
// //           {n.sendPaused && <Badge v="red">Sending paused</Badge>}
// //         </div>
// //       </div>
// //       <div className="mt-4">
// //         <Row label="Business name">{n.verifiedName || "-"}</Row>
// //         <Row label="Quality rating">
// //           {n.quality ? <Badge v={n.quality}>{n.quality}</Badge> : "-"}
// //         </Row>
// //         <Row label="Daily sending limit">
// //           {n.dailyLimit
// //             ? `${Number(n.dailyLimit).toLocaleString("en-IN")} customers / day`
// //             : "-"}
// //         </Row>
// //         <Row label="Connected via">
// //           {n.isCoexistence
// //             ? "WhatsApp Business app (Coexistence)"
// //             : n.connectionMethod === "manual"
// //               ? "Manual (access token)"
// //               : "Facebook (Embedded Signup)"}
// //         </Row>
// //         <Row label="Connected on">{fmtDate(n.connectedAt)}</Row>
// //         <Row label="Phone number ID">
// //           <span className="mono text-xs">{n.phoneNumberId}</span>
// //         </Row>
// //       </div>
// //       <div className="row mt-4">
// //         <button className="btn sm" onClick={() => onCheck(n)}>
// //           <RefreshCw size={13} /> Check connection
// //         </button>
// //         {isOwner && !n.isDefault && (
// //           <button className="btn sm" onClick={() => onDefault(n)}>
// //             Make default
// //           </button>
// //         )}
// //         {isOwner && n.isCoexistence && (
// //           <button className="btn sm" onClick={() => onSync(n)}>
// //             Sync chats
// //           </button>
// //         )}
// //         {isOwner && (
// //           <button className="btn sm danger" onClick={() => onDelete(n)}>
// //             Disconnect
// //           </button>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }

// // export default function WhatsApp() {
// //   const { isOwner, loadMe } = useAuth();
// //   const toast = useToast();
// //   const cfg = useLoad(() => A.get("/whatsapp/config"), []);
// //   const nums = useLoad(() => A.get("/whatsapp/numbers"), []);
// //   const tpl = useLoad(
// //     () =>
// //       A.get("/templates", { status: "APPROVED", limit: 1 }).catch(() => ({
// //         items: [],
// //       })),
// //     [],
// //   );
// //   const convs = useLoad(
// //     () =>
// //       A.get("/inbox/conversations", { page: 1, limit: 1 }).catch(() => ({
// //         items: [],
// //       })),
// //     [],
// //   );
// //   const [connect, setConnect] = useState(null); // null | "coexistence" | "new" | "manual"
// //   const [check, setCheck] = useState(null);
// //   const [del, setDel] = useState(null);
// //   const [tick, setTick] = useState(0);
// //   const refresh = () => {
// //     nums.reload(true);
// //     tpl.reload(true);
// //     convs.reload(true);
// //     loadMe().catch(() => {});
// //   };

// //   const items = nums.data?.items || [];
// //   const n = items.find((x) => x.isDefault) || items[0];
// //   const extra = {
// //     hasTemplate: (tpl.data?.items?.length || 0) > 0,
// //     hasConversations:
// //       (convs.data?.items?.length ||
// //         convs.data?.conversations?.length ||
// //         convs.data?.total ||
// //         0) > 0,
// //   };
// //   const flags = n
// //     ? { payment: readFlag(n.id, "payment"), twoway: readFlag(n.id, "twoway") }
// //     : {};
// //   const mark = (k, v) => {
// //     writeFlag(n.id, k, v);
// //     setTick(tick + 1);
// //   };
// //   const steps = buildSteps(n, extra, flags, mark);

// //   const makeDefault = async (x) => {
// //     try {
// //       await A.post(`/whatsapp/numbers/${x.id}/default`);
// //       toast.ok("Default number updated.");
// //       refresh();
// //     } catch (e) {
// //       toast.err(e);
// //     }
// //   };
// //   const sync = async (x) => {
// //     try {
// //       await A.post(`/whatsapp/numbers/${x.id}/coexistence-sync`);
// //       toast.ok(
// //         "Sync requested. Contacts and chat history will arrive shortly.",
// //       );
// //     } catch (e) {
// //       toast.err(e);
// //     }
// //   };

// //   return (
// //     <>
// //       <PageHead
// //         title="WhatsApp"
// //         sub="The WhatsApp Business number your campaigns and AI replies are sent from."
// //       >
// //         <button className="btn" onClick={refresh}>
// //           <RefreshCw size={14} /> Refresh
// //         </button>
// //         {isOwner && n && (
// //           <button
// //             className="btn primary"
// //             disabled={!cfg.data}
// //             onClick={() => setConnect("new")}
// //           >
// //             + Add number
// //           </button>
// //         )}
// //       </PageHead>
// //       <ErrorBox error={nums.error} retry={nums.reload} />
// //       {nums.loading && !nums.data && <Loading />}
// //       {nums.data && (
// //         <div className="col" style={{ gap: 16 }}>
// //           {n?.lastError && (
// //             <Alert kind="err">
// //               <b>Needs attention:</b> {n.lastError.message}
// //               {n.lastError.reconnectRequired &&
// //                 " Please reconnect this number."}
// //             </Alert>
// //           )}
// //           {n?.sendPaused && n.sendPausedReason && (
// //             <Alert kind="warn">{n.sendPausedReason}</Alert>
// //           )}
// //           {n?.paymentIssue && (
// //             <Alert kind="warn">
// //               Meta reports a payment-method problem on your WhatsApp Business
// //               account. Fix it in Meta Business Manager so messages can be sent.
// //             </Alert>
// //           )}
// //           <div className="grid g2" style={{ alignItems: "start" }}>
// //             <div className="col">
// //               {n ? (
// //                 <NumberCard
// //                   n={n}
// //                   isOwner={isOwner}
// //                   onCheck={setCheck}
// //                   onDefault={makeDefault}
// //                   onSync={sync}
// //                   onDelete={setDel}
// //                 />
// //               ) : (
// //                 <ConnectCard
// //                   isOwner={isOwner}
// //                   ready={!!cfg.data}
// //                   onPick={setConnect}
// //                 />
// //               )}
// //               {items
// //                 .filter((x) => x.id !== n?.id)
// //                 .map((x) => (
// //                   <NumberCard
// //                     key={x.id}
// //                     n={x}
// //                     isOwner={isOwner}
// //                     onCheck={setCheck}
// //                     onDefault={makeDefault}
// //                     onSync={sync}
// //                     onDelete={setDel}
// //                   />
// //                 ))}
// //             </div>
// //             <StepList steps={steps} />
// //           </div>
// //         </div>
// //       )}
// //       {connect && cfg.data && (
// //         <ConnectModal
// //           cfg={cfg.data}
// //           mode={connect}
// //           onClose={() => setConnect(null)}
// //           onDone={() => {
// //             setConnect(null);
// //             refresh();
// //           }}
// //         />
// //       )}
// //       {check && (
// //         <HealthModal
// //           number={check}
// //           onClose={() => setCheck(null)}
// //           onChanged={() => nums.reload(true)}
// //         />
// //       )}
// //       {del && (
// //         <Confirm
// //           danger
// //           title="Disconnect this number?"
// //           confirmText="Disconnect"
// //           message={
// //             <>
// //               Campaigns and the AI will stop for{" "}
// //               <b>{prettyPhone(del.displayPhone)}</b>. Your contacts and chat
// //               history are kept. You can reconnect later.
// //             </>
// //           }
// //           onClose={() => setDel(null)}
// //           onConfirm={async () => {
// //             await A.del(`/whatsapp/numbers/${del.id}`);
// //             toast.ok("Disconnected.");
// //             refresh();
// //           }}
// //         />
// //       )}
// //     </>
// //   );
// // }

// import { useEffect, useRef, useState } from "react";
// import { A } from "../api.js";
// import { useAuth } from "../auth.jsx";
// import {
//   Alert,
//   Badge,
//   Confirm,
//   ErrorBox,
//   Field,
//   Loading,
//   Modal,
//   PageHead,
//   Spinner,
//   useLoad,
//   useToast,
// } from "../ui.jsx";
// import { Link } from "react-router-dom";
// import {
//   CheckCircle2,
//   XCircle,
//   RefreshCw,
//   Phone,
//   Smartphone,
//   KeyRound,
//   ChevronRight,
// } from "lucide-react";
// import { fmtDate, prettyPhone } from "../util.js";

// /* ---------- Meta Embedded Signup (Facebook JS SDK) ---------- */
// function loadFbSdk(appId, version) {
//   return new Promise((resolve, reject) => {
//     if (window.FB) {
//       resolve(window.FB);
//       return;
//     }
//     window.fbAsyncInit = () => {
//       window.FB.init({
//         appId,
//         autoLogAppEvents: true,
//         xfbml: false,
//         version: version || "v23.0",
//       });
//       resolve(window.FB);
//     };
//     const s = document.createElement("script");
//     s.src = "https://connect.facebook.net/en_US/sdk.js";
//     s.async = true;
//     s.defer = true;
//     s.crossOrigin = "anonymous";
//     s.onerror = () =>
//       reject(
//         new Error(
//           "Could not load Facebook's login script. Disable ad-blockers for this page and try again.",
//         ),
//       );
//     document.body.appendChild(s);
//   });
// }

// function ConnectModal({ cfg, mode = "coexistence", onClose, onDone }) {
//   const toast = useToast();
//   const [step, setStep] = useState(mode === "manual" ? "manual" : "start"); // start | working | pick | pin | manual
//   const [err, setErr] = useState("");
//   const [prep, setPrep] = useState(null);
//   const [pick, setPick] = useState("");
//   const [pin, setPin] = useState("");
//   const [busy, setBusy] = useState(false);
//   const [man, setMan] = useState({
//     phoneNumberId: "",
//     wabaId: "",
//     accessToken: "",
//   });
//   const sessionRef = useRef({}); // { phone_number_id, waba_id } from the popup's postMessage

//   useEffect(() => {
//     const h = (ev) => {
//       if (!/(^|\.)facebook\.com$/.test(new URL(ev.origin).hostname)) return;
//       try {
//         const d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
//         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "FINISH")
//           sessionRef.current = {
//             phoneNumberId: d.data?.phone_number_id,
//             wabaId: d.data?.waba_id,
//           };
//         if (d?.type === "WA_EMBEDDED_SIGNUP" && d.event === "CANCEL")
//           setErr(
//             "You closed the Meta window before finishing. You can start again anytime.",
//           );
//       } catch {
//         /* not ours */
//       }
//     };
//     window.addEventListener("message", h);
//     return () => window.removeEventListener("message", h);
//   }, []);

//   const start = async () => {
//     setErr("");
//     setStep("working");
//     try {
//       const FB = await loadFbSdk(cfg.appId, cfg.apiVersion);
//       const resp = await new Promise((resolve) => {
//         FB.login((r) => resolve(r), {
//           config_id: cfg.configId,
//           response_type: "code",
//           override_default_response_type: true,
//           extras: {
//             setup: {},
//             featureType:
//               mode === "coexistence" ? "whatsapp_business_app_onboarding" : "",
//             sessionInfoVersion: "3",
//           },
//         });
//       });
//       const code = resp?.authResponse?.code;
//       if (!code) {
//         setErr("Connection was cancelled. Nothing was changed.");
//         setStep("start");
//         return;
//       }
//       await new Promise((r) => setTimeout(r, 600)); // let the FINISH postMessage arrive
//       const data = await A.post("/whatsapp/connect/prepare", {
//         code,
//         ...(sessionRef.current.wabaId
//           ? { wabaId: sessionRef.current.wabaId }
//           : {}),
//         ...(sessionRef.current.phoneNumberId
//           ? { phoneNumberId: sessionRef.current.phoneNumberId }
//           : {}),
//       });
//       setPrep(data);
//       const usable = data.numbers.filter((n) => !n.usedByOther);
//       const pre =
//         usable.find(
//           (n) => n.phoneNumberId === sessionRef.current.phoneNumberId,
//         ) || usable[0];
//       setPick(pre?.phoneNumberId || "");
//       if (!usable.length) {
//         setErr(
//           "All numbers on this WhatsApp account are already connected to another workspace.",
//         );
//         setStep("start");
//         return;
//       }
//       if (usable.length === 1 || data.needsNumberSelection === false) {
//         if (pre && !pre.needsPin) await complete(data, pre.phoneNumberId, "");
//         else setStep("pin");
//       } else setStep("pick");
//     } catch (e) {
//       setErr(e.message);
//       setStep("start");
//     }
//   };

//   const complete = async (data = prep, phoneNumberId = pick, pinVal = pin) => {
//     setBusy(true);
//     setErr("");
//     try {
//       await A.post("/whatsapp/connect/complete", {
//         attemptId: data.attemptId,
//         phoneNumberId,
//         ...(pinVal ? { pin: pinVal } : {}),
//       });
//       toast.ok("WhatsApp connected.");
//       onDone();
//     } catch (e) {
//       // PIN problems keep the attempt alive: the user can retry without redoing the Meta popup
//       setErr(e.message);
//       setStep("pin");
//     } finally {
//       setBusy(false);
//     }
//   };

//   const chosen = prep?.numbers?.find((n) => n.phoneNumberId === pick);
//   const manual = async () => {
//     setBusy(true);
//     setErr("");
//     try {
//       await A.post("/whatsapp/connect/manual", man);
//       toast.ok("WhatsApp connected.");
//       onDone();
//     } catch (e) {
//       setErr(e.message);
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <Modal
//       title={
//         mode === "manual"
//           ? "Manual setup (advanced)"
//           : mode === "coexistence"
//             ? "Connect WhatsApp Business app"
//             : "Connect a new number"
//       }
//       onClose={onClose}
//       locked={step === "working" || busy}
//     >
//       <div className="col">
//         {err && <Alert kind="err">{err}</Alert>}
//         {step === "start" && (
//           <>
//             <p style={{ margin: 0 }}>
//               {mode === "coexistence" ? (
//                 <>
//                   You'll log in with Facebook and link the number you already
//                   use in the <b>WhatsApp Business app</b>. You keep chatting on
//                   your phone, and campaigns and AI replies run from here.
//                 </>
//               ) : (
//                 <>
//                   You'll log in with Facebook, pick or create your WhatsApp
//                   Business account and verify a <b>new number</b>. This number
//                   will work only with this app, and you choose a 6-digit PIN for
//                   it.
//                 </>
//               )}{" "}
//               The number stays <b>yours</b>: messages are sent from your own
//               WhatsApp Business account.
//             </p>
//             {cfg.embeddedSignupAvailable ? (
//               <button className="btn primary" onClick={start}>
//                 Continue with Facebook
//               </button>
//             ) : (
//               <Alert kind="warn">
//                 Quick connect is not configured on this server yet. Use manual
//                 connect below.
//               </Alert>
//             )}
//           </>
//         )}
//         {step === "working" && (
//           <div className="center">
//             <Spinner />
//             <div className="muted" style={{ marginTop: 10 }}>
//               Waiting for Meta... keep the popup window open until it finishes.
//             </div>
//           </div>
//         )}
//         {step === "pick" && prep && (
//           <>
//             <b>Which number do you want to use?</b>
//             {prep.numbers.map((n) => (
//               <label
//                 key={n.phoneNumberId}
//                 className="check card"
//                 style={{ padding: 12, opacity: n.usedByOther ? 0.5 : 1 }}
//               >
//                 <input
//                   type="radio"
//                   name="num"
//                   disabled={n.usedByOther}
//                   checked={pick === n.phoneNumberId}
//                   onChange={() => setPick(n.phoneNumberId)}
//                 />
//                 <span>
//                   <b>{n.displayPhone || n.phoneNumberId}</b>{" "}
//                   {n.verifiedName && (
//                     <span className="muted">· {n.verifiedName}</span>
//                   )}
//                   {n.isOnBizApp && (
//                     <>
//                       {" "}
//                       <Badge v="blue">Coexistence</Badge>
//                     </>
//                   )}
//                   {n.usedByOther && (
//                     <>
//                       {" "}
//                       <Badge v="red">Used by another workspace</Badge>
//                     </>
//                   )}
//                   {n.alreadyConnected && (
//                     <>
//                       {" "}
//                       <Badge v="green">Already connected</Badge>
//                     </>
//                   )}
//                 </span>
//               </label>
//             ))}
//             <button
//               className="btn primary"
//               disabled={!pick || busy}
//               onClick={() => (chosen?.needsPin ? setStep("pin") : complete())}
//             >
//               {busy ? "Connecting..." : "Continue"}
//             </button>
//           </>
//         )}
//         {step === "pin" && (
//           <>
//             <b>Two-step verification PIN</b>
//             <div className="muted">
//               Enter the 6-digit PIN for{" "}
//               <b>{chosen?.displayPhone || "this number"}</b>. If this number
//               never had a PIN, choose a new 6-digit one now; you will need it if
//               you ever re-register the number.
//             </div>
//             <Field label="6-digit PIN">
//               <input
//                 inputMode="numeric"
//                 maxLength={6}
//                 value={pin}
//                 autoFocus
//                 onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
//                 placeholder="••••••"
//               />
//             </Field>
//             <button
//               className="btn primary"
//               disabled={pin.length !== 6 || busy}
//               onClick={() => complete()}
//             >
//               {busy ? "Connecting..." : "Connect number"}
//             </button>
//             <div className="small muted">
//               A wrong PIN doesn't lose your progress, just enter it again.
//             </div>
//           </>
//         )}
//         {step === "manual" && (
//           <>
//             <Alert kind="info">
//               Get these from Meta Business → WhatsApp → API Setup. Use a
//               permanent (system user) access token; it is stored encrypted and
//               is never shown again.
//             </Alert>
//             <Field label="Phone number ID">
//               <input
//                 value={man.phoneNumberId}
//                 onChange={(e) =>
//                   setMan({ ...man, phoneNumberId: e.target.value.trim() })
//                 }
//               />
//             </Field>
//             <Field label="WhatsApp Business Account ID">
//               <input
//                 value={man.wabaId}
//                 onChange={(e) =>
//                   setMan({ ...man, wabaId: e.target.value.trim() })
//                 }
//               />
//             </Field>
//             <Field label="Access token">
//               <textarea
//                 style={{ minHeight: 70 }}
//                 value={man.accessToken}
//                 onChange={(e) =>
//                   setMan({ ...man, accessToken: e.target.value })
//                 }
//                 autoComplete="off"
//                 spellCheck={false}
//               />
//             </Field>
//             <div className="row">
//               <button
//                 className="btn primary"
//                 disabled={
//                   busy ||
//                   !man.phoneNumberId ||
//                   !man.wabaId ||
//                   man.accessToken.length < 20
//                 }
//                 onClick={manual}
//               >
//                 {busy ? "Connecting..." : "Connect"}
//               </button>
//               <button
//                 className="btn"
//                 onClick={() =>
//                   mode === "manual" ? onClose() : setStep("start")
//                 }
//               >
//                 Back
//               </button>
//             </div>
//           </>
//         )}
//       </div>
//     </Modal>
//   );
// }

// function Check({ ok, children }) {
//   return (
//     <div className="row" style={{ gap: 8, alignItems: "flex-start" }}>
//       <span style={{ color: ok ? "var(--g2)" : "var(--rd)" }}>
//         {ok ? "✔" : "✖"}
//       </span>
//       <span>{children}</span>
//     </div>
//   );
// }

// function HealthModal({ number, onClose, onChanged }) {
//   const toast = useToast();
//   const [tab, setTab] = useState("health");
//   const [res, setRes] = useState(null);
//   const [busy, setBusy] = useState(true);
//   const run = async (which) => {
//     setBusy(true);
//     setTab(which);
//     try {
//       setRes(await A.get(`/whatsapp/numbers/${number.id}/${which}`));
//       onChanged();
//     } catch (e) {
//       toast.err(e);
//     } finally {
//       setBusy(false);
//     }
//   };
//   useEffect(() => {
//     run("health"); /* eslint-disable-next-line */
//   }, []);
//   const resub = async () => {
//     setBusy(true);
//     try {
//       await A.post(`/whatsapp/numbers/${number.id}/resubscribe`);
//       toast.ok("Webhook subscription refreshed.");
//       await run("diagnostics");
//     } catch (e) {
//       toast.err(e);
//       setBusy(false);
//     }
//   };
//   return (
//     <Modal
//       title={`Check ${prettyPhone(number.displayPhone) || "number"}`}
//       onClose={onClose}
//       wide
//       footer={
//         <button className="btn" onClick={onClose}>
//           Close
//         </button>
//       }
//     >
//       <div className="row mb">
//         <button
//           className={`btn sm ${tab === "health" ? "primary" : ""}`}
//           onClick={() => run("health")}
//         >
//           Connection health
//         </button>
//         <button
//           className={`btn sm ${tab === "diagnostics" ? "primary" : ""}`}
//           onClick={() => run("diagnostics")}
//         >
//           Webhook diagnostics
//         </button>
//       </div>
//       {busy && <Loading />}
//       {!busy && res && tab === "health" && (
//         <div className="col">
//           <Alert kind={res.ok ? "ok" : "err"}>
//             {res.ok
//               ? "Everything looks healthy."
//               : "There is a problem with this number. See the details below."}
//           </Alert>
//           {(res.steps || []).map((s) => (
//             <Check key={s.key} ok={s.ok}>
//               {s.message}
//             </Check>
//           ))}
//         </div>
//       )}
//       {!busy && res && tab === "diagnostics" && (
//         <div className="col">
//           <Alert kind={res.ok ? "ok" : "warn"}>{res.summary}</Alert>
//           <dl className="kv small">
//             <dt>Delivery mode</dt>
//             <dd>
//               {res.mode === "forwarded" || !res.mode
//                 ? "Shared webhook (events are forwarded to this app)"
//                 : res.mode === "both"
//                   ? "Shared webhook + direct"
//                   : "Direct (this app's own webhook)"}
//             </dd>
//             {res.sharedUrl && (
//               <>
//                 <dt>Shared webhook</dt>
//                 <dd className="mono" style={{ wordBreak: "break-all" }}>
//                   {res.sharedUrl}
//                 </dd>
//               </>
//             )}
//             {res.expectedUrl && (
//               <>
//                 <dt>Expected URL</dt>
//                 <dd className="mono" style={{ wordBreak: "break-all" }}>
//                   {res.expectedUrl}
//                 </dd>
//               </>
//             )}
//             <dt>Effective URL</dt>
//             <dd className="mono" style={{ wordBreak: "break-all" }}>
//               {res.effectiveUrl || "-"}
//             </dd>
//             <dt>App subscribed</dt>
//             <dd>{res.appSubscribed ? "Yes" : "No"}</dd>
//           </dl>
//           {(res.notes || []).map((n, i) => (
//             <div key={i} className="muted small">
//               • {n}
//             </div>
//           ))}
//           <div>
//             <button className="btn primary" onClick={resub}>
//               Re-subscribe webhook
//             </button>
//           </div>
//         </div>
//       )}
//     </Modal>
//   );
// }

// /* ---------- connected number + setup status ---------- */
// const PAY_URL = "https://business.facebook.com/billing_hub/payment_methods";
// const flagKey = (id, k) => `ba:wa:${id}:${k}`;
// const readFlag = (id, k) => {
//   try {
//     return localStorage.getItem(flagKey(id, k)) === "1";
//   } catch {
//     return false;
//   }
// };
// const writeFlag = (id, k, v) => {
//   try {
//     v
//       ? localStorage.setItem(flagKey(id, k), "1")
//       : localStorage.removeItem(flagKey(id, k));
//   } catch {
//     /* storage blocked */
//   }
// };

// function Row({ label, children }) {
//   return (
//     <div className="flex items-start justify-between gap-4 border-b border-ink-100 py-2.5 last:border-0">
//       <span className="text-sm text-ink-500">{label}</span>
//       <span className="text-right text-sm font-medium text-ink-900">
//         {children}
//       </span>
//     </div>
//   );
// }

// function buildSteps(n, extra, flags, mark) {
//   const connected = !!n && n.status === "connected";
//   const payDone =
//     !!n && !n.paymentIssue && (n.paymentConfirmed === true || flags.payment);
//   return [
//     { key: "connected", ok: connected, label: "Number connected" },
//     {
//       key: "active",
//       ok: connected && !n?.lastError,
//       label: "Number active on WhatsApp",
//       fix: n?.lastError?.message,
//     },
//     {
//       key: "name",
//       ok: connected && !!n?.verifiedName,
//       label: "Business name approved",
//       fix:
//         connected &&
//         !n?.verifiedName &&
//         "Display name is still under review at Meta",
//     },
//     {
//       key: "payment",
//       ok: payDone,
//       label: "Payment method added in Meta",
//       fix: n?.paymentIssue
//         ? "Meta reports a payment problem. Fix it in Meta Business Manager."
//         : !payDone &&
//           connected &&
//           "Meta needs a card to send campaigns. Add one, then press Mark done.",
//       actions:
//         !payDone && connected
//           ? [
//               { label: "Add card", href: PAY_URL },
//               { label: "Mark done", onClick: () => mark("payment", true) },
//             ]
//           : payDone && flags.payment && n?.paymentConfirmed !== true
//             ? [{ label: "Undo", onClick: () => mark("payment", false) }]
//             : null,
//     },
//     {
//       key: "replies",
//       ok: connected && n?.webhookSubscribed !== false && extra.hasConversations,
//       label: "Customer replies reach this app",
//       fix:
//         connected &&
//         (n?.webhookSubscribed === false
//           ? "Press Check connection, then Re-subscribe."
//           : !extra.hasConversations &&
//             "No customer message received yet. Send a message to your number from another phone."),
//     },
//     {
//       key: "template",
//       ok: connected && extra.hasTemplate,
//       label: "Message template approved",
//       fix:
//         connected &&
//         !extra.hasTemplate &&
//         "No approved template yet. Campaigns need one.",
//       actions:
//         connected && !extra.hasTemplate
//           ? [{ label: "Templates", to: "/templates" }]
//           : null,
//     },
//     {
//       key: "twoway",
//       ok: connected && flags.twoway,
//       label: "Two-way chat tested",
//       fix:
//         connected &&
//         !flags.twoway &&
//         "Message your number from another phone, then reply from the Inbox.",
//       actions:
//         connected && !flags.twoway
//           ? [
//               { label: "Open inbox", to: "/inbox" },
//               { label: "Mark done", onClick: () => mark("twoway", true) },
//             ]
//           : null,
//     },
//   ];
// }

// function StepList({ steps }) {
//   const done = steps.filter((s) => s.ok).length;
//   const allOk = done === steps.length;
//   return (
//     <div className="card">
//       <div className="flex items-center justify-between">
//         <h3 className="text-base font-bold text-ink-900">Setup status</h3>
//         <span
//           className={`text-xs font-semibold ${allOk ? "text-emerald-600" : "text-amber-600"}`}
//         >
//           {done} of {steps.length} done
//         </span>
//       </div>
//       <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
//         <div
//           className={`h-full rounded-full ${allOk ? "bg-emerald-500" : "bg-amber-400"}`}
//           style={{ width: `${(done / steps.length) * 100}%` }}
//         />
//       </div>
//       <ul className="mt-3 divide-y divide-ink-100">
//         {steps.map((s) => (
//           <li key={s.key} className="flex items-start gap-2.5 py-2.5">
//             {s.ok ? (
//               <CheckCircle2
//                 size={18}
//                 className="mt-0.5 shrink-0 text-emerald-500"
//               />
//             ) : (
//               <XCircle size={18} className="mt-0.5 shrink-0 text-ink-300" />
//             )}
//             <div className="min-w-0 flex-1">
//               <p
//                 className={`text-sm ${s.ok ? "text-ink-900" : "font-medium text-ink-700"}`}
//               >
//                 {s.label}
//               </p>
//               {!s.ok && s.fix ? (
//                 <p className="text-xs text-ink-500">{s.fix}</p>
//               ) : null}
//             </div>
//             <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
//               {(s.actions || []).map((a) =>
//                 a.href ? (
//                   <a
//                     key={a.label}
//                     className="text-brand-600"
//                     href={a.href}
//                     target="_blank"
//                     rel="noreferrer"
//                   >
//                     {a.label}
//                   </a>
//                 ) : a.to ? (
//                   <Link key={a.label} className="text-brand-600" to={a.to}>
//                     {a.label}
//                   </Link>
//                 ) : (
//                   <button
//                     key={a.label}
//                     type="button"
//                     className="text-ink-500 hover:text-ink-900"
//                     onClick={a.onClick}
//                   >
//                     {a.label}
//                   </button>
//                 ),
//               )}
//             </div>
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }

// function ConnectOption({ icon: Icon, title, sub, onClick, disabled }) {
//   return (
//     <button
//       type="button"
//       disabled={disabled}
//       onClick={onClick}
//       className="flex w-full items-center gap-3 rounded-xl border border-ink-200 bg-white p-3 text-left transition hover:border-brand-400 hover:bg-brand-50 disabled:opacity-60"
//     >
//       <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
//         <Icon size={18} />
//       </span>
//       <span className="min-w-0 flex-1">
//         <span className="block text-sm font-semibold text-ink-900">
//           {title}
//         </span>
//         <span className="block text-xs text-ink-500">{sub}</span>
//       </span>
//       <ChevronRight size={16} className="text-ink-400" />
//     </button>
//   );
// }

// function ConnectCard({ isOwner, ready, onPick }) {
//   return (
//     <div className="card">
//       <div className="flex items-center justify-between">
//         <h3 className="text-base font-bold text-ink-900">WhatsApp number</h3>
//         <span className="badge">Not connected</span>
//       </div>
//       {!isOwner ? (
//         <p className="mt-3 text-sm text-ink-500">
//           Only the workspace owner can connect a number.
//         </p>
//       ) : (
//         <div className="col mt-3">
//           <ConnectOption
//             icon={Smartphone}
//             title="I use the WhatsApp Business app"
//             sub="Keep chatting on your phone. Recommended."
//             disabled={!ready}
//             onClick={() => onPick("coexistence")}
//           />
//           <ConnectOption
//             icon={KeyRound}
//             title="New number for this app only"
//             sub="Needs a 6-digit PIN you choose."
//             disabled={!ready}
//             onClick={() => onPick("new")}
//           />
//           <button
//             type="button"
//             className="self-start text-xs font-semibold text-ink-500 hover:text-ink-900"
//             disabled={!ready}
//             onClick={() => onPick("manual")}
//           >
//             Manual setup (advanced)
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// function NumberCard({ n, isOwner, onCheck, onDefault, onSync, onDelete }) {
//   return (
//     <div className="card">
//       <div className="flex flex-wrap items-center justify-between gap-2">
//         <div className="flex items-center gap-3">
//           <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
//             <Phone size={20} />
//           </span>
//           <div>
//             <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
//               Connected WhatsApp number
//             </p>
//             <p className="font-display text-2xl font-bold text-ink-900">
//               {prettyPhone(n.displayPhone) || n.phoneNumberId}
//             </p>
//           </div>
//         </div>
//         <div className="row" style={{ gap: 6 }}>
//           <Badge v={n.status} />
//           {n.isDefault && <Badge v="blue">Default</Badge>}
//           {n.sendPaused && <Badge v="red">Sending paused</Badge>}
//         </div>
//       </div>
//       <div className="mt-4">
//         <Row label="Business name">{n.verifiedName || "-"}</Row>
//         <Row label="Quality rating">
//           {n.quality ? <Badge v={n.quality}>{n.quality}</Badge> : "-"}
//         </Row>
//         <Row label="Daily sending limit">
//           {n.dailyLimit
//             ? `${Number(n.dailyLimit).toLocaleString("en-IN")} customers / day`
//             : "-"}
//         </Row>
//         <Row label="Connected via">
//           {n.isCoexistence
//             ? "WhatsApp Business app (Coexistence)"
//             : n.connectionMethod === "manual"
//               ? "Manual (access token)"
//               : "Facebook (Embedded Signup)"}
//         </Row>
//         <Row label="Connected on">{fmtDate(n.connectedAt)}</Row>
//         <Row label="Phone number ID">
//           <span className="mono text-xs">{n.phoneNumberId}</span>
//         </Row>
//       </div>
//       <div className="row mt-4">
//         <button className="btn sm" onClick={() => onCheck(n)}>
//           <RefreshCw size={13} /> Check connection
//         </button>
//         {isOwner && !n.isDefault && (
//           <button className="btn sm" onClick={() => onDefault(n)}>
//             Make default
//           </button>
//         )}
//         {isOwner && n.isCoexistence && (
//           <button className="btn sm" onClick={() => onSync(n)}>
//             Sync chats
//           </button>
//         )}
//         {isOwner && (
//           <button className="btn sm danger" onClick={() => onDelete(n)}>
//             Disconnect
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }

// export default function WhatsApp() {
//   const { isOwner, loadMe } = useAuth();
//   const toast = useToast();
//   const cfg = useLoad(() => A.get("/whatsapp/config"), []);
//   const nums = useLoad(() => A.get("/whatsapp/numbers"), []);
//   const tpl = useLoad(
//     () =>
//       A.get("/templates", { status: "APPROVED", limit: 1 }).catch(() => ({
//         items: [],
//       })),
//     [],
//   );
//   const convs = useLoad(
//     () =>
//       A.get("/inbox/conversations", { page: 1, limit: 1 }).catch(() => ({
//         items: [],
//       })),
//     [],
//   );
//   const [connect, setConnect] = useState(null); // null | "coexistence" | "new" | "manual"
//   const [check, setCheck] = useState(null);
//   const [del, setDel] = useState(null);
//   const [tick, setTick] = useState(0);
//   const refresh = () => {
//     nums.reload(true);
//     tpl.reload(true);
//     convs.reload(true);
//     loadMe().catch(() => {});
//   };

//   const items = nums.data?.items || [];
//   const n = items.find((x) => x.isDefault) || items[0];
//   const extra = {
//     hasTemplate: (tpl.data?.items?.length || 0) > 0,
//     hasConversations:
//       (convs.data?.items?.length ||
//         convs.data?.conversations?.length ||
//         convs.data?.total ||
//         0) > 0,
//   };
//   const flags = n
//     ? { payment: readFlag(n.id, "payment"), twoway: readFlag(n.id, "twoway") }
//     : {};
//   const mark = (k, v) => {
//     writeFlag(n.id, k, v);
//     setTick(tick + 1);
//   };
//   const steps = buildSteps(n, extra, flags, mark);

//   const makeDefault = async (x) => {
//     try {
//       await A.post(`/whatsapp/numbers/${x.id}/default`);
//       toast.ok("Default number updated.");
//       refresh();
//     } catch (e) {
//       toast.err(e);
//     }
//   };
//   const sync = async (x) => {
//     try {
//       await A.post(`/whatsapp/numbers/${x.id}/coexistence-sync`);
//       toast.ok(
//         "Sync requested. Contacts and chat history will arrive shortly.",
//       );
//     } catch (e) {
//       toast.err(e);
//     }
//   };

//   return (
//     <>
//       <PageHead
//         title="WhatsApp"
//         sub="The WhatsApp Business number your campaigns and AI replies are sent from."
//       >
//         <button className="btn" onClick={refresh}>
//           <RefreshCw size={14} /> Refresh
//         </button>
//         {isOwner && n && (
//           <button
//             className="btn primary"
//             disabled={!cfg.data}
//             onClick={() => setConnect("new")}
//           >
//             + Add number
//           </button>
//         )}
//       </PageHead>
//       <ErrorBox error={nums.error} retry={nums.reload} />
//       {nums.loading && !nums.data && <Loading />}
//       {nums.data && (
//         <div className="col" style={{ gap: 16 }}>
//           {n?.lastError && (
//             <Alert kind="err">
//               <b>Needs attention:</b> {n.lastError.message}
//               {n.lastError.reconnectRequired &&
//                 " Please reconnect this number."}
//             </Alert>
//           )}
//           {n?.sendPaused && n.sendPausedReason && (
//             <Alert kind="warn">{n.sendPausedReason}</Alert>
//           )}
//           {n?.paymentIssue && (
//             <Alert kind="warn">
//               Meta reports a payment-method problem on your WhatsApp Business
//               account. Fix it in Meta Business Manager so messages can be sent.
//             </Alert>
//           )}
//           <div className="grid g2" style={{ alignItems: "start" }}>
//             <div className="col">
//               {n ? (
//                 <NumberCard
//                   n={n}
//                   isOwner={isOwner}
//                   onCheck={setCheck}
//                   onDefault={makeDefault}
//                   onSync={sync}
//                   onDelete={setDel}
//                 />
//               ) : (
//                 <ConnectCard
//                   isOwner={isOwner}
//                   ready={!!cfg.data}
//                   onPick={setConnect}
//                 />
//               )}
//               {items
//                 .filter((x) => x.id !== n?.id)
//                 .map((x) => (
//                   <NumberCard
//                     key={x.id}
//                     n={x}
//                     isOwner={isOwner}
//                     onCheck={setCheck}
//                     onDefault={makeDefault}
//                     onSync={sync}
//                     onDelete={setDel}
//                   />
//                 ))}
//             </div>
//             <StepList steps={steps} />
//           </div>
//         </div>
//       )}
//       {connect && cfg.data && (
//         <ConnectModal
//           cfg={cfg.data}
//           mode={connect}
//           onClose={() => setConnect(null)}
//           onDone={() => {
//             setConnect(null);
//             refresh();
//           }}
//         />
//       )}
//       {check && (
//         <HealthModal
//           number={check}
//           onClose={() => setCheck(null)}
//           onChanged={() => nums.reload(true)}
//         />
//       )}
//       {del && (
//         <Confirm
//           danger
//           title="Disconnect this number?"
//           confirmText="Disconnect"
//           message={
//             <>
//               Campaigns and the AI will stop for{" "}
//               <b>{prettyPhone(del.displayPhone)}</b>. Your contacts and chat
//               history are kept. You can reconnect later.
//             </>
//           }
//           onClose={() => setDel(null)}
//           onConfirm={async () => {
//             await A.del(`/whatsapp/numbers/${del.id}`);
//             toast.ok("Disconnected.");
//             refresh();
//           }}
//         />
//       )}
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
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  Phone,
  Smartphone,
  KeyRound,
  ChevronRight,
} from "lucide-react";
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

function ConnectModal({ cfg, mode = "coexistence", onClose, onDone }) {
  const toast = useToast();
  const [step, setStep] = useState(mode === "manual" ? "manual" : "start"); // start | working | pick | pin | manual
  // errors open as a popup; an empty value only means "clear", so it is ignored
  const setErr = (m) => m && toast.err(m, "WhatsApp not connected");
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
      let host = "";
      try { host = new URL(ev.origin).hostname; } catch { return; }
      if (!/(^|\.)facebook\.com$/.test(host)) return;
      try {
        const d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
        if (d?.type === "WA_EMBEDDED_SIGNUP" && String(d.event).startsWith("FINISH"))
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
          extras: {
            setup: {},
            featureType:
              mode === "coexistence" ? "whatsapp_business_app_onboarding" : "",
            sessionInfoVersion: "3",
          },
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

  const reportConnected = (res) => {
    if (res?.warnings?.length) toast.err(res.warnings.join(" "), "Number saved, but setup is incomplete");
    else toast.ok("WhatsApp connected.");
  };
  const complete = async (data = prep, phoneNumberId = pick, pinVal = pin) => {
    setBusy(true);
    setErr("");
    try {
      const res = await A.post("/whatsapp/connect/complete", {
        attemptId: data.attemptId,
        phoneNumberId,
        ...(pinVal ? { pin: pinVal } : {}),
      });
      reportConnected(res);
      onDone();
    } catch (e) {
      // PIN problems keep the attempt alive: the user can retry without redoing the Meta popup
      setErr(e.message);
      // ask for the PIN again only when a PIN is what is needed
      const num = data?.numbers?.find((x) => x.phoneNumberId === phoneNumberId);
      setStep(num?.needsPin ? "pin" : "start");
    } finally {
      setBusy(false);
    }
  };

  const chosen = prep?.numbers?.find((n) => n.phoneNumberId === pick);
  const manual = async () => {
    setBusy(true);
    setErr("");
    try {
      const res = await A.post("/whatsapp/connect/manual", man);
      reportConnected(res);
      onDone();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={
        mode === "manual"
          ? "Manual setup (advanced)"
          : mode === "coexistence"
            ? "Connect WhatsApp Business app"
            : "Connect a new number"
      }
      onClose={onClose}
      locked={step === "working" || busy}
    >
      <div className="col">
                {step === "start" && (
          <>
            <p style={{ margin: 0 }}>
              {mode === "coexistence" ? (
                <>
                  You'll log in with Facebook and link the number you already
                  use in the <b>WhatsApp Business app</b>. You keep chatting on
                  your phone, and campaigns and AI replies run from here.
                </>
              ) : (
                <>
                  You'll log in with Facebook, pick or create your WhatsApp
                  Business account and verify a <b>new number</b>. This number
                  will work only with this app, and you choose a 6-digit PIN for
                  it.
                </>
              )}{" "}
              The number stays <b>yours</b>: messages are sent from your own
              WhatsApp Business account.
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
              <button
                className="btn"
                onClick={() =>
                  mode === "manual" ? onClose() : setStep("start")
                }
              >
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
      const res = await A.post(`/whatsapp/numbers/${number.id}/resubscribe`);
      if (res?.warnings?.length) toast.err(res.warnings.join(" "), "Incoming messages not set up");
      else toast.ok("Webhook subscription refreshed.");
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

/* ---------- connected number + setup status ---------- */
const PAY_URL = "https://business.facebook.com/billing_hub/payment_methods";
const flagKey = (id, k) => `ba:wa:${id}:${k}`;
const readFlag = (id, k) => {
  try {
    return localStorage.getItem(flagKey(id, k)) === "1";
  } catch {
    return false;
  }
};
const writeFlag = (id, k, v) => {
  try {
    v
      ? localStorage.setItem(flagKey(id, k), "1")
      : localStorage.removeItem(flagKey(id, k));
  } catch {
    /* storage blocked */
  }
};

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink-100 py-2.5 last:border-0">
      <span className="text-sm text-ink-500">{label}</span>
      <span className="text-right text-sm font-medium text-ink-900">
        {children}
      </span>
    </div>
  );
}

function buildSteps(n, extra, flags, mark) {
  const connected = !!n && n.status === "connected";
  // Real answer from Meta wins (WABA primary_funding_id). Manual "Mark done" is only the fallback when Meta cannot tell.
  const payDone =
    !!n &&
    !n.paymentIssue &&
    (extra.metaPayment === true ||
      (extra.metaPayment === null &&
        (n.paymentConfirmed === true || flags.payment)));
  return [
    { key: "connected", ok: connected, label: "Number connected" },
    {
      key: "active",
      ok: connected && !n?.lastError,
      label: "Number active on WhatsApp",
      fix: n?.lastError?.message,
    },
    {
      key: "name",
      ok: connected && !!n?.verifiedName,
      label: "Business name approved",
      fix:
        connected &&
        !n?.verifiedName &&
        "Display name is still under review at Meta",
    },
    {
      key: "payment",
      ok: payDone,
      label: "Payment method added in Meta",
      fix: n?.paymentIssue
        ? "Meta reports a payment problem. Fix it in Meta Business Manager."
        : !payDone &&
          connected &&
          (extra.metaPayment === false
            ? "Meta says no payment method is attached. Add a card, then press Refresh."
            : "Meta needs a card to send campaigns. Add one, then press Mark done."),
      actions:
        !payDone && connected
          ? [
              { label: "Add card", href: PAY_URL },
              ...(extra.metaPayment === null
                ? [{ label: "Mark done", onClick: () => mark("payment", true) }]
                : []),
            ]
          : payDone &&
              extra.metaPayment === null &&
              flags.payment &&
              n?.paymentConfirmed !== true
            ? [{ label: "Undo", onClick: () => mark("payment", false) }]
            : null,
    },
    {
      key: "replies",
      ok: connected && n?.webhookSubscribed !== false && extra.hasConversations,
      label: "Customer replies reach this app",
      fix:
        connected &&
        (n?.webhookSubscribed === false
          ? "Press Check connection, then Re-subscribe."
          : !extra.hasConversations &&
            "No customer message received yet. Send a message to your number from another phone."),
    },
    {
      key: "template",
      ok: connected && extra.hasTemplate,
      label: "Message template approved",
      fix:
        connected &&
        !extra.hasTemplate &&
        "No approved template yet. Campaigns need one.",
      actions:
        connected && !extra.hasTemplate
          ? [{ label: "Templates", to: "/templates" }]
          : null,
    },
    {
      key: "twoway",
      ok: connected && flags.twoway,
      label: "Two-way chat tested",
      fix:
        connected &&
        !flags.twoway &&
        "Message your number from another phone, then reply from the Inbox.",
      actions:
        connected && !flags.twoway
          ? [
              { label: "Open inbox", to: "/inbox" },
              { label: "Mark done", onClick: () => mark("twoway", true) },
            ]
          : null,
    },
  ];
}

function StepList({ steps }) {
  const done = steps.filter((s) => s.ok).length;
  const allOk = done === steps.length;
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-ink-900">Setup status</h3>
        <span
          className={`text-xs font-semibold ${allOk ? "text-emerald-600" : "text-amber-600"}`}
        >
          {done} of {steps.length} done
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
        <div
          className={`h-full rounded-full ${allOk ? "bg-emerald-500" : "bg-amber-400"}`}
          style={{ width: `${(done / steps.length) * 100}%` }}
        />
      </div>
      <ul className="mt-3 divide-y divide-ink-100">
        {steps.map((s) => (
          <li key={s.key} className="flex items-start gap-2.5 py-2.5">
            {s.ok ? (
              <CheckCircle2
                size={18}
                className="mt-0.5 shrink-0 text-emerald-500"
              />
            ) : (
              <XCircle size={18} className="mt-0.5 shrink-0 text-ink-300" />
            )}
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm ${s.ok ? "text-ink-900" : "font-medium text-ink-700"}`}
              >
                {s.label}
              </p>
              {!s.ok && s.fix ? (
                <p className="text-xs text-ink-500">{s.fix}</p>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
              {(s.actions || []).map((a) =>
                a.href ? (
                  <a
                    key={a.label}
                    className="text-brand-600"
                    href={a.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {a.label}
                  </a>
                ) : a.to ? (
                  <Link key={a.label} className="text-brand-600" to={a.to}>
                    {a.label}
                  </Link>
                ) : (
                  <button
                    key={a.label}
                    type="button"
                    className="text-ink-500 hover:text-ink-900"
                    onClick={a.onClick}
                  >
                    {a.label}
                  </button>
                ),
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ConnectOption({ icon: Icon, title, sub, onClick, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl border border-ink-200 bg-white p-3 text-left transition hover:border-brand-400 hover:bg-brand-50 disabled:opacity-60"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink-900">
          {title}
        </span>
        <span className="block text-xs text-ink-500">{sub}</span>
      </span>
      <ChevronRight size={16} className="text-ink-400" />
    </button>
  );
}

function ConnectCard({ isOwner, ready, onPick }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-ink-900">WhatsApp number</h3>
        <span className="badge">Not connected</span>
      </div>
      {!isOwner ? (
        <p className="mt-3 text-sm text-ink-500">
          Only the workspace owner can connect a number.
        </p>
      ) : (
        <div className="col mt-3">
          <ConnectOption
            icon={Smartphone}
            title="I use the WhatsApp Business app"
            sub="Keep chatting on your phone. Recommended."
            disabled={!ready}
            onClick={() => onPick("coexistence")}
          />
          <ConnectOption
            icon={KeyRound}
            title="New number for this app only"
            sub="Needs a 6-digit PIN you choose."
            disabled={!ready}
            onClick={() => onPick("new")}
          />
          <button
            type="button"
            className="self-start text-xs font-semibold text-ink-500 hover:text-ink-900"
            disabled={!ready}
            onClick={() => onPick("manual")}
          >
            Manual setup (advanced)
          </button>
        </div>
      )}
    </div>
  );
}

function NumberCard({ n, isOwner, onCheck, onDefault, onSync, onDelete }) {
  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Phone size={20} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
              Connected WhatsApp number
            </p>
            <p className="font-display text-2xl font-bold text-ink-900">
              {prettyPhone(n.displayPhone) || n.phoneNumberId}
            </p>
          </div>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <Badge v={n.status} />
          {n.isDefault && <Badge v="blue">Default</Badge>}
          {n.sendPaused && <Badge v="red">Sending paused</Badge>}
        </div>
      </div>
      <div className="mt-4">
        <Row label="Business name">{n.verifiedName || "-"}</Row>
        <Row label="Quality rating">
          {n.quality ? <Badge v={n.quality}>{n.quality}</Badge> : "-"}
        </Row>
        <Row label="Daily sending limit">
          {n.dailyLimit
            ? `${Number(n.dailyLimit).toLocaleString("en-IN")} customers / day`
            : "-"}
        </Row>
        <Row label="Connected via">
          {n.isCoexistence
            ? "WhatsApp Business app (Coexistence)"
            : n.connectionMethod === "manual"
              ? "Manual (access token)"
              : "Facebook (Embedded Signup)"}
        </Row>
        <Row label="Connected on">{fmtDate(n.connectedAt)}</Row>
        <Row label="Phone number ID">
          <span className="mono text-xs">{n.phoneNumberId}</span>
        </Row>
      </div>
      <div className="row mt-4">
        <button className="btn sm" onClick={() => onCheck(n)}>
          <RefreshCw size={13} /> Check connection
        </button>
        {isOwner && !n.isDefault && (
          <button className="btn sm" onClick={() => onDefault(n)}>
            Make default
          </button>
        )}
        {isOwner && n.isCoexistence && (
          <button className="btn sm" onClick={() => onSync(n)}>
            Sync chats
          </button>
        )}
        {isOwner && (
          <button className="btn sm danger" onClick={() => onDelete(n)}>
            Disconnect
          </button>
        )}
      </div>
    </div>
  );
}

export default function WhatsApp() {
  const { isOwner, loadMe } = useAuth();
  const toast = useToast();
  const cfg = useLoad(() => A.get("/whatsapp/config"), []);
  const nums = useLoad(() => A.get("/whatsapp/numbers"), []);
  const tpl = useLoad(
    () =>
      A.get("/templates", { status: "APPROVED", limit: 1 }).catch(() => ({
        items: [],
      })),
    [],
  );
  const pay = useLoad(
    () => A.get("/dashboard/meta-billing", { light: true }).catch(() => null),
    [],
  );
  const convs = useLoad(
    () =>
      A.get("/inbox/conversations", { page: 1, limit: 1 }).catch(() => ({
        items: [],
      })),
    [],
  );
  const [connect, setConnect] = useState(null); // null | "coexistence" | "new" | "manual"
  const [check, setCheck] = useState(null);
  const [del, setDel] = useState(null);
  const [tick, setTick] = useState(0);
  const refresh = () => {
    pay.reload(true);
    nums.reload(true);
    tpl.reload(true);
    convs.reload(true);
    loadMe().catch(() => {});
  };

  const items = nums.data?.items || [];
  const n = items.find((x) => x.isDefault) || items[0];
  const extra = {
    metaPayment: pay.data?.paymentMethod?.attached ?? null, // true | false | null (unknown)
    hasTemplate: (tpl.data?.items?.length || 0) > 0,
    hasConversations:
      (convs.data?.items?.length ||
        convs.data?.conversations?.length ||
        convs.data?.total ||
        0) > 0,
  };
  const flags = n
    ? { payment: readFlag(n.id, "payment"), twoway: readFlag(n.id, "twoway") }
    : {};
  const mark = (k, v) => {
    writeFlag(n.id, k, v);
    setTick(tick + 1);
  };
  const steps = buildSteps(n, extra, flags, mark);

  const makeDefault = async (x) => {
    try {
      await A.post(`/whatsapp/numbers/${x.id}/default`);
      toast.ok("Default number updated.");
      refresh();
    } catch (e) {
      toast.err(e);
    }
  };
  const sync = async (x) => {
    try {
      await A.post(`/whatsapp/numbers/${x.id}/coexistence-sync`);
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
        title="WhatsApp"
        sub="The WhatsApp Business number your campaigns and AI replies are sent from."
      >
        <button className="btn" onClick={refresh}>
          <RefreshCw size={14} /> Refresh
        </button>
        {isOwner && n && (
          <button
            className="btn primary"
            disabled={!cfg.data}
            onClick={() => setConnect("new")}
          >
            + Add number
          </button>
        )}
      </PageHead>
      <ErrorBox error={nums.error} retry={nums.reload} />
      {nums.loading && !nums.data && <Loading />}
      {nums.data && (
        <div className="col" style={{ gap: 16 }}>
          {n?.lastError && (
            <Alert kind="err">
              <b>Needs attention:</b> {n.lastError.message}
              {n.lastError.reconnectRequired &&
                " Please reconnect this number."}
            </Alert>
          )}
          {n?.sendPaused && n.sendPausedReason && (
            <Alert kind="warn">{n.sendPausedReason}</Alert>
          )}
          {n?.paymentIssue && (
            <Alert kind="warn">
              Meta reports a payment-method problem on your WhatsApp Business
              account. Fix it in Meta Business Manager so messages can be sent.
            </Alert>
          )}
          <div className="grid g2" style={{ alignItems: "start" }}>
            <div className="col">
              {n ? (
                <NumberCard
                  n={n}
                  isOwner={isOwner}
                  onCheck={setCheck}
                  onDefault={makeDefault}
                  onSync={sync}
                  onDelete={setDel}
                />
              ) : (
                <ConnectCard
                  isOwner={isOwner}
                  ready={!!cfg.data}
                  onPick={setConnect}
                />
              )}
              {items
                .filter((x) => x.id !== n?.id)
                .map((x) => (
                  <NumberCard
                    key={x.id}
                    n={x}
                    isOwner={isOwner}
                    onCheck={setCheck}
                    onDefault={makeDefault}
                    onSync={sync}
                    onDelete={setDel}
                  />
                ))}
            </div>
            <StepList steps={steps} />
          </div>
        </div>
      )}
      {connect && cfg.data && (
        <ConnectModal
          cfg={cfg.data}
          mode={connect}
          onClose={() => setConnect(null)}
          onDone={() => {
            setConnect(null);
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
