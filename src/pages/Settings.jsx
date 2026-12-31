import { useSearchParams } from "react-router-dom";
// import { useEffect, useState } from "react";
// import { A } from "../api.js";
// import { useAuth } from "../auth.jsx";
// import { Alert, Badge, Confirm, ErrorBox, Field, Loading, Modal, PageHead, Pager, Progress, Tabs, Switch, useLoad, useSubmit, useToast } from "../ui.jsx";
// import { COUNTRIES, TIMEZONES, cap, fmtDate, fmtDay, fmtNum } from "../util.js";

// function Profile() {
//   const { me, loadMe, isOwner } = useAuth();
//   const toast = useToast();
//   const [f, setF] = useState({ name: me.user.name, phone: me.user.phone ? `+${me.user.phone}` : "", orgName: me.organization.name, country: me.organization.country, timezone: me.organization.timezone });
//   const { run, busy, errors } = useSubmit(async () => {
//     await A.patch("/auth/me", { name: f.name, ...(f.phone ? { phone: f.phone } : {}), ...(isOwner ? { organization: { name: f.orgName, country: f.country, timezone: f.timezone } } : {}) });
//     await loadMe(); toast.ok("Profile updated.");
//   });
//   const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
//   const chg = useSubmit(async () => { await A.post("/auth/change-password", pw); setPw({ currentPassword: "", newPassword: "" }); toast.ok("Password changed. Other devices were signed out."); });
//   return (
//     <div className="grid g2" style={{ alignItems: "start" }}>
//       <div className="card col">
//         <h3>Your profile</h3>
//         <Field label="Name" error={errors.name}><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
//         <Field label="Email"><input value={me.user.email} disabled /></Field>
//         <Field label="Mobile number" error={errors.phone}><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
//         <h3 style={{ marginTop: 8 }}>Workspace</h3>
//         <Field label="Business name"><input value={f.orgName} disabled={!isOwner} onChange={(e) => setF({ ...f, orgName: e.target.value })} /></Field>
//         <div className="grid g2"><Field label="Country"><select disabled={!isOwner} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })}>{COUNTRIES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}{!COUNTRIES.some(([c]) => c === f.country) && <option>{f.country}</option>}</select></Field>
//           <Field label="Timezone"><select disabled={!isOwner} value={f.timezone} onChange={(e) => setF({ ...f, timezone: e.target.value })}>{TIMEZONES.map((t) => <option key={t}>{t}</option>)}</select></Field></div>
//         <div><button className="btn primary" disabled={busy} onClick={run}>{busy ? "Saving..." : "Save changes"}</button></div>
//       </div>
//       <form className="card col" onSubmit={(e) => { e.preventDefault(); chg.run(); }}>
//         <h3>Change password</h3>
//         <Field label="Current password" error={chg.errors.currentPassword}><input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
//         <Field label="New password" hint="At least 8 characters, with a letter and a number" error={chg.errors.newPassword}><input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
//         <div><button className="btn primary" disabled={chg.busy || !pw.currentPassword || pw.newPassword.length < 8}>{chg.busy ? "Changing..." : "Change password"}</button></div>
//       </form>
//     </div>
//   );
// }

// function Sending() {
//   const { me, isOwner, loadMe } = useAuth();
//   const toast = useToast();
//   const sw = me.organization.sendWindow || { enabled: false, start: "09:00", end: "20:00" };
//   const [f, setF] = useState({ enabled: !!sw.enabled, start: sw.start || "09:00", end: sw.end || "20:00" });
//   const { run, busy } = useSubmit(async () => { await A.patch("/settings", { sendWindow: f }); await loadMe(); toast.ok("Send window saved."); });
//   return (
//     <div className="card col" style={{ maxWidth: 560 }}>
//       <h3>Send window</h3>
//       <div className="muted">Campaigns and automatic follow-ups only send inside this daily window, in your timezone ({me.organization.timezone}). Messages outside it wait until it opens. Replies to customers who write to you are never delayed.</div>
//       <div className="row"><Switch on={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} disabled={!isOwner} label="Send window" /><b>{f.enabled ? "Enabled" : "Disabled (send any time)"}</b></div>
//       {f.enabled && <div className="grid g2"><Field label="From"><input type="time" value={f.start} disabled={!isOwner} onChange={(e) => setF({ ...f, start: e.target.value })} /></Field><Field label="To"><input type="time" value={f.end} disabled={!isOwner} onChange={(e) => setF({ ...f, end: e.target.value })} /></Field></div>}
//       {isOwner ? <div><button className="btn primary" disabled={busy} onClick={run}>Save</button></div> : <Alert kind="info">Only the owner can change this.</Alert>}
//     </div>
//   );
// }

