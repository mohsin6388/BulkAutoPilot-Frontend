// // // import { useState } from "react";
// // // import { Bot, CheckCheck, Eye, Inbox as InboxIcon, MessageSquareReply, Send, Users, XCircle } from "lucide-react";
// // // import { Link } from "react-router-dom";
// // // import { A } from "../api.js";
// // // import { useAuth } from "../auth.jsx";
// // // import { Alert, Badge, ErrorBox, Loading, PageHead, Progress, useLoad } from "../ui.jsx";
// // // import { fmtNum, prettyPhone } from "../util.js";
// // // import { useSocket } from "../socket.js";

// // // const TINT = { send: "bg-blue-50 text-blue-600", ok: "bg-emerald-50 text-emerald-600", read: "bg-sky-50 text-sky-600", bad: "bg-red-50 text-red-600", reply: "bg-amber-50 text-amber-600", ai: "bg-violet-50 text-violet-600", users: "bg-indigo-50 text-indigo-600", inbox: "bg-rose-50 text-rose-600" };
// // // function Stat({ label, value, sub, icon: Icon, tint = "send" }) {
// // //   return (
// // //     <div className="card flex items-start gap-4 !p-5">
// // //       <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TINT[tint]}`}><Icon size={20} /></span>
// // //       <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-ink-500">{label}</p><p className="mt-1 font-display text-2xl font-bold text-ink-900">{value}</p>{sub && <p className="mt-0.5 text-xs text-ink-500">{sub}</p>}</div>
// // //     </div>
// // //   );
// // // }

// // // function LineChart({ series, lines }) {
// // //   const W = 760, H = 220, P = { l: 38, r: 10, t: 10, b: 24 };
// // //   if (!series.length) return <div className="empty small">No data in this period yet.</div>;
// // //   const max = Math.max(1, ...series.flatMap((d) => lines.map((l) => d[l.key] || 0)));
// // //   const x = (i) => P.l + (series.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (series.length - 1));
// // //   const y = (v) => P.t + (1 - v / max) * (H - P.t - P.b);
// // //   const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
// // //   const step = Math.ceil(series.length / 7);
// // //   return (
// // //     <div>
// // //       <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Messages per day">
// // //         {ticks.map((t) => <g key={t}><line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" /><text x={P.l - 6} y={y(t) + 4} fontSize="10" textAnchor="end" fill="#64748b">{t}</text></g>)}
// // //         {series.map((d, i) => (i % step === 0 ? <text key={d.day} x={x(i)} y={H - 6} fontSize="10" textAnchor="middle" fill="#64748b">{d.day.slice(5)}</text> : null))}
// // //         {lines.map((l) => <polyline key={l.key} fill="none" stroke={l.color} strokeWidth="2" strokeLinejoin="round" points={series.map((d, i) => `${x(i)},${y(d[l.key] || 0)}`).join(" ")} />)}
// // //         {series.length <= 31 && lines.map((l) => series.map((d, i) => <circle key={l.key + i} cx={x(i)} cy={y(d[l.key] || 0)} r="2.5" fill={l.color} />))}
// // //       </svg>
// // //       <div className="row small" style={{ gap: 16 }}>{lines.map((l) => <span key={l.key}><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: l.color, marginRight: 6 }} />{l.label}</span>)}</div>
// // //     </div>
// // //   );
// // // }

// // // export default function Dashboard() {
// // //   const { me } = useAuth();
// // //   const [days, setDays] = useState(30);
// // //   const { data, error, loading, reload } = useLoad(() => {
// // //     const to = new Date(); const from = new Date(to.getTime() - (days - 1) * 86400000);
// // //     return A.get("/dashboard", { from: from.toISOString(), to: to.toISOString() });
// // //   }, [days]);
// // //   useSocket("campaign:update", () => reload(true));
// // //   useSocket("message:status", () => reload(true));

