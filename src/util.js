// // export const PRODUCT = import.meta.env.VITE_PRODUCT_NAME || "BulkAutopilot";

// // export const fmtNum = (n) => (n == null ? "-" : Number(n).toLocaleString("en-IN"));
// // export const fmtDate = (d) => (d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");
// // export const fmtDay = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-");
// // export const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "");
// // export function timeAgo(d) {
// //   if (!d) return "";
// //   const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
// //   if (s < 60) return "now";
// //   if (s < 3600) return `${Math.floor(s / 60)}m`;
// //   if (s < 86400) return `${Math.floor(s / 3600)}h`;
// //   if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
// //   return fmtDay(d);
// // }
// // export const maskPhoneUi = (p) => (p ? `+${p}` : "");
// // export const prettyPhone = (p) => (p ? `+${p}` : "");
// // export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ") : "");
// // export const initials = (name, phone) => (name ? name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() : String(phone || "?").slice(-2));
// // export const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
// // export const TIMEZONES = (() => { try { return Intl.supportedValuesOf("timeZone"); } catch { return ["Asia/Kolkata", "UTC"]; } })();
// // export const COUNTRIES = [["IN", "India"], ["AE", "United Arab Emirates"], ["US", "United States"], ["GB", "United Kingdom"], ["SA", "Saudi Arabia"], ["SG", "Singapore"], ["AU", "Australia"], ["CA", "Canada"], ["BD", "Bangladesh"], ["NP", "Nepal"], ["LK", "Sri Lanka"], ["PK", "Pakistan"], ["ID", "Indonesia"], ["BR", "Brazil"], ["MX", "Mexico"], ["ZA", "South Africa"], ["NG", "Nigeria"], ["KE", "Kenya"], ["DE", "Germany"], ["FR", "France"]];
// // export const detectTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return "Asia/Kolkata"; } };
// // /** field errors from zod: [{path, message}] or {field: msg} */
// // export function fieldErrors(err) {
// //   const out = {};
// //   const e = err?.errors;
// //   if (Array.isArray(e)) e.forEach((x) => { const k = (x.path || x.field || "").toString().split(".").pop(); if (k && !out[k]) out[k] = x.message; });
// //   else if (e && typeof e === "object") Object.entries(e).forEach(([k, v]) => { out[k] = Array.isArray(v) ? v[0] : v; });
// //   return out;
// // }

// export const PRODUCT = import.meta.env.VITE_PRODUCT_NAME || "BulkAutopilot";