// function Plan() {
//   const plan = useLoad(() => A.get("/settings/plan"), []);
//   if (plan.loading && !plan.data) return <Loading />;
//   if (plan.error) return <ErrorBox error={plan.error} retry={plan.reload} />;
//   const p = plan.data; const sub = p.subscription;
//   const rows = [["Contacts", "contacts"], ["Bulk messages", "bulkMessages"], ["Campaigns", "campaigns"], ["Team members", "users"]];
//   return (
//     <div className="card col" style={{ maxWidth: 640 }}>
//       <div className="row between"><h3 style={{ textTransform: "capitalize" }}>{p.code} plan</h3><Badge v={sub?.state === "active" ? "green" : "red"}>{sub?.state === "active" ? "Active" : cap(sub?.state)}</Badge></div>
//       <div className="muted">{sub?.expiresAt ? `${sub.state === "active" ? "Valid until" : "Ended on"} ${fmtDay(sub.expiresAt)}${sub.daysLeft != null && sub.state === "active" ? ` (${sub.daysLeft} days left)` : ""}` : "No expiry"} · usage counts {p.period === "trial_total" ? "for the whole trial" : "per month"}</div>
//       {rows.map(([l, k]) => <div key={k}><div className="row between small"><span>{l}</span><span className="muted">{fmtNum(p.usage?.[k] || 0)} / {p.limits?.[k] == null ? "Unlimited" : fmtNum(p.limits[k])}</span></div>{p.limits?.[k] != null && <Progress value={p.usage?.[k] || 0} max={p.limits[k]} />}</div>)}
//       {p.limits?.aiRepliesPerContact != null && <div className="small muted">AI replies per contact: {fmtNum(p.limits.aiRepliesPerContact)}</div>}
//       <Alert kind="info">To upgrade or renew, contact support. {p.billing?.message || ""}</Alert>
//     </div>
//   );
// }

// function Team() {
//   const { isOwner, me } = useAuth();
//   const toast = useToast();
//   const { data, error, loading, reload } = useLoad(() => A.get("/team"), []);
//   const [inv, setInv] = useState(null);
//   const [off, setOff] = useState(null);
//   const { run, busy, errors } = useSubmit(async () => { const r = await A.postM("/team/invite", inv); toast.ok(r.message); setInv(null); reload(true); });
//   const act = async (id, what, msg) => { try { await A.post(`/team/${id}/${what}`); toast.ok(msg); reload(true); } catch (e) { toast.err(e); } };
//   if (loading && !data) return <Loading />;
//   return (
//     <>
//       <div className="row between mb"><div className="muted">Members can manage contacts, campaigns, inbox and leads. Only the owner manages WhatsApp numbers, team and settings.</div>{isOwner && <button className="btn primary" onClick={() => setInv({ email: "", name: "" })}>+ Invite member</button>}</div>
//       <ErrorBox error={error} retry={reload} />
//       <div className="card flush"><div className="tw"><table className="t"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Last login</th><th /></tr></thead><tbody>
//         {data?.items.map((u) => <tr key={u.id}><td><b>{u.name || "-"}</b><div className="muted small">{u.email}</div></td><td><Badge v={u.role} /></td><td><Badge v={u.status} /></td><td className="small muted">{fmtDate(u.lastLoginAt)}</td>
//           <td className="right nowrap">{isOwner && u.id !== me.user.id && u.role !== "owner" && <>
//             {u.status === "invited" && <button className="btn sm" onClick={() => act(u.id, "resend", "Invitation sent again.")}>Resend invite</button>} {u.status === "deactivated" ? <button className="btn sm" onClick={() => act(u.id, "reactivate", "Member reactivated.")}>Reactivate</button> : <button className="btn sm danger" onClick={() => setOff(u)}>Deactivate</button>}</>}</td></tr>)}
//       </tbody></table></div></div>
//       {inv && <Modal title="Invite a team member" onClose={() => setInv(null)} footer={<><button className="btn" onClick={() => setInv(null)}>Cancel</button><button className="btn primary" disabled={busy || !inv.email} onClick={run}>{busy ? "Sending..." : "Send invite"}</button></>}><div className="col"><Field label="Email" error={errors.email}><input type="email" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} autoFocus /></Field><Field label="Name (optional)"><input value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} /></Field></div></Modal>}
//       {off && <Confirm danger title="Deactivate member?" confirmText="Deactivate" message={`${off.name || off.email} will be signed out and lose access immediately. You can reactivate them later.`} onClose={() => setOff(null)} onConfirm={async () => { await A.post(`/team/${off.id}/deactivate`); toast.ok("Member deactivated."); reload(true); }} />}
//     </>
//   );
// }