// // //   const m = data?.messages;
// // //   const { limits, usage } = me;
// // //   const lim = (k) => (limits?.[k] == null ? "Unlimited" : fmtNum(limits[k]));
// // //   const meter = (label, k) => (
// // //     <div key={k}><div className="row between small"><span>{label}</span><span className="muted">{fmtNum(usage?.[k] || 0)} / {lim(k)}</span></div>{limits?.[k] != null && <Progress value={usage?.[k] || 0} max={limits[k]} />}</div>
// // //   );
// // //   return (
// // //     <>
// // //       <PageHead title="Dashboard" sub={`Welcome, ${me.user.name.split(" ")[0]}`}>
// // //         <select value={days} onChange={(e) => setDays(Number(e.target.value))} style={{ width: "auto" }}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select>
// // //       </PageHead>
// // //       <ErrorBox error={error} retry={reload} />
// // //       {loading && !data && <Loading />}
// // //       {data && (
// // //         <div className="col">
// // //           {data.whatsapp.status !== "connected" && <Alert kind="warn">{data.whatsapp.status === "not_connected" ? <>WhatsApp is not connected. <Link to="/whatsapp">Connect now</Link></> : <>A WhatsApp number needs attention. <Link to="/whatsapp">Open WhatsApp settings</Link></>}</Alert>}
// // //           {!data.automation.enabled && <Alert kind="info">Automation is <b>OFF</b>: the AI will not reply and automatic follow-ups are paused. Use the switch at the top to turn it on.</Alert>}
// // //           <div className="grid g4">
// // //             <Stat icon={Send} tint="send" label="Promotional messages sent" value={fmtNum(m.promotionalSent)} sub={`Service: ${fmtNum(m.serviceSent)}`} />
// // //             <Stat icon={CheckCheck} tint="ok" label="Delivered" value={fmtNum(m.delivered)} sub={`${m.deliveryRate}% delivery rate`} />
// // //             <Stat icon={Eye} tint="read" label="Read" value={fmtNum(m.read)} sub={`${m.readRate}% of delivered`} />
// // //             <Stat icon={XCircle} tint="bad" label="Failed" value={fmtNum(m.failed)} />
// // //             <Stat icon={MessageSquareReply} tint="reply" label="Replies received" value={fmtNum(m.repliesReceived)} sub={`${m.replyRate}% of campaign messages`} />
// // //             <Stat icon={Bot} tint="ai" label="AI replies" value={fmtNum(data.ai.repliesSent)} sub={`${fmtNum(data.ai.repliesAllTime)} all time`} />
// // //             <Stat icon={Users} tint="users" label="Contacts" value={fmtNum(data.totals.contacts)} />
// // //             <Stat icon={InboxIcon} tint="inbox" label="Unread chats" value={fmtNum(data.inbox.unreadConversations)} sub={<Link to="/inbox">Open inbox</Link>} />
// // //           </div>
// // //           <div className="card">
// // //             <h3 className="mb-4 text-base font-bold text-ink-900">Messages per day</h3>
// // //             <LineChart series={data.series} lines={[{ key: "promotional", label: "Promotional sent", color: "#10b981" }, { key: "delivered", label: "Delivered", color: "#3B4FE0" }, { key: "replies", label: "Replies", color: "#d97706" }, { key: "failed", label: "Failed", color: "#dc2626" }]} />
// // //           </div>
// // //           <div className="grid g2">
// // //             <div className="card col">
// // //               <h3>Your plan: <span style={{ textTransform: "capitalize" }}>{me.organization.plan}</span> {me.subscription?.daysLeft != null && <span className="muted small">({me.subscription.daysLeft} days left)</span>}</h3>
// // //               {meter("Contacts", "contacts")}{meter("Bulk messages", "bulkMessages")}{meter("Campaigns", "campaigns")}{meter("Team members", "users")}
// // //             </div>
// // //             <div className="card col">
// // //               <h3>WhatsApp numbers</h3>
// // //               {data.whatsapp.numbers.length === 0 && <div className="muted">None connected.</div>}
// // //               {data.whatsapp.numbers.map((n) => (
// // //                 <div key={n.id} className="row between"><span>{prettyPhone(n.displayPhone)}</span><span className="row" style={{ gap: 6 }}><Badge v={n.status} />{n.quality && <Badge v={n.quality}>{n.quality}</Badge>}{n.sendPaused && <Badge v="red">paused</Badge>}{n.reconnectRequired && <Badge v="red">reconnect</Badge>}</span></div>
// // //               ))}
// // //               <Link to="/whatsapp" className="small">Manage numbers →</Link>
// // //             </div>
// // //           </div>
// // //         </div>
// // //       )}
// // //     </>
// // //   );
// // // }

// // import { useState } from "react";
// // import {
// //   Bot,
// //   CheckCheck,
// //   Eye,
// //   Inbox as InboxIcon,
// //   MessageSquareReply,
// //   Send,
// //   Users,
// //   XCircle,
// // } from "lucide-react";
// // import { Link } from "react-router-dom";
// // import { A } from "../api.js";
// // import { useAuth } from "../auth.jsx";
// // import {
// //   Alert,
// //   Badge,
// //   ErrorBox,
// //   Loading,
// //   PageHead,
// //   Progress,
// //   useLoad,
// // } from "../ui.jsx";
// // import { fmtNum, prettyPhone } from "../util.js";
// // import { useSocket } from "../socket.js";
// // import { META_GST, META_RATES, META_RATES_AS_OF, inr } from "../metaPricing.js";

// // const TINT = {
// //   send: "bg-blue-50 text-blue-600",
// //   ok: "bg-emerald-50 text-emerald-600",
// //   read: "bg-sky-50 text-sky-600",
// //   bad: "bg-red-50 text-red-600",
// //   reply: "bg-amber-50 text-amber-600",
// //   ai: "bg-violet-50 text-violet-600",
// //   users: "bg-indigo-50 text-indigo-600",
// //   inbox: "bg-rose-50 text-rose-600",
// // };
// // function Stat({ label, value, sub, icon: Icon, tint = "send" }) {
// //   return (
// //     <div className="card flex items-start gap-4 !p-5">
// //       <span
// //         className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TINT[tint]}`}
// //       >
// //         <Icon size={20} />
// //       </span>
// //       <div className="min-w-0">
// //         <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
// //           {label}
// //         </p>
// //         <p className="mt-1 font-display text-2xl font-bold text-ink-900">
// //           {value}
// //         </p>
// //         {sub && <p className="mt-0.5 text-xs text-ink-500">{sub}</p>}
// //       </div>
// //     </div>
// //   );
// // }

// // function LineChart({ series, lines }) {
// //   const W = 760,
// //     H = 220,
// //     P = { l: 38, r: 10, t: 10, b: 24 };
// //   if (!series.length)
// //     return <div className="empty small">No data in this period yet.</div>;
// //   const max = Math.max(
// //     1,
// //     ...series.flatMap((d) => lines.map((l) => d[l.key] || 0)),
// //   );
// //   const x = (i) =>
// //     P.l +
// //     (series.length === 1
// //       ? (W - P.l - P.r) / 2
// //       : (i * (W - P.l - P.r)) / (series.length - 1));
// //   const y = (v) => P.t + (1 - v / max) * (H - P.t - P.b);
// //   const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
// //   const step = Math.ceil(series.length / 7);
// //   return (
// //     <div>
// //       <svg
// //         viewBox={`0 0 ${W} ${H}`}
// //         className="chart"
// //         role="img"
// //         aria-label="Messages per day"
// //       >
// //         {ticks.map((t) => (
// //           <g key={t}>
// //             <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
// //             <text
// //               x={P.l - 6}
// //               y={y(t) + 4}
// //               fontSize="10"
// //               textAnchor="end"
// //               fill="#64748b"
// //             >
// //               {t}
// //             </text>
// //           </g>
// //         ))}
// //         {series.map((d, i) =>
// //           i % step === 0 ? (
// //             <text
// //               key={d.day}
// //               x={x(i)}
// //               y={H - 6}
// //               fontSize="10"
// //               textAnchor="middle"
// //               fill="#64748b"
// //             >
// //               {d.day.slice(5)}
// //             </text>
// //           ) : null,
// //         )}
// //         {lines.map((l) => (
// //           <polyline
// //             key={l.key}
// //             fill="none"
// //             stroke={l.color}
// //             strokeWidth="2"
// //             strokeLinejoin="round"
// //             points={series
// //               .map((d, i) => `${x(i)},${y(d[l.key] || 0)}`)
// //               .join(" ")}
// //           />
// //         ))}
// //         {series.length <= 31 &&
// //           lines.map((l) =>
// //             series.map((d, i) => (
// //               <circle
// //                 key={l.key + i}
// //                 cx={x(i)}
// //                 cy={y(d[l.key] || 0)}
// //                 r="2.5"
// //                 fill={l.color}
// //               />
// //             )),
// //           )}
// //       </svg>
// //       <div className="row small" style={{ gap: 16 }}>
// //         {lines.map((l) => (
// //           <span key={l.key}>
// //             <i
// //               style={{
// //                 display: "inline-block",
// //                 width: 10,
// //                 height: 10,
// //                 borderRadius: 3,
// //                 background: l.color,
// //                 marginRight: 6,
// //               }}
// //             />
// //             {l.label}
// //           </span>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }

