// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll } from "vitest";
import React from "react";
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("socket.io-client", () => ({ io: () => ({ on() {}, off() {}, disconnect() {} }) }));

const ME = { user: { id: "u1", name: "Amit Kumar", email: "a@b.com", role: "owner", phone: "919876543210" }, organization: { id: "o1", name: "Acme", country: "IN", timezone: "Asia/Kolkata", plan: "trial", automationEnabled: true, sendWindow: { enabled: false, start: "09:00", end: "20:00" } }, subscription: { state: "active", daysLeft: 12 }, limits: { contacts: 100, bulkMessages: 200, campaigns: 5, users: 2, aiRepliesPerContact: 10 }, usage: { contacts: 10, bulkMessages: 20, campaigns: 1, users: 1 }, whatsapp: { connected: 1, total: 1 }, productName: "BulkAutopilot" };
const page = (items, extra = {}) => ({ items, page: 1, limit: 25, total: items.length, pages: 1, ...extra });
const NUM = { id: "n1", phoneNumberId: "123", displayPhone: "919876543210", verifiedName: "Acme", status: "connected", isDefault: true, quality: "GREEN", webhookSubscribed: true, sendPaused: false, connectionMethod: "embedded", connectedAt: new Date().toISOString() };
const TPL = { id: "t1", name: "diwali_offer", language: "en", category: "MARKETING", status: "APPROVED", header: { format: "NONE" }, body: { text: "Hi {{1}}, sale!", examples: ["Amit"] }, buttons: [], variableCount: 1, headerVariableCount: 0, updatedAt: new Date().toISOString() };
const CAMP = { id: "c1", name: "Diwali", status: "running", templateId: "t1", numberId: "n1", template: { name: "diwali_offer" }, audience: { type: "all" }, variableMap: [], counters: { total: 100, pending: 40, sent: 60, delivered: 50, read: 20, replied: 5, failed: 2, skipped: 1 }, createdAt: new Date().toISOString() };
const CONV = { id: "cv1", contactId: "k1", phone: "919876543210", name: "Ravi", lastMessagePreview: "hello", lastMessageAt: new Date().toISOString(), lastMessageDirection: "inbound", unreadCount: 2, aiPaused: false, handled: false, hasInbound: true, windowOpen: true, tags: [] };
const ROUTES = [
  [/^\/auth\/refresh/, () => ({ accessToken: "tok" })], [/^\/auth\/me/, () => ME],
  [/^\/notifications/, () => page([{ id: "x", title: "Hi", body: "b", read: false, createdAt: new Date().toISOString() }], { unread: 1 })],
  [/^\/inbox\/unread/, () => ({ conversations: 2, messages: 3 })],
  [/^\/dashboard/, () => ({ messages: { promotionalSent: 5, serviceSent: 1, delivered: 4, read: 2, failed: 1, repliesReceived: 2, replyRate: 10, deliveryRate: 80, readRate: 50 }, totals: { contacts: 10 }, ai: { repliesSent: 1, repliesAllTime: 2 }, automation: { enabled: true }, whatsapp: { status: "connected", numbers: [{ id: "n1", displayPhone: "919876543210", status: "connected", quality: "GREEN" }] }, inbox: { unreadConversations: 2 }, series: [{ day: "2026-01-01", promotional: 3, delivered: 2, replies: 1, failed: 0 }, { day: "2026-01-02", promotional: 5, delivered: 4, replies: 2, failed: 1 }] })],
  [/^\/contacts\/tags/, () => [{ tag: "vip", count: 3 }]], [/^\/contacts\/imports/, () => page([{ id: "i1", fileName: "a.csv", status: "completed", result: { inserted: 5, updated: 0, skipped: 1 }, createdAt: new Date().toISOString() }])],
  [/^\/contacts/, () => page([{ id: "k1", phone: "919876543210", name: "Ravi", tags: ["vip"], customFields: {}, optedOut: false, source: "manual", createdAt: new Date().toISOString() }])],
  [/^\/templates/, () => page([TPL])],
  [/^\/campaigns\/c1\/stats/, () => ({ campaign: CAMP, funnel: CAMP.counters, rates: { deliveryRate: 80, readRate: 40, replyRate: 8, failureRate: 2 } })], [/^\/campaigns\/c1\/failures/, () => ({ items: [{ code: 131026, message: "Undeliverable", count: 2 }] })], [/^\/campaigns\/c1\/recipients/, () => page([{ id: "r1", phone: "919876543210", name: "Ravi", status: "sent", sentAt: new Date().toISOString() }])], [/^\/campaigns\/c1/, () => CAMP], [/^\/campaigns/, () => page([CAMP])],
  [/^\/inbox\/conversations\/cv1\/messages/, () => ({ items: [{ id: "m1", direction: "inbound", type: "text", text: "hello", createdAt: new Date().toISOString(), status: "delivered" }, { id: "m2", direction: "outbound", type: "text", text: "hi!", source: "ai", status: "read", createdAt: new Date().toISOString() }], hasMore: false })],
  [/^\/inbox\/conversations\/cv1/, () => ({ ...CONV, windowClosesAt: null, contact: { optedOut: false }, language: "en" })], [/^\/inbox\/conversations/, () => page([CONV], { unreadTotal: 2 })],
  [/^\/ai\/script\/examples/, () => ({ items: [{ id: "r", title: "Retail", botName: "Maya", instructions: "We sell shoes." }] })], [/^\/ai\/script/, () => ({ botName: "Maya", gender: "female", instructions: "We sell shoes in Pune.", maxLength: 3000 })],
  [/^\/leads\/l1/, () => ({ id: "l1", name: "Ravi", phone: "919876543210", status: "new", tags: [], notes: [{ id: "n", text: "call", at: new Date().toISOString() }], createdFrom: "ai" })], [/^\/leads/, () => page([{ id: "l1", name: "Ravi", phone: "919876543210", status: "interested", tags: [], lastMessage: "price?", createdAt: new Date().toISOString() }], { counts: { new: 1, interested: 1, not_interested: 0, converted: 0 } })],
  [/^\/followups\/summary/, () => ({ scheduled: 2, done: 3 })], [/^\/followups/, () => ({ items: [{ id: "f1", name: "Reminder", enabled: true, maxFollowUps: 1, stopOnReply: true, respectSendWindow: true, steps: [{ delayMinutes: 1440, templateId: "t1", variableMap: [] }] }] })],
  [/^\/whatsapp\/config/, () => ({ appId: "1", configId: "2", embeddedSignupAvailable: true, apiVersion: "v23.0" })], [/^\/whatsapp\/numbers/, () => ({ items: [NUM] })],
  [/^\/settings\/plan/, () => ({ code: "trial", subscription: { state: "active", daysLeft: 12, expiresAt: new Date().toISOString() }, limits: ME.limits, usage: ME.usage, period: "trial_total", billing: {} })], [/^\/settings\/audit-logs/, () => page([{ id: "a", action: "auth.login", meta: { x: 1 }, createdAt: new Date().toISOString() }])],
  [/^\/team/, () => ({ items: [{ id: "u1", name: "Amit", email: "a@b.com", role: "owner", status: "active" }] })],
];
window.scrollTo = () => {};
let App, AuthProvider, ToastProvider, http;
beforeAll(async () => {
  http = (await import("/src/api.js")).default;
  http.defaults.adapter = async (cfg) => {
    const url = cfg.url.replace(/^\/api/, "").split("?")[0];
    const hit = ROUTES.find(([re]) => re.test(url));
    if (!hit) return Promise.reject({ response: { status: 404, data: { message: "no mock for " + url } }, config: cfg });
    return { data: { success: true, data: hit[1]() }, status: 200, statusText: "OK", headers: {}, config: cfg };
  };
  const axios = (await import("axios")).default;
  axios.post = async (url) => ({ data: { data: { accessToken: "tok" } } });
  App = (await import("/src/App.jsx")).default;
  AuthProvider = (await import("/src/auth.jsx")).AuthProvider;
  ToastProvider = (await import("/src/ui.jsx")).ToastProvider;
});