// function Audit() {
//   const [page, setPage] = useState(1);
//   const { data, error, loading } = useLoad(() => A.get("/settings/audit-logs", { page, limit: 30 }), [page]);
//   return (
//     <div className="card flush">
//       <ErrorBox error={error} />
//       {loading && !data ? <Loading /> : <div className="tw"><table className="t"><thead><tr><th>When</th><th>Action</th><th>Details</th></tr></thead><tbody>
//         {data?.items.map((a) => <tr key={a.id}><td className="small nowrap">{fmtDate(a.createdAt)}</td><td><code>{a.action}</code></td><td className="small muted ellipsis" style={{ maxWidth: 420 }}>{a.meta ? JSON.stringify(a.meta) : ""}</td></tr>)}
//       </tbody></table></div>}
//       {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
//     </div>
//   );
// }

// export default function Settings() {
//   const { isOwner } = useAuth();
//   const [tab, setTab] = useState("profile");
//   useEffect(() => { window.scrollTo(0, 0); }, [tab]);
//   return (
//     <>
//       <PageHead title="Settings" />
//       <Tabs tabs={[["profile", "Profile & workspace"], ["sending", "Send window"], ["plan", "Plan & usage"], ["team", "Team"], ...(isOwner ? [["audit", "Activity log"]] : [])]} value={tab} onChange={setTab} />
//       {tab === "profile" && <Profile />}
//       {tab === "sending" && <Sending />}
//       {tab === "plan" && <Plan />}
//       {tab === "team" && <Team />}
//       {tab === "audit" && isOwner && <Audit />}
//     </>
//   );
// }

import { useEffect, useState } from "react";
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
  Pager,
  Progress,
  Tabs,
  Switch,
  useLoad,
  useSubmit,
  useToast,
} from "../ui.jsx";
import { COUNTRIES, TIMEZONES, cap, fmtDate, fmtDay, fmtNum } from "../util.js";