// export const fmtNum = (n) =>
//   n == null ? "-" : Number(n).toLocaleString("en-IN");
// export const fmtDate = (d) =>
//   d
//     ? new Date(d).toLocaleString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//       })
//     : "-";
// export const fmtDay = (d) =>
//   d
//     ? new Date(d).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       })
//     : "-";
// export const fmtTime = (d) =>
//   d
//     ? new Date(d).toLocaleTimeString("en-IN", {
//         hour: "2-digit",
//         minute: "2-digit",
//       })
//     : "";
// export function timeAgo(d) {
//   if (!d) return "";
//   const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
//   if (s < 60) return "now";
//   if (s < 3600) return `${Math.floor(s / 60)}m`;
//   if (s < 86400) return `${Math.floor(s / 3600)}h`;
//   if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
//   return fmtDay(d);
// }
// export const maskPhoneUi = (p) =>
//   p ? (String(p).trim().startsWith("+") ? String(p).trim() : `+${p}`) : "";
// export const prettyPhone = (p) =>
//   p ? (String(p).trim().startsWith("+") ? String(p).trim() : `+${p}`) : "";
// export const cap = (s) =>
//   s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ") : "";
// export const initials = (name, phone) =>
//   name
//     ? name
//         .trim()
//         .split(/\s+/)
//         .slice(0, 2)
//         .map((w) => w[0])
//         .join("")
//         .toUpperCase()
//     : String(phone || "?").slice(-2);
// export const debounce = (fn, ms) => {
//   let t;
//   return (...a) => {
//     clearTimeout(t);
//     t = setTimeout(() => fn(...a), ms);
//   };
// };
// export const TIMEZONES = (() => {
//   try {
//     return Intl.supportedValuesOf("timeZone");
//   } catch {
//     return ["Asia/Kolkata", "UTC"];
//   }
// })();
// export const COUNTRIES = [
//   ["IN", "India"],
//   ["AE", "United Arab Emirates"],
//   ["US", "United States"],
//   ["GB", "United Kingdom"],
//   ["SA", "Saudi Arabia"],
//   ["SG", "Singapore"],
//   ["AU", "Australia"],
//   ["CA", "Canada"],
//   ["BD", "Bangladesh"],
//   ["NP", "Nepal"],
//   ["LK", "Sri Lanka"],
//   ["PK", "Pakistan"],
//   ["ID", "Indonesia"],
//   ["BR", "Brazil"],
//   ["MX", "Mexico"],
//   ["ZA", "South Africa"],
//   ["NG", "Nigeria"],
//   ["KE", "Kenya"],
//   ["DE", "Germany"],
//   ["FR", "France"],
// ];
// export const detectTz = () => {
//   try {
//     return Intl.DateTimeFormat().resolvedOptions().timeZone;
//   } catch {
//     return "Asia/Kolkata";
//   }
// };
// /** field errors from zod: [{path, message}] or {field: msg} */
// export function fieldErrors(err) {
//   const out = {};
//   const e = err?.errors;
//   if (Array.isArray(e))
//     e.forEach((x) => {
//       const k = (x.path || x.field || "").toString().split(".").pop();
//       if (k && !out[k]) out[k] = x.message;
//     });
//   else if (e && typeof e === "object")
//     Object.entries(e).forEach(([k, v]) => {
//       out[k] = Array.isArray(v) ? v[0] : v;
//     });
//   return out;
// }

export const PRODUCT = import.meta.env.VITE_PRODUCT_NAME || "BulkAutopilot";

export const fmtNum = (n) =>
  n == null ? "-" : Number(n).toLocaleString("en-IN");
export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";
export const fmtDay = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";
export const fmtTime = (d) =>
  d
    ? new Date(d).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
export function timeAgo(d) {
  if (!d) return "";
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
  return fmtDay(d);
}
export const maskPhoneUi = (p) =>
  p ? (String(p).trim().startsWith("+") ? String(p).trim() : `+${p}`) : "";
export const prettyPhone = (p) =>
  p ? (String(p).trim().startsWith("+") ? String(p).trim() : `+${p}`) : "";
export const cap = (s) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ") : "";
export const initials = (name, phone) =>
  name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : String(phone || "?").slice(-2);
export const debounce = (fn, ms) => {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
};
export const TIMEZONES = (() => {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return ["Asia/Kolkata", "UTC"];
  }
})();
export const COUNTRIES = [
  ["IN", "India"],
  ["AE", "United Arab Emirates"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["SA", "Saudi Arabia"],
  ["SG", "Singapore"],
  ["AU", "Australia"],
  ["CA", "Canada"],
  ["BD", "Bangladesh"],
  ["NP", "Nepal"],
  ["LK", "Sri Lanka"],
  ["PK", "Pakistan"],
  ["ID", "Indonesia"],
  ["BR", "Brazil"],
  ["MX", "Mexico"],
  ["ZA", "South Africa"],
  ["NG", "Nigeria"],
  ["KE", "Kenya"],
  ["DE", "Germany"],
  ["FR", "France"],
];
export const detectTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "Asia/Kolkata";
  }
};
/** field errors from zod: [{path, message}] or {field: msg} */
export function fieldErrors(err) {
  const out = {};
  const e = err?.errors;
  if (Array.isArray(e))
    e.forEach((x) => {
      const k = (x.path || x.field || "").toString().split(".").pop();
      if (k && !out[k]) out[k] = x.message;
    });
  else if (e && typeof e === "object")
    Object.entries(e).forEach(([k, v]) => {
      out[k] = Array.isArray(v) ? v[0] : v;
    });
  return out;
}