const CASES = [["/", "Messages per day"], ["/contacts", "Ravi"], ["/templates", "diwali_offer"], ["/campaigns", "Diwali"], ["/campaigns/c1", "Why messages failed"], ["/campaigns/new", "Campaign name"], ["/inbox", "Select a conversation"], ["/inbox/cv1", "hi!"], ["/ai", "Improve my prompt"], ["/leads", "price?"], ["/followups", "Reminder"], ["/whatsapp", "Check connection"], ["/settings", "Change password"]];
describe("every page renders against realistic API payloads", () => {
  for (const [path, text] of CASES) {
    it(path, async () => {
      const errs = []; const orig = console.error; console.error = (...a) => { errs.push(a.map(String).join(" ").slice(0, 300)); };
      render(<MemoryRouter initialEntries={[path]}><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></MemoryRouter>);
      await waitFor(() => expect(screen.getAllByText(new RegExp(text, "i")).length).toBeGreaterThan(0), { timeout: 4000 });
      console.error = orig; cleanup();
      expect(errs.filter((e) => !/not wrapped in act|act\(/.test(e))).toEqual([]);
    });
  }
});

const CLICKS = [["/settings", "Plan & usage", "Valid until"], ["/settings", "^Team$", "Invite member"], ["/settings", "Activity log", "auth.login"], ["/campaigns", "Diwali", "Recipients"], ["/templates", "New template", "Submit for approval"], ["/followups", "New rule", "Add another step"], ["/whatsapp", "Add number", "Continue with Facebook"], ["/contacts", "Import file", "Upload a"], ["/contacts", "Add contact", "Custom fields"], ["/ai", "Reset to default", "default script"]];
describe("interactions open without crashing", () => {
  for (const [path, btn, text] of CLICKS) {
    it(`${path} -> ${btn}`, async () => {
      const errs = []; const orig = console.error; console.error = (...a) => { errs.push(a.map(String).join(" ").slice(0, 300)); };
      render(<MemoryRouter initialEntries={[path]}><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></MemoryRouter>);
      const b = await screen.findAllByText(new RegExp(btn, "i"), {}, { timeout: 4000 });
      fireEvent.click(b.find((x) => x.tagName === "BUTTON") || b[0]);
      await waitFor(() => expect(screen.getAllByText(new RegExp(text, "i")).length).toBeGreaterThan(0), { timeout: 4000 });
      console.error = orig; cleanup();
      expect(errs.filter((e) => !/not wrapped in act|act\(/.test(e))).toEqual([]);
    });
  }
});

describe("removed items stay removed", () => {
  it.each([["/settings", /Send window/], ["/whatsapp", /Daily sending limit/], ["/", /WhatsApp numbers/]])("%s does not show %s", async (path, text) => {
    cleanup();
    render(<MemoryRouter initialEntries={[path]}><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></MemoryRouter>);
    await screen.findAllByText(/Overview/i, {}, { timeout: 4000 }); // wait until the signed-in layout is on screen
    await new Promise((r) => setTimeout(r, 500));
    expect(screen.queryByText(text)).toBeNull();
    cleanup();
  });
});
