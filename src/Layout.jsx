import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell, Bot, Briefcase, CalendarClock, ChevronDown, Clock, CreditCard, Flame, LayoutDashboard, LogOut, Menu, MessageCircle,
  MessageSquare, PanelLeftClose, PanelLeftOpen, Rocket, Settings as SettingsIcon, Smartphone, UserCircle, Users, UsersRound, FileText, Lock,
} from "lucide-react";
import { A } from "./api.js";
import { useAuth } from "./auth.jsx";
import { Alert, Switch, useToast } from "./ui.jsx";
import { useSocket } from "./socket.js";
import { PRODUCT, timeAgo } from "./util.js";

const NAV = [
  { type: "link", to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { type: "link", to: "/contacts", label: "Contacts", icon: Users },
  {
    type: "group", key: "whatsapp", label: "WhatsApp bulk", icon: MessageCircle,
    children: [
      { to: "/whatsapp", label: "Connect number", icon: Smartphone },
      { to: "/templates", label: "Templates", icon: FileText },
      { to: "/campaigns", label: "Campaigns", icon: Rocket },
      { to: "/followups", label: "Follow-ups", icon: Clock },
    ],
  },
  {
    type: "group", key: "ai", label: "AI assistant", icon: Bot,
    children: [
      { to: "/inbox", label: "AI inbox", icon: MessageSquare, badge: "unread" },
      { to: "/ai", label: "AI chat script", icon: Bot },
      { to: "/leads", label: "Leads", icon: Flame },
    ],
  },
  {
    type: "group", key: "company", label: "Workspace & plan", icon: Briefcase,
    children: [
      { to: "/settings?tab=team", label: "Team & members", icon: UsersRound },
      { to: "/settings?tab=plan", label: "Plan & usage", icon: CreditCard },
      { to: "/settings?tab=sending", label: "Send window", icon: CalendarClock },
    ],
  },
  {
    type: "group", key: "account", label: "Settings", icon: SettingsIcon,
    children: [
      { to: "/settings?tab=profile", label: "My profile", icon: UserCircle },
      { to: "/settings?tab=audit", label: "Activity log", icon: FileText, owner: true },
    ],
  },
];
const GROUP_OF = { "/whatsapp": "whatsapp", "/templates": "whatsapp", "/campaigns": "whatsapp", "/followups": "whatsapp", "/inbox": "ai", "/ai": "ai", "/leads": "ai", "/settings": "company" };
const CLOSED = { whatsapp: false, ai: false, company: false, account: false };

function UnreadBadge({ count, className = "" }) {
  if (!count) return null;
  return <span className={`inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white ${className}`} aria-label={`${count} unread conversations`}>{count > 99 ? "99+" : count}</span>;
}

function Bell_() {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ items: [], unread: 0 });
  const box = useRef(null);
  const load = () => A.get("/notifications", { limit: 15 }).then(setData).catch(() => {});
  useEffect(() => { load(); }, []);
  useSocket("notification:new", load);
  useEffect(() => {
    const h = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const go = (n) => {
    setOpen(false);
    if (!n.read) A.post(`/notifications/${n.id}/read`).then(load).catch(() => {});
    if (n.link && n.link.startsWith("/")) nav(n.link);
  };
  return (
    <div className="relative" ref={box}>
      <button onClick={() => setOpen(!open)} aria-label="Notifications" className="relative rounded-xl p-2 text-slate-500 transition hover:bg-slate-100">
        <Bell size={20} />
        {data.unread > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-[16px] rounded-full bg-red-500 px-1 text-center text-[10px] font-bold leading-4 text-white">{data.unread > 99 ? "99+" : data.unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 max-h-[430px] w-[340px] max-w-[92vw] overflow-y-auto rounded-xl border border-ink-100 bg-white shadow-elevated">
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
            <b className="text-sm text-ink-900">Notifications</b>
            {data.unread > 0 && <button className="btn sm" onClick={() => A.post("/notifications/read-all").then(load)}>Mark all read</button>}
          </div>
          {data.items.length === 0 && <div className="px-4 py-8 text-center text-sm text-ink-500">Nothing new.</div>}
          {data.items.map((n) => (
            <button key={n.id} onClick={() => go(n)} className={`block w-full border-b border-ink-100 px-4 py-3 text-left transition last:border-0 hover:bg-ink-50 ${n.read ? "" : "bg-emerald-50/60"}`}>
              <div className="flex items-start justify-between gap-2"><span className="text-sm font-semibold text-ink-900">{n.title}</span><span className="shrink-0 text-[11px] text-ink-400">{timeAgo(n.createdAt)}</span></div>
              {n.body && <p className="mt-0.5 text-xs text-ink-500">{n.body}</p>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { me, logout, isOwner, setMe, loadMe } = useAuth();
  const toast = useToast();
  const loc = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState(() => ({ ...CLOSED, [GROUP_OF[window.location.pathname] || ""]: true }));
  const [unread, setUnread] = useState(0);
  const [busy, setBusy] = useState(false);
  const org = me.organization;

  useEffect(() => { document.documentElement.classList.add("app-compact"); return () => document.documentElement.classList.remove("app-compact"); }, []);
  // the browser page never scrolls: only <main> does (same as Visitsly)
  useEffect(() => {
    const prev = [document.documentElement.style.overflow, document.body.style.overflow];
    document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = prev[0]; document.body.style.overflow = prev[1]; };
  }, []);
  useEffect(() => { setSidebarOpen(false); const g = GROUP_OF[loc.pathname]; if (g) setExpanded((e) => ({ ...CLOSED, [g]: true })); }, [loc.pathname]);

  const loadUnread = () => A.get("/inbox/unread").then((d) => setUnread(d?.conversations ?? 0)).catch(() => {});
  useEffect(() => { loadUnread(); const t = setInterval(loadUnread, 60000); return () => clearInterval(t); }, []);
  useSocket("message:new", (p) => {
    if (p?.message?.direction !== "inbound") return;
    loadUnread();
    if (!loc.pathname.startsWith("/inbox")) toast.info(`💬 ${p.contactName || "New message"}: ${String(p.message.text || "").slice(0, 60)}`);
  });
  useSocket("conversation:read", loadUnread);
  useSocket("app:error", (p) => toast.err(p.message, p.title));
  useSocket("automation:update", (p) => setMe((m) => (m ? { ...m, organization: { ...m.organization, automationEnabled: p.enabled } } : m)));

  const toggleAuto = async (on) => {
    setBusy(true);
    try { const { data, message } = await A.putM("/settings/automation", { enabled: on }); setMe((m) => ({ ...m, organization: { ...m.organization, automationEnabled: data.enabled } })); toast.info(message); }
    catch (e) { toast.err(e); } finally { setBusy(false); }
  };

  const sub = me.subscription;
  const expired = sub && sub.state !== "active";
  const trialing = org.plan === "trial" && !expired && !org.lifetimeFreeAccess;
  const waConnected = me.whatsapp.connected > 0;

  const isActive = (to) => {
    const [path, q] = to.split("?");
    if (loc.pathname !== path && !(path !== "/" && loc.pathname.startsWith(`${path}/`))) return false;
    if (!q) return true;
    const want = new URLSearchParams(q).get("tab");
    const have = new URLSearchParams(loc.search).get("tab") || "profile";
    return want === have;
  };
  const linkClass = (active) => `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all duration-150 ${active ? "bg-emerald-500 text-white shadow-[0_8px_18px_rgba(16,185,129,0.20)]" : "text-slate-300 hover:bg-white/[0.07] hover:text-white"}`;
  const logoutAndGo = async () => { await logout(); navigate("/login"); };

  const renderNav = () => NAV.map((item) => {
    const Icon = item.icon;
    if (item.type === "link") {
      return (
        <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setSidebarOpen(false)} className={({ isActive: a }) => linkClass(a)} title={collapsed ? item.label : undefined}>
          <Icon size={18} className="shrink-0" />{!collapsed && <span>{item.label}</span>}
        </NavLink>
      );
    }
    const kids = item.children.filter((c) => (!c.owner || isOwner) && !(me.organization.lifetimeFreeAccess && c.to.endsWith("tab=plan")));
    const active = kids.some((c) => isActive(c.to));
    const isOpen = expanded[item.key];
    return (
      <div key={item.key} className="space-y-1">
        <button type="button" onClick={() => setExpanded((p) => (p[item.key] ? { ...CLOSED } : { ...CLOSED, [item.key]: true }))} className={`${linkClass(active)} relative`} title={collapsed ? item.label : undefined} aria-expanded={!!isOpen}>
          <Icon size={18} className="shrink-0" />
          {collapsed && item.key === "ai" && <UnreadBadge count={unread} className="absolute right-1 top-1 !px-1 !py-0.5" />}
          {!collapsed && (<>
            <span className="flex-1">{item.label}</span>
            {item.key === "ai" && !isOpen && <UnreadBadge count={unread} />}
            <ChevronDown size={15} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
          </>)}
        </button>
        {isOpen && !collapsed && (
          <div className="ml-4 space-y-1 border-l border-white/10 pl-3">
            {kids.map((c) => {
              const CI = c.icon; const on = isActive(c.to);
              return (
                <Link key={c.to} to={c.to} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${on ? "bg-emerald-400/10 text-emerald-200 ring-1 ring-inset ring-emerald-300/15" : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"}`}>
                  <CI size={15} className="shrink-0" /><span className="flex-1">{c.label}</span>
                  {c.badge === "unread" && <UnreadBadge count={unread} />}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  });

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className={`flex items-center ${collapsed ? "justify-center px-2" : "gap-3 px-5"} border-b border-white/[0.08] py-5`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-300 to-emerald-600 text-white shadow-lg shadow-emerald-950/40"><MessageCircle size={21} /></span>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold tracking-tight text-white">{org.name}</p>
            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-emerald-300/80">{(me.productName || PRODUCT)}</p>
          </div>
        )}
      </div>
      <div className={`px-5 pt-4 ${collapsed ? "hidden" : ""}`}><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">Workspace</p></div>
      <nav className="sidebar-scrollbar-hide min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-2">{renderNav()}</nav>
      <div className="space-y-1 border-t border-white/[0.08] p-3">
        <button onClick={() => setCollapsed((v) => !v)} className="hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-slate-400 transition hover:bg-white/[0.06] hover:text-white lg:flex" title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />} {!collapsed && "Collapse sidebar"}
        </button>
        <button onClick={logoutAndGo} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white" title={collapsed ? "Log out" : undefined}>
          <LogOut size={18} />{!collapsed && "Log out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-[#F5F7FB]">
      <aside className={`relative hidden flex-shrink-0 overflow-hidden bg-[#0B1220] transition-[width] duration-200 lg:block ${collapsed ? "w-[76px]" : "w-[264px]"}`}>
        <div className="pointer-events-none absolute -right-24 top-28 h-64 w-64 rounded-full bg-emerald-500/[0.08] blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-blue-500/[0.06] blur-3xl" />
        <div className="relative z-10 h-full">{Sidebar}</div>
      </aside>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 h-full w-full bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 overflow-hidden bg-[#0B1220]"><div className="relative z-10 h-full">{Sidebar}</div></aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {expired && (
          <div className="flex flex-shrink-0 items-center gap-2 bg-red-600 px-4 py-2 text-sm font-medium text-white">
            <Lock size={15} />
            <span>{sub.state === "trial_expired" ? "Your free trial has ended." : "Your plan has expired."} You can read your data and reply in existing chats, but creating campaigns, contacts and templates is blocked. Contact us to upgrade.</span>
          </div>
        )}
        <header className="flex h-[72px] flex-shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-slate-900">{org.name}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{org.lifetimeFreeAccess ? "Lifetime free access" : trialing ? "Free trial" : `${org.plan[0].toUpperCase()}${org.plan.slice(1)} plan`}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {trialing && (
              <button type="button" onClick={() => navigate("/settings?tab=plan")} className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 sm:inline-flex">
                <Clock size={13} />Trial: {sub?.daysLeft ?? 0} {sub?.daysLeft === 1 ? "day" : "days"} left
              </button>
            )}
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 sm:flex" title="Master switch for AI replies and automatic follow-ups. Campaigns and manual replies keep working.">
              <span className="text-xs font-semibold text-slate-600">Automation</span>
              <Switch on={org.automationEnabled} onChange={toggleAuto} disabled={busy || !isOwner} label="Automation" />
              <span className={`w-6 text-xs font-bold ${org.automationEnabled ? "text-emerald-600" : "text-slate-400"}`}>{org.automationEnabled ? "ON" : "OFF"}</span>
            </div>
            <button onClick={() => navigate("/whatsapp")} className={`hidden items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition md:inline-flex ${waConnected ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${waConnected ? "bg-emerald-500" : "bg-amber-500"}`} />{waConnected ? "WhatsApp connected" : "Connect WhatsApp"}
            </button>
            <Bell_ />
            <button onClick={() => navigate("/settings?tab=profile")} title={me.user.name} aria-label="Open profile" className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-1.5 text-left transition hover:bg-slate-50">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">{me.user.name?.[0]?.toUpperCase() || "U"}</span>
              <span className="hidden md:block">
                <span className="block text-xs font-semibold capitalize text-slate-700">{me.user.name?.split(" ")?.[0]}</span>
                <span className="block text-[10px] capitalize text-slate-400">{me.user.role}</span>
              </span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 xl:p-7">
          {!expired && !waConnected && loc.pathname !== "/whatsapp" && (
            <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-900 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div><p className="font-semibold">Complete setup: connect WhatsApp first</p><p className="mt-0.5 text-xs sm:text-sm">Campaigns, the AI inbox and follow-ups work after you connect your own WhatsApp Business number.</p></div>
              <Link to="/whatsapp" className="btn-primary !bg-amber-600 hover:!bg-amber-700 sm:shrink-0">Connect WhatsApp</Link>
            </div>
          )}
          <Outlet context={{ reloadMe: loadMe }} />
        </main>
      </div>
    </div>
  );
}