// // export default function Dashboard() {
// //   const { me } = useAuth();
// //   const [days, setDays] = useState(30);
// //   const { data, error, loading, reload } = useLoad(() => {
// //     const to = new Date();
// //     const from = new Date(to.getTime() - (days - 1) * 86400000);
// //     return A.get("/dashboard", {
// //       from: from.toISOString(),
// //       to: to.toISOString(),
// //     });
// //   }, [days]);
// //   useSocket("campaign:update", () => reload(true));
// //   useSocket("message:status", () => reload(true));

// //   const m = data?.messages;
// //   const { limits, usage } = me;
// //   const lim = (k) => (limits?.[k] == null ? "Unlimited" : fmtNum(limits[k]));
// //   const marketingRate = META_RATES[0].rate;
// //   const estDelivered = m
// //     ? Math.round(m.promotionalSent * ((m.deliveryRate ?? 100) / 100))
// //     : 0;
// //   const estCost = estDelivered * marketingRate;
// //   const meter = (label, k) => (
// //     <div key={k}>
// //       <div className="row between small">
// //         <span>{label}</span>
// //         <span className="muted">
// //           {fmtNum(usage?.[k] || 0)} / {lim(k)}
// //         </span>
// //       </div>
// //       {limits?.[k] != null && (
// //         <Progress value={usage?.[k] || 0} max={limits[k]} />
// //       )}
// //     </div>
// //   );
// //   return (
// //     <>
// //       <PageHead
// //         title="Dashboard"
// //         sub={`Welcome, ${me.user.name.split(" ")[0]}`}
// //       >
// //         <select
// //           value={days}
// //           onChange={(e) => setDays(Number(e.target.value))}
// //           style={{ width: "auto" }}
// //         >
// //           <option value={7}>Last 7 days</option>
// //           <option value={30}>Last 30 days</option>
// //           <option value={90}>Last 90 days</option>
// //         </select>
// //       </PageHead>
// //       <ErrorBox error={error} retry={reload} />
// //       {loading && !data && <Loading />}
// //       {data && (
// //         <div className="col">
// //           {data.whatsapp.status !== "connected" && (
// //             <Alert kind="warn">
// //               {data.whatsapp.status === "not_connected" ? (
// //                 <>
// //                   WhatsApp is not connected.{" "}
// //                   <Link to="/whatsapp">Connect now</Link>
// //                 </>
// //               ) : (
// //                 <>
// //                   A WhatsApp number needs attention.{" "}
// //                   <Link to="/whatsapp">Open WhatsApp settings</Link>
// //                 </>
// //               )}
// //             </Alert>
// //           )}
// //           {!data.automation.enabled && (
// //             <Alert kind="info">
// //               Automation is <b>OFF</b>: the AI will not reply and automatic
// //               follow-ups are paused. Use the switch at the top to turn it on.
// //             </Alert>
// //           )}
// //           <div className="grid g4">
// //             <Stat
// //               icon={Send}
// //               tint="send"
// //               label="Promotional messages sent"
// //               value={fmtNum(m.promotionalSent)}
// //               sub={`Service: ${fmtNum(m.serviceSent)}`}
// //             />
// //             <Stat
// //               icon={CheckCheck}
// //               tint="ok"
// //               label="Delivered"
// //               value={fmtNum(m.delivered)}
// //               sub={`${m.deliveryRate}% delivery rate`}
// //             />
// //             <Stat
// //               icon={Eye}
// //               tint="read"
// //               label="Read"
// //               value={fmtNum(m.read)}
// //               sub={`${m.readRate}% of delivered`}
// //             />
// //             <Stat
// //               icon={XCircle}
// //               tint="bad"
// //               label="Failed"
// //               value={fmtNum(m.failed)}
// //             />
// //             <Stat
// //               icon={MessageSquareReply}
// //               tint="reply"
// //               label="Replies received"
// //               value={fmtNum(m.repliesReceived)}
// //               sub={`${m.replyRate}% of campaign messages`}
// //             />
// //             <Stat
// //               icon={Bot}
// //               tint="ai"
// //               label="AI replies"
// //               value={fmtNum(data.ai.repliesSent)}
// //               sub={`${fmtNum(data.ai.repliesAllTime)} all time`}
// //             />
// //             <Stat
// //               icon={Users}
// //               tint="users"
// //               label="Contacts"
// //               value={fmtNum(data.totals.contacts)}
// //             />
// //             <Stat
// //               icon={InboxIcon}
// //               tint="inbox"
// //               label="Unread chats"
// //               value={fmtNum(data.inbox.unreadConversations)}
// //               sub={<Link to="/inbox">Open inbox</Link>}
// //             />
// //           </div>
// //           <div className="card">
// //             <h3 className="mb-4 text-base font-bold text-ink-900">
// //               Messages per day
// //             </h3>
// //             <LineChart
// //               series={data.series}
// //               lines={[
// //                 {
// //                   key: "promotional",
// //                   label: "Promotional sent",
// //                   color: "#10b981",
// //                 },
// //                 { key: "delivered", label: "Delivered", color: "#3B4FE0" },
// //                 { key: "replies", label: "Replies", color: "#d97706" },
// //                 { key: "failed", label: "Failed", color: "#dc2626" },
// //               ]}
// //             />
// //           </div>
// //           <div className="card col">
// //             <div className="row between">
// //               <h3>Meta WhatsApp pricing (India)</h3>
// //               <span className="muted small">
// //                 Rates as of {META_RATES_AS_OF}
// //               </span>
// //             </div>
// //             <div className="grid g4">
// //               {META_RATES.map((r) => (
// //                 <div
// //                   key={r.key}
// //                   className="rounded-xl border border-ink-100 bg-ink-50 p-3"
// //                 >
// //                   <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
// //                     {r.label}
// //                   </p>
// //                   <p className="mt-1 font-display text-xl font-bold text-ink-900">
// //                     {r.rate ? inr(r.rate, r.rate < 0.5 ? 3 : 4) : "Free"}
// //                   </p>
// //                   <p className="mt-0.5 text-xs text-ink-500">
// //                     {r.rate ? "per delivered message" : r.note}
// //                   </p>
// //                   {r.rate ? (
// //                     <p className="text-xs text-ink-400">{r.note}</p>
// //                   ) : null}
// //                 </div>
// //               ))}
// //             </div>
// //             <div className="row between small">
// //               <span>
// //                 Estimated Meta cost for this period: <b>{inr(estCost)}</b>{" "}
// //                 <span className="muted">
// //                   ({inr(estCost * (1 + META_GST))} with 18% GST)
// //                 </span>
// //               </span>
// //               <span className="muted">
// //                 Based on ~{fmtNum(estDelivered)} delivered marketing messages
// //               </span>
// //             </div>
// //             <p className="muted small" style={{ margin: 0 }}>
// //               Meta bills these charges directly to the payment method on your
// //               WhatsApp Business account. Rates are before GST and are an
// //               estimate here, your Meta invoice is the final amount.
// //             </p>
// //           </div>
// //           <div className="grid g2">
// //             <div className="card col">
// //               <h3>
// //                 Your plan:{" "}
// //                 <span style={{ textTransform: "capitalize" }}>
// //                   {me.organization.plan}
// //                 </span>{" "}
// //                 {me.subscription?.daysLeft != null && (
// //                   <span className="muted small">
// //                     ({me.subscription.daysLeft} days left)
// //                   </span>
// //                 )}
// //               </h3>
// //               {meter("Contacts", "contacts")}
// //               {meter("Bulk messages", "bulkMessages")}
// //               {meter("Campaigns", "campaigns")}
// //               {meter("Team members", "users")}
// //             </div>
// //             <div className="card col">
// //               <h3>WhatsApp numbers</h3>
// //               {data.whatsapp.numbers.length === 0 && (
// //                 <div className="muted">None connected.</div>
// //               )}
// //               {data.whatsapp.numbers.map((n) => (
// //                 <div key={n.id} className="row between">
// //                   <span>{prettyPhone(n.displayPhone)}</span>
// //                   <span className="row" style={{ gap: 6 }}>
// //                     <Badge v={n.status} />
// //                     {n.quality && <Badge v={n.quality}>{n.quality}</Badge>}
// //                     {n.sendPaused && <Badge v="red">paused</Badge>}
// //                     {n.reconnectRequired && <Badge v="red">reconnect</Badge>}
// //                   </span>
// //                 </div>
// //               ))}
// //               <Link to="/whatsapp" className="small">
// //                 Manage numbers →
// //               </Link>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </>
// //   );
// // }

