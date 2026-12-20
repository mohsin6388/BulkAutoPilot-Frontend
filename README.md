# BulkAutopilot frontend

React 18 + Vite. Talks to the BulkAutopilot backend through `/api` and `/socket.io` on the **same origin** (Vite proxy in development, nginx in production), so cookies and CORS need no special setup.

```
npm install
cp .env.example .env     # optional: VITE_PRODUCT_NAME, DEV_API_TARGET (default http://localhost:5100)
npm run dev              # http://localhost:5173
npm run build            # -> dist/
npm test                 # renders every page against mocked API payloads (jsdom)
```

Full local + VPS instructions: `../DEPLOYMENT.md`.

## Look & feel
The UI uses the same design system as the Visitsly dashboard (Tailwind 3, emerald/ink palette, dark sidebar, Plus Jakarta Sans + Inter fonts loaded from Google Fonts). Visitsly's logo and real-estate photos are NOT included. To add your own logo, edit `BrandMark` in `src/pages/AuthPages.jsx` and the brand block in `src/Layout.jsx`. Colours live in `tailwind.config.js`.
