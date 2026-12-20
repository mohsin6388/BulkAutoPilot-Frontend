import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { A } from "../api.js";
import { useAuth } from "../auth.jsx";
import { ArrowRight, Bot, MessageCircle, Send, ShieldCheck } from "lucide-react";
import { Alert, Field, Spinner, useSubmit, useToast } from "../ui.jsx";
import { COUNTRIES, PRODUCT, TIMEZONES, detectTz } from "../util.js";

const POINTS = [
  [Send, "Bulk WhatsApp campaigns", "Upload contacts, pick an approved template, launch in minutes."],
  [Bot, "AI auto-reply", "Your own script answers customers 24x7 and hands hot leads to you."],
  [ShieldCheck, "Your own WhatsApp number", "Every workspace connects its own number. Nothing is shared."],
];

function Hero() {
  return (
    <aside className="relative hidden overflow-hidden bg-[#eff4fc] lg:flex lg:flex-col lg:justify-center lg:px-14 xl:px-20">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="relative max-w-xl">
        <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-lp-ink xl:text-[2.75rem]">Reach every customer on WhatsApp. <span className="text-lp-teal">Let AI do the replying.</span></h2>
        <div className="mt-8 rounded-3xl bg-white/80 p-5 shadow-elevated ring-1 ring-white">
          <div className="flex flex-col gap-2.5">
            <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-white px-4 py-2.5 text-sm text-ink-700 shadow-card">Hi! Is the offer still on? 👋</div>
            <div className="max-w-[80%] self-end rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-4 py-2.5 text-sm text-ink-800 shadow-card">Yes! It runs till Sunday. Want me to share the details?</div>
            <div className="max-w-[60%] rounded-2xl rounded-tl-sm bg-white px-4 py-2.5 text-sm text-ink-700 shadow-card">Please do 🙏</div>
            <span className="self-end rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">AI replied in 3s</span>
          </div>
        </div>
        <ul className="mt-8 space-y-4">
          {POINTS.map(([Icon, t, d]) => (
            <li key={t} className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lp-teal shadow-card"><Icon size={18} /></span>
              <div><p className="text-sm font-semibold text-lp-ink">{t}</p><p className="text-sm text-slate-500">{d}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export const BrandMark = () => (
  <span className="inline-flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white shadow-lg shadow-blue-500/30"><MessageCircle size={19} /></span>
    <span className="bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8] bg-clip-text font-display text-xl font-extrabold tracking-tight text-transparent">{PRODUCT}</span>
  </span>
);

const Shell = ({ title, sub, children, wide }) => (
  <div className="flex min-h-screen flex-col bg-white font-body">
    <header className="flex items-center justify-between px-5 py-4 sm:px-8"><BrandMark /></header>
    <div className="grid flex-1 lg:grid-cols-[minmax(460px,0.85fr)_1.15fr]">
      <main className="flex items-center justify-center px-5 py-8 sm:px-8">
        <div className={`w-full ${wide ? "max-w-[560px]" : "max-w-[380px]"}`}>
          <h1 className="font-display text-[28px] font-extrabold tracking-tight text-lp-ink">{title}</h1>
          {sub && <p className="mt-1.5 text-sm text-slate-500">{sub}</p>}
          <div className="mt-6 flex flex-col gap-4 [&_a]:font-semibold [&_a]:text-lp-teal [&_a:hover]:underline [&_label.f]:text-lp-ink [&_input:not([type=checkbox])]:rounded-xl [&_input:not([type=checkbox])]:border-[#dbe3f5] [&_input:not([type=checkbox])]:py-3 [&_select]:rounded-xl [&_select]:border-[#dbe3f5] [&_select]:py-3">{children}</div>
        </div>
      </main>
      <Hero />
    </div>
  </div>
);

export function Login() {
  const { startSession } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: "", password: "" });
  const [info, setInfo] = useState(null);
  const { run, busy, errors } = useSubmit(async () => {
    setInfo(null);
    try {
      const d = await A.post("/auth/login", f);
      startSession(d);
      nav(loc.state?.from || "/", { replace: true });
    } catch (e) {
      if (e.code === "EMAIL_NOT_VERIFIED") { setInfo(e.message); return; }
      throw e;
    }
  });
  const resend = async () => { try { await A.post("/auth/resend-verification", { email: f.email }); setInfo("Verification email sent. Check your inbox (and spam)."); } catch (e) { setInfo(e.message); } };
  return (
    <Shell title="Welcome back" sub="Sign in to your workspace">
      <form className="col" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <Field label="Email" error={errors.email}><input type="email" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password" error={errors.password}><input type="password" autoComplete="current-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        {info && <Alert kind="warn">{info} {f.email && <button type="button" className="btn sm" onClick={resend}>Resend verification email</button>}</Alert>}
        <button className="auth-cta" disabled={busy}>{busy ? "Signing in..." : "Sign in"}<ArrowRight size={17} /></button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><Link to="/forgot-password">Forgot password?</Link><span>New here? <Link to="/signup">Create account</Link></span></div>
      </form>
    </Shell>
  );
}

export function Signup() {
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", companyName: "", country: "IN", timezone: detectTz() });
  const [agree, setAgree] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const { run, busy, errors } = useSubmit(async () => {
    const r = await A.post("/auth/signup", f);
    nav("/check-email", { state: { email: f.email, devToken: r?.devVerificationToken }, replace: true });
  });
  return (
    <Shell title="Create your account" sub="Start your free trial. Each workspace connects its own WhatsApp number." wide>
      <form className="col" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <div className="grid g2">
          <Field label="Your name" error={errors.name}><input required value={f.name} onChange={set("name")} autoComplete="name" /></Field>
          <Field label="Company / business name" error={errors.companyName}><input required value={f.companyName} onChange={set("companyName")} /></Field>
        </div>
        <div className="grid g2">
          <Field label="Work email" error={errors.email}><input type="email" required value={f.email} onChange={set("email")} autoComplete="email" /></Field>
          <Field label="Mobile number" hint="With country code, e.g. +91 98765 43210" error={errors.phone}><input required value={f.phone} onChange={set("phone")} autoComplete="tel" /></Field>
        </div>
        <div className="grid g2">
          <Field label="Country" error={errors.country}><select value={f.country} onChange={set("country")}>{COUNTRIES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select></Field>
          <Field label="Timezone" error={errors.timezone}><select value={f.timezone} onChange={set("timezone")}>{!TIMEZONES.includes(f.timezone) && <option>{f.timezone}</option>}{TIMEZONES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        </div>
        <Field label="Password" hint="At least 8 characters, with a letter and a number" error={errors.password}><input type="password" required minLength={8} value={f.password} onChange={set("password")} autoComplete="new-password" /></Field>
        <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span className="small">I will only message people who agreed to hear from my business on WhatsApp, and I will follow WhatsApp's Business and Commerce policies.</span></label>
        <button className="auth-cta" disabled={busy || !agree}>{busy ? "Creating..." : "Create account"}<ArrowRight size={17} /></button>
        <div className="small">Already have an account? <Link to="/login">Sign in</Link></div>
      </form>
    </Shell>
  );
}

export function CheckEmail() {
  const st = useLocation().state;
  const email = st?.email;
  const toast = useToast();
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState(st?.devToken); // only ever present when the server runs in development mode
  const resend = async () => { try { const r = await A.post("/auth/resend-verification", { email }); setSent(true); if (r?.devVerificationToken) setDevToken(r.devVerificationToken); toast.ok("Email sent again."); } catch (e) { toast.err(e); } };
  return (
    <Shell title="Check your email" sub={email ? `We sent a verification link to ${email}.` : "We sent you a verification link."}>
      <Alert kind="info">Click the link in the email to activate your workspace. Your workspace is created only after you verify. The link expires in a few hours. Please also look in spam.</Alert>
      {devToken && <Alert kind="warn"><b>Development mode:</b> if no email arrives (mail not configured), <Link to={`/verify-email?token=${encodeURIComponent(devToken)}`}>click here to verify directly</Link>. This shortcut never appears on a production server.</Alert>}
      {email && <button className="btn" onClick={resend} disabled={sent}>{sent ? "Sent" : "Resend email"}</button>}
      <Link to="/login">Back to sign in</Link>
    </Shell>
  );
}

function useOneShot(fn) {
  const ran = useRef(false);
  useEffect(() => { if (ran.current) return; ran.current = true; fn(); /* eslint-disable-next-line */ }, []);
}

export function VerifyEmail() {
  const [sp] = useSearchParams();
  const { startSession } = useAuth();
  const nav = useNavigate();
  const [err, setErr] = useState(null);
  useOneShot(async () => {
    const token = sp.get("token");
    if (!token) { setErr("This verification link is incomplete. Open the link from your email again."); return; }
    try { const d = await A.post("/auth/verify-email", { token }); startSession(d); nav("/whatsapp", { replace: true }); }
    catch (e) { setErr(e.message); }
  });
  return (
    <Shell title="Verifying your email">
      {!err ? <div className="center"><Spinner /></div> : <><Alert kind="err">{err}</Alert><Link to="/login">Go to sign in</Link></>}
    </Shell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const { run, busy } = useSubmit(async () => { await A.post("/auth/forgot-password", { email }); setDone(true); });
  return (
    <Shell title="Forgot password" sub="Enter your email and we'll send a reset link.">
      {done ? <Alert kind="ok">If an account exists for {email}, a reset link is on its way.</Alert> : (
        <form className="col" onSubmit={(e) => { e.preventDefault(); run(); }}>
          <Field label="Email"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <button className="auth-cta" disabled={busy}>{busy ? "Sending..." : "Send reset link"}<ArrowRight size={17} /></button>
        </form>
      )}
      <Link to="/login">Back to sign in</Link>
    </Shell>
  );
}

export function ResetPassword() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const token = sp.get("token") || "";
  const { run, busy, errors } = useSubmit(async () => { await A.post("/auth/reset-password", { token, password }); toast.ok("Password updated. Please sign in."); nav("/login", { replace: true }); });
  return (
    <Shell title="Set a new password">
      {!token && <Alert kind="err">This reset link is incomplete. Request a new one.</Alert>}
      <form className="col" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <Field label="New password" hint="At least 8 characters, with a letter and a number" error={errors.password}><input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></Field>
        <button className="auth-cta" disabled={busy || !token}>{busy ? "Saving..." : "Update password"}<ArrowRight size={17} /></button>
      </form>
      <Link to="/forgot-password">Request a new link</Link>
    </Shell>
  );
}

export function AcceptInvite() {
  const [sp] = useSearchParams();
  const { startSession } = useAuth();
  const nav = useNavigate();
  const token = sp.get("token") || "";
  const [f, setF] = useState({ name: "", password: "" });
  const { run, busy, errors } = useSubmit(async () => { const d = await A.post("/auth/accept-invite", { token, password: f.password, ...(f.name ? { name: f.name } : {}) }); startSession(d); nav("/", { replace: true }); });
  return (
    <Shell title="Join your team" sub="Choose a password to accept the invitation.">
      {!token && <Alert kind="err">This invitation link is incomplete. Ask the owner to resend it.</Alert>}
      <form className="col" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <Field label="Your name (optional)"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Password" hint="At least 8 characters, with a letter and a number" error={errors.password}><input type="password" required minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></Field>
        <button className="auth-cta" disabled={busy || !token}>{busy ? "Joining..." : "Accept invitation"}<ArrowRight size={17} /></button>
      </form>
    </Shell>
  );
}