// import { useState } from "react";
// import {
//   Bot,
//   CheckCheck,
//   Eye,
//   Inbox as InboxIcon,
//   MessageSquareReply,
//   Send,
//   Users,
//   XCircle,
// } from "lucide-react";
// import { Link } from "react-router-dom";
// import { A } from "../api.js";
// import { useAuth } from "../auth.jsx";
// import {
//   Alert,
//   Badge,
//   ErrorBox,
//   Loading,
//   PageHead,
//   Progress,
//   useLoad,
// } from "../ui.jsx";
// import { fmtNum, prettyPhone } from "../util.js";
// import { useSocket } from "../socket.js";
// const inr = (n, d = 2) =>
//   `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
// const META_LABELS = {
//   marketing: ["Marketing", "Offers, promotions, campaigns"],
//   utility: ["Utility", "Order / booking / account updates"],
//   authentication: ["Authentication", "OTPs and login codes"],
//   service: ["Service", "Replies within 24h of a customer message"],
// };

// const TINT = {
//   send: "bg-blue-50 text-blue-600",
//   ok: "bg-emerald-50 text-emerald-600",
//   read: "bg-sky-50 text-sky-600",
//   bad: "bg-red-50 text-red-600",
//   reply: "bg-amber-50 text-amber-600",
//   ai: "bg-violet-50 text-violet-600",
//   users: "bg-indigo-50 text-indigo-600",
//   inbox: "bg-rose-50 text-rose-600",
// };
// function Stat({ label, value, sub, icon: Icon, tint = "send" }) {
//   return (
//     <div className="card flex items-start gap-4 !p-5">
//       <span
//         className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TINT[tint]}`}
//       >
//         <Icon size={20} />
//       </span>
//       <div className="min-w-0">
//         <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
//           {label}
//         </p>
//         <p className="mt-1 font-display text-2xl font-bold text-ink-900">
//           {value}
//         </p>
//         {sub && <p className="mt-0.5 text-xs text-ink-500">{sub}</p>}
//       </div>
//     </div>
//   );
// }