function Profile() {
  const { me, loadMe, isOwner } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({
    name: me.user.name,
    phone: me.user.phone ? `+${me.user.phone}` : "",
    orgName: me.organization.name,
    country: me.organization.country,
    timezone: me.organization.timezone,
  });
  const { run, busy, errors } = useSubmit(async () => {
    await A.patch("/auth/me", {
      name: f.name,
      ...(f.phone ? { phone: f.phone } : {}),
      ...(isOwner
        ? {
            organization: {
              name: f.orgName,
              country: f.country,
              timezone: f.timezone,
            },
          }
        : {}),
    });
    await loadMe();
    toast.ok("Profile updated.");
  });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const chg = useSubmit(async () => {
    await A.post("/auth/change-password", pw);
    setPw({ currentPassword: "", newPassword: "" });
    toast.ok("Password changed. Other devices were signed out.");
  });
  return (
    <div className="grid g2" style={{ alignItems: "start" }}>
      <div className="card col">
        <h3>Your profile</h3>
        <Field label="Name" error={errors.name}>
          <input
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
        </Field>
        <Field label="Email">
          <input value={me.user.email} disabled />
        </Field>
        <Field label="Mobile number" error={errors.phone}>
          <input
            value={f.phone}
            onChange={(e) => setF({ ...f, phone: e.target.value })}
          />
        </Field>
        <h3 style={{ marginTop: 8 }}>Workspace</h3>
        <Field label="Business name">
          <input
            value={f.orgName}
            disabled={!isOwner}
            onChange={(e) => setF({ ...f, orgName: e.target.value })}
          />
        </Field>
        <div className="grid g2">
          <Field label="Country">
            <select
              disabled={!isOwner}
              value={f.country}
              onChange={(e) => setF({ ...f, country: e.target.value })}
            >
              {COUNTRIES.map(([c, n]) => (
                <option key={c} value={c}>
                  {n}
                </option>
              ))}
              {!COUNTRIES.some(([c]) => c === f.country) && (
                <option>{f.country}</option>
              )}
            </select>
          </Field>
          <Field label="Timezone">
            <select
              disabled={!isOwner}
              value={f.timezone}
              onChange={(e) => setF({ ...f, timezone: e.target.value })}
            >
              {TIMEZONES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <div>
          <button className="btn primary" disabled={busy} onClick={run}>
            {busy ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
      <form
        className="card col"
        onSubmit={(e) => {
          e.preventDefault();
          chg.run();
        }}
      >
        <h3>Change password</h3>
        <Field label="Current password" error={chg.errors.currentPassword}>
          <input
            type="password"
            autoComplete="current-password"
            value={pw.currentPassword}
            onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
          />
        </Field>
        <Field
          label="New password"
          hint="At least 8 characters, with a letter and a number"
          error={chg.errors.newPassword}
        >
          <input
            type="password"
            autoComplete="new-password"
            value={pw.newPassword}
            onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
          />
        </Field>
        <div>
          <button
            className="btn primary"
            disabled={
              chg.busy || !pw.currentPassword || pw.newPassword.length < 8
            }
          >
            {chg.busy ? "Changing..." : "Change password"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Sending() {
  const { me, isOwner, loadMe } = useAuth();
  const toast = useToast();
  const sw = me.organization.sendWindow || {
    enabled: false,
    start: "09:00",
    end: "20:00",
  };
  const [f, setF] = useState({
    enabled: !!sw.enabled,
    start: sw.start || "09:00",
    end: sw.end || "20:00",
  });
  const { run, busy } = useSubmit(async () => {
    await A.patch("/settings", { sendWindow: f });
    await loadMe();
    toast.ok("Send window saved.");
  });
  return (
    <div className="card col" style={{ maxWidth: 560 }}>
      <h3>Send window</h3>
      <div className="muted">
        Campaigns and automatic follow-ups only send inside this daily window,
        in your timezone ({me.organization.timezone}). Messages outside it wait
        until it opens. Replies to customers who write to you are never delayed.
      </div>
      <div className="row">
        <Switch
          on={f.enabled}
          onChange={(v) => setF({ ...f, enabled: v })}
          disabled={!isOwner}
          label="Send window"
        />
        <b>{f.enabled ? "Enabled" : "Disabled (send any time)"}</b>
      </div>
      {f.enabled && (
        <div className="grid g2">
          <Field label="From">
            <input
              type="time"
              value={f.start}
              disabled={!isOwner}
              onChange={(e) => setF({ ...f, start: e.target.value })}
            />
          </Field>
          <Field label="To">
            <input
              type="time"
              value={f.end}
              disabled={!isOwner}
              onChange={(e) => setF({ ...f, end: e.target.value })}
            />
          </Field>
        </div>
      )}
      {isOwner ? (
        <div>
          <button className="btn primary" disabled={busy} onClick={run}>
            Save
          </button>
        </div>
      ) : (
        <Alert kind="info">Only the owner can change this.</Alert>
      )}
    </div>
  );
}

const inrFmt = (n) =>
  `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const el = document.createElement("script");
    el.src = "https://checkout.razorpay.com/v1/checkout.js";
    el.onload = () => resolve(true);
    el.onerror = () => resolve(false);
    document.body.appendChild(el);
  });
}

function BuyPlans({ isOwner, onPaid }) {
  const toast = useToast();
  const { loadMe } = useAuth();
  const q = useLoad(() => A.get("/billing/plans"), []);
  const [period, setPeriod] = useState(1);
  const [busy, setBusy] = useState("");
  if (q.loading && !q.data) return <Loading />;
  if (q.error || !q.data) return null;
  const { billing, plans, current } = q.data;
  const buy = async (plan) => {
    setBusy(plan.code);
    try {
      if (!(await loadRazorpay()))
        throw new Error(
          "Could not load the payment window. Check your internet connection or ad blocker.",
        );
      const o = await A.post("/billing/checkout", {
        plan: plan.code,
        months: period,
      });
      const rz = new window.Razorpay({
        key: o.keyId,
        order_id: o.orderId,
        amount: o.amount,
        currency: o.currency,
        name: o.name,
        description: o.description,
        prefill: o.prefill,
        theme: { color: "#059669" },
        handler: async (r) => {
          try {
            await A.post("/billing/verify", {
              orderId: r.razorpay_order_id,
              paymentId: r.razorpay_payment_id,
              signature: r.razorpay_signature,
            });
            toast.ok("Payment successful. Your plan is active.");
            await loadMe().catch(() => {});
            onPaid();
            q.reload(true);
          } catch (e) {
            toast.err(e);
          }
        },
        modal: { ondismiss: () => setBusy("") },
      });
      rz.on("payment.failed", (r) =>
        toast.err(
          new Error(
            r?.error?.description || "Payment failed. Please try again.",
          ),
        ),
      );
      rz.open();
    } catch (e) {
      toast.err(e);
    } finally {
      setBusy("");
    }
  };
  if (!billing?.paymentsEnabled)
    return <Alert kind="info">To upgrade or renew, contact support.</Alert>;
  const anyYearly = plans.some((p) => p.price.yearly);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row between">
        <b>Upgrade or renew</b>
        {anyYearly && (
          <div className="row" style={{ gap: 6 }}>
            <button
              className={`btn sm ${period === 1 ? "primary" : ""}`}
              onClick={() => setPeriod(1)}
            >
              Monthly
            </button>
            <button
              className={`btn sm ${period === 12 ? "primary" : ""}`}
              onClick={() => setPeriod(12)}
            >
              Yearly
            </button>
          </div>
        )}
      </div>
      <div className="grid g2">
        {plans.map((pl) => {
          const price = period === 12 ? pl.price.yearly : pl.price.monthly;
          return (
            <div key={pl.code} className="rounded-xl border border-ink-200 p-3">
              <div className="row between">
                <b>{pl.name}</b>
                {current.plan === pl.code && <Badge v="green">Current</Badge>}
              </div>
              <p className="font-display text-xl font-bold">
                {price ? (
                  <>
                    {inrFmt(price)}
                    <span className="muted small">
                      {" "}
                      / {period === 12 ? "year" : "month"}
                    </span>
                  </>
                ) : (
                  "Contact us"
                )}
              </p>
              <p className="muted small" style={{ margin: "4px 0 8px" }}>
                {pl.limits.contacts == null
                  ? "Unlimited"
                  : fmtNum(pl.limits.contacts)}{" "}
                contacts ·{" "}
                {pl.limits.bulkMessages == null
                  ? "Unlimited"
                  : fmtNum(pl.limits.bulkMessages)}{" "}
                bulk messages / month ·{" "}
                {pl.limits.users == null ? "Unlimited" : pl.limits.users} team
                members
              </p>
              {price && isOwner ? (
                <button
                  className="btn primary sm"
                  disabled={!!busy}
                  onClick={() => buy(pl)}
                >
                  {busy === pl.code
                    ? "Opening..."
                    : current.plan === pl.code
                      ? "Renew"
                      : "Choose plan"}
                </button>
              ) : price ? (
                <span className="muted small">Only the owner can pay.</span>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="muted small" style={{ margin: 0 }}>
        Payments are processed securely by Razorpay. Your plan is activated as
        soon as the payment is confirmed. WhatsApp message charges are billed
        separately by Meta.
      </p>
    </div>
  );
}

function Plan() {
  const { isOwner } = useAuth();
  const plan = useLoad(() => A.get("/settings/plan"), []);
  if (plan.loading && !plan.data) return <Loading />;
  if (plan.error) return <ErrorBox error={plan.error} retry={plan.reload} />;
  const p = plan.data;
  const sub = p.subscription;
  const rows = [
    ["Contacts", "contacts"],
    ["Bulk messages", "bulkMessages"],
    ["Campaigns", "campaigns"],
    ["Team members", "users"],
  ];
  return (
    <div className="card col" style={{ maxWidth: 760 }}>
      <div className="row between">
        <h3 style={{ textTransform: "capitalize" }}>{p.code} plan</h3>
        <Badge v={sub?.state === "active" ? "green" : "red"}>
          {sub?.state === "active" ? "Active" : cap(sub?.state)}
        </Badge>
      </div>
      <div className="muted">
        {sub?.expiresAt
          ? `${sub.state === "active" ? "Valid until" : "Ended on"} ${fmtDay(sub.expiresAt)}${sub.daysLeft != null && sub.state === "active" ? ` (${sub.daysLeft} days left)` : ""}`
          : "No expiry"}{" "}
        · usage counts{" "}
        {p.period === "trial_total" ? "for the whole trial" : "per month"}
      </div>
      {rows.map(([l, k]) => (
        <div key={k}>
          <div className="row between small">
            <span>{l}</span>
            <span className="muted">
              {fmtNum(p.usage?.[k] || 0)} /{" "}
              {p.limits?.[k] == null ? "Unlimited" : fmtNum(p.limits[k])}
            </span>
          </div>
          {p.limits?.[k] != null && (
            <Progress value={p.usage?.[k] || 0} max={p.limits[k]} />
          )}
        </div>
      ))}
      {p.limits?.aiRepliesPerContact != null && (
        <div className="small muted">
          AI replies per contact: {fmtNum(p.limits.aiRepliesPerContact)}
        </div>
      )}
      <BuyPlans isOwner={isOwner} onPaid={() => plan.reload(true)} />
    </div>
  );
}

function Team() {
  const { isOwner, me } = useAuth();
  const toast = useToast();
  const { data, error, loading, reload } = useLoad(() => A.get("/team"), []);
  const [inv, setInv] = useState(null);
  const [off, setOff] = useState(null);
  const { run, busy, errors } = useSubmit(async () => {
    const r = await A.postM("/team/invite", inv);
    toast.ok(r.message);
    setInv(null);
    reload(true);
  });
  const act = async (id, what, msg) => {
    try {
      await A.post(`/team/${id}/${what}`);
      toast.ok(msg);
      reload(true);
    } catch (e) {
      toast.err(e);
    }
  };
  if (loading && !data) return <Loading />;
  return (
    <>
      <div className="row between mb">
        <div className="muted">
          Members can manage contacts, campaigns, inbox and leads. Only the
          owner manages WhatsApp numbers, team and settings.
        </div>
        {isOwner && (
          <button
            className="btn primary"
            onClick={() => setInv({ email: "", name: "" })}
          >
            + Invite member
          </button>
        )}
      </div>
      <ErrorBox error={error} retry={reload} />
      <div className="card flush">
        <div className="tw">
          <table className="t">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last login</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data?.items.map((u) => (
                <tr key={u.id}>
                  <td>
                    <b>{u.name || "-"}</b>
                    <div className="muted small">{u.email}</div>
                  </td>
                  <td>
                    <Badge v={u.role} />
                  </td>
                  <td>
                    <Badge v={u.status} />
                  </td>
                  <td className="small muted">{fmtDate(u.lastLoginAt)}</td>
                  <td className="right nowrap">
                    {isOwner && u.id !== me.user.id && u.role !== "owner" && (
                      <>
                        {u.status === "invited" && (
                          <button
                            className="btn sm"
                            onClick={() =>
                              act(u.id, "resend", "Invitation sent again.")
                            }
                          >
                            Resend invite
                          </button>
                        )}{" "}
                        {u.status === "deactivated" ? (
                          <button
                            className="btn sm"
                            onClick={() =>
                              act(u.id, "reactivate", "Member reactivated.")
                            }
                          >
                            Reactivate
                          </button>
                        ) : (
                          <button
                            className="btn sm danger"
                            onClick={() => setOff(u)}
                          >
                            Deactivate
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {inv && (
        <Modal
          title="Invite a team member"
          onClose={() => setInv(null)}
          footer={
            <>
              <button className="btn" onClick={() => setInv(null)}>
                Cancel
              </button>
              <button
                className="btn primary"
                disabled={busy || !inv.email}
                onClick={run}
              >
                {busy ? "Sending..." : "Send invite"}
              </button>
            </>
          }
        >
          <div className="col">
            <Field label="Email" error={errors.email}>
              <input
                type="email"
                value={inv.email}
                onChange={(e) => setInv({ ...inv, email: e.target.value })}
                autoFocus
              />
            </Field>
            <Field label="Name (optional)">
              <input
                value={inv.name}
                onChange={(e) => setInv({ ...inv, name: e.target.value })}
              />
            </Field>
          </div>
        </Modal>
      )}
      {off && (
        <Confirm
          danger
          title="Deactivate member?"
          confirmText="Deactivate"
          message={`${off.name || off.email} will be signed out and lose access immediately. You can reactivate them later.`}
          onClose={() => setOff(null)}
          onConfirm={async () => {
            await A.post(`/team/${off.id}/deactivate`);
            toast.ok("Member deactivated.");
            reload(true);
          }}
        />
      )}
    </>
  );
}

function Audit() {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useLoad(
    () => A.get("/settings/audit-logs", { page, limit: 30 }),
    [page],
  );
  return (
    <div className="card flush">
      <ErrorBox error={error} />
      {loading && !data ? (
        <Loading />
      ) : (
        <div className="tw">
          <table className="t">
            <thead>
              <tr>
                <th>When</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((a) => (
                <tr key={a.id}>
                  <td className="small nowrap">{fmtDate(a.createdAt)}</td>
                  <td>
                    <code>{a.action}</code>
                  </td>
                  <td
                    className="small muted ellipsis"
                    style={{ maxWidth: 420 }}
                  >
                    {a.meta ? JSON.stringify(a.meta) : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && (
        <Pager
          page={data.page}
          pages={data.pages}
          total={data.total}
          onPage={setPage}
        />
      )}
    </div>
  );
}

function OwnerControls() {
  const [email, setEmail] = useState("");
  const [user, setUser] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (fn, ok) => {
    setBusy(true); setMsg(null);
    try { setUser(await fn()); if (ok) setMsg({ kind: "ok", text: ok }); }
    catch (e) { setUser(null); setMsg({ kind: "err", text: e.message }); }
    finally { setBusy(false); }
  };
  const value = email.trim().toLowerCase();
  const check = () => run(() => A.get("/owner/lifetime-access", { email: value }));
  const change = (enabled) => run(() => A.put("/owner/lifetime-access", { email: value, enabled }), `Lifetime free access ${enabled ? "enabled" : "disabled"} for ${value}.`);
  return (
    <div className="card col" style={{ maxWidth: 760 }}>
      <h3>Lifetime free access</h3>
      <label className="f">Client's registered email
        <input type="email" value={email} placeholder="client@example.com" onChange={(e) => { setEmail(e.target.value); setUser(null); setMsg(null); }} />
      </label>
      <div className="row">
        <button type="button" className="btn" disabled={busy || !value} onClick={check}>Check user</button>
        <button type="button" className="btn primary" disabled={busy || !value} onClick={() => change(true)}>Enable lifetime free access</button>
        <button type="button" className="btn danger" disabled={busy || !value} onClick={() => change(false)}>Disable lifetime free access</button>
      </div>
      {msg && <div role="status" style={{ color: msg.kind === "ok" ? "#047857" : "#dc2626" }}>{msg.text}</div>}
      {user && <div><b>{user.name || user.email}</b> ({user.email}): lifetime access is <b>{user.lifetimeFreeAccess ? "ON" : "OFF"}</b></div>}
    </div>
  );
}

export default function Settings() {
  const { me } = useAuth();
  const lifetime = !!me?.organization?.lifetimeFreeAccess;
  const { isOwner } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "profile";
  const setTab = (t) => setParams({ tab: t });
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);
  return (
    <>
      <PageHead title="Settings" />
      <Tabs
        tabs={[
          ["profile", "Profile & workspace"],
          ...(lifetime ? [] : [["plan", "Plan & usage"]]),
          ...(me?.isAppOwner ? [["owner", "Owner controls"]] : []),
          ["team", "Team"],
          ...(isOwner ? [["audit", "Activity log"]] : []),
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "profile" && <Profile />}
      {tab === "sending" && <Sending />}
      {tab === "plan" && (lifetime ? <Profile /> : <Plan />)}
      {tab === "owner" && me?.isAppOwner && <OwnerControls />}
      {tab === "team" && <Team />}
      {tab === "audit" && isOwner && <Audit />}
    </>
  );
}