// function LineChart({ series, lines }) {
//   const W = 760,
//     H = 220,
//     P = { l: 38, r: 10, t: 10, b: 24 };
//   if (!series.length)
//     return <div className="empty small">No data in this period yet.</div>;
//   const max = Math.max(
//     1,
//     ...series.flatMap((d) => lines.map((l) => d[l.key] || 0)),
//   );
//   const x = (i) =>
//     P.l +
//     (series.length === 1
//       ? (W - P.l - P.r) / 2
//       : (i * (W - P.l - P.r)) / (series.length - 1));
//   const y = (v) => P.t + (1 - v / max) * (H - P.t - P.b);
//   const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
//   const step = Math.ceil(series.length / 7);
//   return (
//     <div>
//       <svg
//         viewBox={`0 0 ${W} ${H}`}
//         className="chart"
//         role="img"
//         aria-label="Messages per day"
//       >
//         {ticks.map((t) => (
//           <g key={t}>
//             <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
//             <text
//               x={P.l - 6}
//               y={y(t) + 4}
//               fontSize="10"
//               textAnchor="end"
//               fill="#64748b"
//             >
//               {t}
//             </text>
//           </g>
//         ))}
//         {series.map((d, i) =>
//           i % step === 0 ? (
//             <text
//               key={d.day}
//               x={x(i)}
//               y={H - 6}
//               fontSize="10"
//               textAnchor="middle"
//               fill="#64748b"
//             >
//               {d.day.slice(5)}
//             </text>
//           ) : null,
//         )}
//         {lines.map((l) => (
//           <polyline
//             key={l.key}
//             fill="none"
//             stroke={l.color}
//             strokeWidth="2"
//             strokeLinejoin="round"
//             points={series
//               .map((d, i) => `${x(i)},${y(d[l.key] || 0)}`)
//               .join(" ")}
//           />
//         ))}
//         {series.length <= 31 &&
//           lines.map((l) =>
//             series.map((d, i) => (
//               <circle
//                 key={l.key + i}
//                 cx={x(i)}
//                 cy={y(d[l.key] || 0)}
//                 r="2.5"
//                 fill={l.color}
//               />
//             )),
//           )}
//       </svg>
//       <div className="row small" style={{ gap: 16 }}>
//         {lines.map((l) => (
//           <span key={l.key}>
//             <i
//               style={{
//                 display: "inline-block",
//                 width: 10,
//                 height: 10,
//                 borderRadius: 3,
//                 background: l.color,
//                 marginRight: 6,
//               }}
//             />
//             {l.label}
//           </span>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default function Dashboard() {
//   const { me } = useAuth();
//   const [days, setDays] = useState(30);
//   const { data, error, loading, reload } = useLoad(() => {
//     const to = new Date();
//     const from = new Date(to.getTime() - (days - 1) * 86400000);
//     return A.get("/dashboard", {
//       from: from.toISOString(),
//       to: to.toISOString(),
//     });
//   }, [days]);
//   useSocket("campaign:update", () => reload(true));
//   useSocket("message:status", () => reload(true));

//   const m = data?.messages;
//   const { limits, usage } = me;
//   const lim = (k) => (limits?.[k] == null ? "Unlimited" : fmtNum(limits[k]));
//   const meter = (label, k) => (
//     <div key={k}>
//       <div className="row between small">
//         <span>{label}</span>
//         <span className="muted">
//           {fmtNum(usage?.[k] || 0)} / {lim(k)}
//         </span>
//       </div>
//       {limits?.[k] != null && (
//         <Progress value={usage?.[k] || 0} max={limits[k]} />
//       )}
//     </div>
//   );
//   return (
//     <>
//       <PageHead
//         title="Dashboard"
//         sub={`Welcome, ${me.user.name.split(" ")[0]}`}
//       >
//         <select
//           value={days}
//           onChange={(e) => setDays(Number(e.target.value))}
//           style={{ width: "auto" }}
//         >
//           <option value={7}>Last 7 days</option>
//           <option value={30}>Last 30 days</option>
//           <option value={90}>Last 90 days</option>
//         </select>
//       </PageHead>
//       <ErrorBox error={error} retry={reload} />
//       {loading && !data && <Loading />}
//       {data && (
//         <div className="col">
//           {data.whatsapp.status !== "connected" && (
//             <Alert kind="warn">
//               {data.whatsapp.status === "not_connected" ? (
//                 <>
//                   WhatsApp is not connected.{" "}
//                   <Link to="/whatsapp">Connect now</Link>
//                 </>
//               ) : (
//                 <>
//                   A WhatsApp number needs attention.{" "}
//                   <Link to="/whatsapp">Open WhatsApp settings</Link>
//                 </>
//               )}
//             </Alert>
//           )}
//           {!data.automation.enabled && (
//             <Alert kind="info">
//               Automation is <b>OFF</b>: the AI will not reply and automatic
//               follow-ups are paused. Use the switch at the top to turn it on.
//             </Alert>
//           )}
//           <div className="grid g4">
//             <Stat
//               icon={Send}
//               tint="send"
//               label="Promotional messages sent"
//               value={fmtNum(m.promotionalSent)}
//               sub={`Service: ${fmtNum(m.serviceSent)}`}
//             />
//             <Stat
//               icon={CheckCheck}
//               tint="ok"
//               label="Delivered"
//               value={fmtNum(m.delivered)}
//               sub={`${m.deliveryRate}% delivery rate`}
//             />
//             <Stat
//               icon={Eye}
//               tint="read"
//               label="Read"
//               value={fmtNum(m.read)}
//               sub={`${m.readRate}% of delivered`}
//             />
//             <Stat
//               icon={XCircle}
//               tint="bad"
//               label="Failed"
//               value={fmtNum(m.failed)}
//             />
//             <Stat
//               icon={MessageSquareReply}
//               tint="reply"
//               label="Replies received"
//               value={fmtNum(m.repliesReceived)}
//               sub={`${m.replyRate}% of campaign messages`}
//             />
//             <Stat
//               icon={Bot}
//               tint="ai"
//               label="AI replies"
//               value={fmtNum(data.ai.repliesSent)}
//               sub={`${fmtNum(data.ai.repliesAllTime)} all time`}
//             />
//             <Stat
//               icon={Users}
//               tint="users"
//               label="Contacts"
//               value={fmtNum(data.totals.contacts)}
//             />
//             <Stat
//               icon={InboxIcon}
//               tint="inbox"
//               label="Unread chats"
//               value={fmtNum(data.inbox.unreadConversations)}
//               sub={<Link to="/inbox">Open inbox</Link>}
//             />
//           </div>
//           <div className="card">
//             <h3 className="mb-4 text-base font-bold text-ink-900">
//               Messages per day
//             </h3>
//             <LineChart
//               series={data.series}
//               lines={[
//                 {
//                   key: "promotional",
//                   label: "Promotional sent",
//                   color: "#10b981",
//                 },
//                 { key: "delivered", label: "Delivered", color: "#3B4FE0" },
//                 { key: "replies", label: "Replies", color: "#d97706" },
//                 { key: "failed", label: "Failed", color: "#dc2626" },
//               ]}
//             />
//           </div>
//           {data.metaPricing && (
//             <div className="card col">
//               <div className="row between">
//                 <h3>Meta WhatsApp pricing (India)</h3>
//                 <span className="muted small">
//                   Rates as of {data.metaPricing.asOf}
//                 </span>
//               </div>
//               <div className="grid g4">
//                 {data.metaPricing.usage.map((l) => (
//                   <div
//                     key={l.key}
//                     className="rounded-xl border border-ink-100 bg-ink-50 p-3"
//                   >
//                     <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
//                       {META_LABELS[l.key]?.[0] || l.key}
//                     </p>
//                     <p className="mt-1 font-display text-xl font-bold text-ink-900">
//                       {l.rate ? inr(l.rate, l.rate < 0.5 ? 3 : 4) : "Free"}
//                     </p>
//                     <p className="mt-0.5 text-xs text-ink-500">
//                       {l.rate
//                         ? "per delivered message"
//                         : META_LABELS[l.key]?.[1]}
//                     </p>
//                     <p className="mt-1 text-xs font-medium text-ink-700">
//                       {fmtNum(l.count)} sent{l.rate ? ` · ${inr(l.cost)}` : ""}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//               <div className="row between small">
//                 <span>
//                   Estimated Meta cost for this period:{" "}
//                   <b>{inr(data.metaPricing.estimatedCost)}</b>{" "}
//                   <span className="muted">
//                     ({inr(data.metaPricing.estimatedTotal)} with{" "}
//                     {data.metaPricing.gstPercent}% GST)
//                   </span>
//                 </span>
//               </div>
//               <p className="muted small" style={{ margin: 0 }}>
//                 Meta bills this directly to the payment method on your own
//                 WhatsApp Business account. It is an upper estimate from the
//                 messages you sent (Meta charges only delivered ones), so your
//                 Meta invoice is the final amount.
//               </p>
//             </div>
//           )}
//           <div className="grid g2">
//             <div className="card col">
//               <h3>
//                 Your plan:{" "}
//                 <span style={{ textTransform: "capitalize" }}>
//                   {me.organization.plan}
//                 </span>{" "}
//                 {me.subscription?.daysLeft != null && (
//                   <span className="muted small">
//                     ({me.subscription.daysLeft} days left)
//                   </span>
//                 )}
//               </h3>
//               {meter("Contacts", "contacts")}
//               {meter("Bulk messages", "bulkMessages")}
//               {meter("Campaigns", "campaigns")}
//               {meter("Team members", "users")}
//             </div>
//             <div className="card col">
//               <h3>WhatsApp numbers</h3>
//               {data.whatsapp.numbers.length === 0 && (
//                 <div className="muted">None connected.</div>
//               )}
//               {data.whatsapp.numbers.map((n) => (
//                 <div key={n.id} className="row between">
//                   <span>{prettyPhone(n.displayPhone)}</span>
//                   <span className="row" style={{ gap: 6 }}>
//                     <Badge v={n.status} />
//                     {n.quality && <Badge v={n.quality}>{n.quality}</Badge>}
//                     {n.sendPaused && <Badge v="red">paused</Badge>}
//                     {n.reconnectRequired && <Badge v="red">reconnect</Badge>}
//                   </span>
//                 </div>
//               ))}
//               <Link to="/whatsapp" className="small">
//                 Manage numbers →
//               </Link>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

import { useState } from "react";
import {
  Bot,
  CheckCheck,
  Eye,
  Inbox as InboxIcon,
  MessageSquareReply,
  Send,
  Users,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { A } from "../api.js";
import { useAuth } from "../auth.jsx";
import {
  Alert,
  Badge,
  ErrorBox,
  Loading,
  PageHead,
  Progress,
  useLoad,
} from "../ui.jsx";
import { fmtNum, prettyPhone } from "../util.js";
import { useSocket } from "../socket.js";
const inr = (n, d = 2) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
const META_LABELS = {
  marketing: ["Marketing", "Offers, promotions, campaigns"],
  utility: ["Utility", "Order / booking / account updates"],
  authentication: ["Authentication", "OTPs and login codes"],
  service: ["Service", "Replies within 24h of a customer message"],
};

const TINT = {
  send: "bg-blue-50 text-blue-600",
  ok: "bg-emerald-50 text-emerald-600",
  read: "bg-sky-50 text-sky-600",
  bad: "bg-red-50 text-red-600",
  reply: "bg-amber-50 text-amber-600",
  ai: "bg-violet-50 text-violet-600",
  users: "bg-indigo-50 text-indigo-600",
  inbox: "bg-rose-50 text-rose-600",
};
function Stat({ label, value, sub, icon: Icon, tint = "send" }) {
  return (
    <div className="card flex items-start gap-4 !p-5">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TINT[tint]}`}
      >
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
          {label}
        </p>
        <p className="mt-1 font-display text-2xl font-bold text-ink-900">
          {value}
        </p>
        {sub && <p className="mt-0.5 text-xs text-ink-500">{sub}</p>}
      </div>
    </div>
  );
}

function LineChart({ series, lines }) {
  const W = 760,
    H = 220,
    P = { l: 38, r: 10, t: 10, b: 24 };
  if (!series.length)
    return <div className="empty small">No data in this period yet.</div>;
  const max = Math.max(
    1,
    ...series.flatMap((d) => lines.map((l) => d[l.key] || 0)),
  );
  const x = (i) =>
    P.l +
    (series.length === 1
      ? (W - P.l - P.r) / 2
      : (i * (W - P.l - P.r)) / (series.length - 1));
  const y = (v) => P.t + (1 - v / max) * (H - P.t - P.b);
  const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
  const step = Math.ceil(series.length / 7);
  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart"
        role="img"
        aria-label="Messages per day"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
            <text
              x={P.l - 6}
              y={y(t) + 4}
              fontSize="10"
              textAnchor="end"
              fill="#64748b"
            >
              {t}
            </text>
          </g>
        ))}
        {series.map((d, i) =>
          i % step === 0 ? (
            <text
              key={d.day}
              x={x(i)}
              y={H - 6}
              fontSize="10"
              textAnchor="middle"
              fill="#64748b"
            >
              {d.day.slice(5)}
            </text>
          ) : null,
        )}
        {lines.map((l) => (
          <polyline
            key={l.key}
            fill="none"
            stroke={l.color}
            strokeWidth="2"
            strokeLinejoin="round"
            points={series
              .map((d, i) => `${x(i)},${y(d[l.key] || 0)}`)
              .join(" ")}
          />
        ))}
        {series.length <= 31 &&
          lines.map((l) =>
            series.map((d, i) => (
              <circle
                key={l.key + i}
                cx={x(i)}
                cy={y(d[l.key] || 0)}
                r="2.5"
                fill={l.color}
              />
            )),
          )}
      </svg>
      <div className="row small" style={{ gap: 16 }}>
        {lines.map((l) => (
          <span key={l.key}>
            <i
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: 3,
                background: l.color,
                marginRight: 6,
              }}
            />
            {l.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { me } = useAuth();
  const [days, setDays] = useState(30);
  const { data, error, loading, reload } = useLoad(() => {
    const to = new Date();
    const from = new Date(to.getTime() - (days - 1) * 86400000);
    return A.get("/dashboard", {
      from: from.toISOString(),
      to: to.toISOString(),
    });
  }, [days]);
  const mb = useLoad(() => {
    const to = new Date();
    const from = new Date(to.getTime() - (days - 1) * 86400000);
    return A.get("/dashboard/meta-billing", {
      from: from.toISOString(),
      to: to.toISOString(),
    }).catch(() => null);
  }, [days]);
  useSocket("campaign:update", () => reload(true));
  useSocket("message:status", () => reload(true));

  const m = data?.messages;
  const { limits, usage } = me;
  const lim = (k) => (limits?.[k] == null ? "Unlimited" : fmtNum(limits[k]));
  const meter = (label, k) => (
    <div key={k}>
      <div className="row between small">
        <span>{label}</span>
        <span className="muted">
          {fmtNum(usage?.[k] || 0)} / {lim(k)}
        </span>
      </div>
      {limits?.[k] != null && (
        <Progress value={usage?.[k] || 0} max={limits[k]} />
      )}
    </div>
  );
  return (
    <>
      <PageHead
        title="Dashboard"
        sub={`Welcome, ${me.user.name.split(" ")[0]}`}
      >
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          style={{ width: "auto" }}
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </PageHead>
      <ErrorBox error={error} retry={reload} />
      {loading && !data && <Loading />}
      {data && (
        <div className="col">
          {data.whatsapp.status !== "connected" && (
            <Alert kind="warn">
              {data.whatsapp.status === "not_connected" ? (
                <>
                  WhatsApp is not connected.{" "}
                  <Link to="/whatsapp">Connect now</Link>
                </>
              ) : (
                <>
                  A WhatsApp number needs attention.{" "}
                  <Link to="/whatsapp">Open WhatsApp settings</Link>
                </>
              )}
            </Alert>
          )}
          {!data.automation.enabled && (
            <Alert kind="info">
              Automation is <b>OFF</b>: the AI will not reply and automatic
              follow-ups are paused. Use the switch at the top to turn it on.
            </Alert>
          )}
          <div className="grid g4">
            <Stat
              icon={Send}
              tint="send"
              label="Promotional messages sent"
              value={fmtNum(m.promotionalSent)}
              sub={`Service: ${fmtNum(m.serviceSent)}`}
            />
            <Stat
              icon={CheckCheck}
              tint="ok"
              label="Delivered"
              value={fmtNum(m.delivered)}
              sub={`${m.deliveryRate}% delivery rate`}
            />
            <Stat
              icon={Eye}
              tint="read"
              label="Read"
              value={fmtNum(m.read)}
              sub={`${m.readRate}% of delivered`}
            />
            <Stat
              icon={XCircle}
              tint="bad"
              label="Failed"
              value={fmtNum(m.failed)}
            />
            <Stat
              icon={MessageSquareReply}
              tint="reply"
              label="Replies received"
              value={fmtNum(m.repliesReceived)}
              sub={`${m.replyRate}% of campaign messages`}
            />
            <Stat
              icon={Bot}
              tint="ai"
              label="AI replies"
              value={fmtNum(data.ai.repliesSent)}
              sub={`${fmtNum(data.ai.repliesAllTime)} all time`}
            />
            <Stat
              icon={Users}
              tint="users"
              label="Contacts"
              value={fmtNum(data.totals.contacts)}
            />
            <Stat
              icon={InboxIcon}
              tint="inbox"
              label="Unread chats"
              value={fmtNum(data.inbox.unreadConversations)}
              sub={<Link to="/inbox">Open inbox</Link>}
            />
          </div>
          <div className="card">
            <h3 className="mb-4 text-base font-bold text-ink-900">
              Messages per day
            </h3>
            <LineChart
              series={data.series}
              lines={[
                {
                  key: "promotional",
                  label: "Promotional sent",
                  color: "#10b981",
                },
                { key: "delivered", label: "Delivered", color: "#3B4FE0" },
                { key: "replies", label: "Replies", color: "#d97706" },
                { key: "failed", label: "Failed", color: "#dc2626" },
              ]}
            />
          </div>
          {data.metaPricing && (
            <div className="card col">
              <div className="row between">
                <h3>Meta WhatsApp pricing (India)</h3>
                <span className="muted small">
                  Rates as of {data.metaPricing.asOf}
                </span>
              </div>
              <div className="grid g4">
                {data.metaPricing.usage.map((l) => (
                  <div
                    key={l.key}
                    className="rounded-xl border border-ink-100 bg-ink-50 p-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                      {META_LABELS[l.key]?.[0] || l.key}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-ink-900">
                      {l.rate ? inr(l.rate, l.rate < 0.5 ? 3 : 4) : "Free"}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {l.rate
                        ? "per delivered message"
                        : META_LABELS[l.key]?.[1]}
                    </p>
                    <p className="mt-1 text-xs font-medium text-ink-700">
                      {fmtNum(l.count)} sent{l.rate ? ` · ${inr(l.cost)}` : ""}
                    </p>
                  </div>
                ))}
              </div>
              <div className="row between small">
                <span>
                  Estimated Meta cost for this period:{" "}
                  <b>{inr(data.metaPricing.estimatedCost)}</b>{" "}
                  <span className="muted">
                    ({inr(data.metaPricing.estimatedTotal)} with{" "}
                    {data.metaPricing.gstPercent}% GST)
                  </span>
                </span>
              </div>
              {mb.data?.connected && (
                <div
                  className="rounded-xl border border-ink-100 p-3 col"
                  style={{ gap: 8 }}
                >
                  <div className="row between">
                    <b className="text-sm">From your Meta account</b>
                    <button className="btn sm" onClick={() => mb.reload(true)}>
                      Refresh
                    </button>
                  </div>
                  <div className="row small" style={{ gap: 8 }}>
                    <span>Payment method on Meta:</span>
                    {mb.data.paymentMethod.attached === true && (
                      <Badge v="green">Added</Badge>
                    )}
                    {mb.data.paymentMethod.attached === false && (
                      <>
                        <Badge v="red">Not added</Badge>
                        <a
                          className="font-semibold text-brand-600"
                          href="https://business.facebook.com/billing_hub/payment_methods"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Add card
                        </a>
                      </>
                    )}
                    {mb.data.paymentMethod.attached === null && (
                      <span className="muted">
                        Could not check
                        {mb.data.paymentMethod.wabas?.[0]?.error
                          ? `: ${mb.data.paymentMethod.wabas[0].error}`
                          : ""}
                      </span>
                    )}
                  </div>
                  {mb.data.paymentMethod.attached === false && (
                    <Alert kind="warn">
                      Meta needs a payment method on your WhatsApp Business
                      account to send marketing and utility messages. Add a
                      card, then press Refresh.
                    </Alert>
                  )}
                  {mb.data.usage.available ? (
                    <div className="small">
                      Actual Meta charges (this period):{" "}
                      <b>{inr(mb.data.usage.totalCost)}</b>{" "}
                      <span className="muted">
                        before GST · {mb.data.currency}
                      </span>
                      <div className="muted" style={{ marginTop: 4 }}>
                        {Object.entries(mb.data.usage.categories)
                          .map(
                            ([k, v]) =>
                              `${k}: ${fmtNum(v.volume)} msgs${v.cost ? ` · ${inr(v.cost)}` : ""}`,
                          )
                          .join("   |   ") ||
                          "No billable messages in this period."}
                      </div>
                    </div>
                  ) : (
                    <div className="muted small">
                      {mb.data.usage.error
                        ? `Meta billing figures are not available right now: ${mb.data.usage.error}`
                        : "No data from Meta yet."}
                    </div>
                  )}
                </div>
              )}
              <p className="muted small" style={{ margin: 0 }}>
                Meta bills this directly to the payment method on your own
                WhatsApp Business account. It is an upper estimate from the
                messages you sent (Meta charges only delivered ones), so your
                Meta invoice is the final amount.
              </p>
            </div>
          )}
          <div className="grid g2">
            <div className="card col">
              <h3>
                {me.organization.lifetimeFreeAccess ? "Usage (lifetime free access)" : <>Your plan:{" "}
                <span style={{ textTransform: "capitalize" }}>
                  {me.organization.plan}
                </span>{" "}
                {me.subscription?.daysLeft != null && (
                  <span className="muted small">
                    ({me.subscription.daysLeft} days left)
                  </span>
                )}</>}
              </h3>
              {meter("Contacts", "contacts")}
              {meter("Bulk messages", "bulkMessages")}
              {meter("Campaigns", "campaigns")}
              {meter("Team members", "users")}
            </div>
            <div className="card col">
              <h3>WhatsApp numbers</h3>
              {data.whatsapp.numbers.length === 0 && (
                <div className="muted">None connected.</div>
              )}
              {data.whatsapp.numbers.map((n) => (
                <div key={n.id} className="row between">
                  <span>{prettyPhone(n.displayPhone)}</span>
                  <span className="row" style={{ gap: 6 }}>
                    <Badge v={n.status} />
                    {n.quality && <Badge v={n.quality}>{n.quality}</Badge>}
                    {n.sendPaused && <Badge v="red">paused</Badge>}
                    {n.reconnectRequired && <Badge v="red">reconnect</Badge>}
                  </span>
                </div>
              ))}
              <Link to="/whatsapp" className="small">
                Manage numbers →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
