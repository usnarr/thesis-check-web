# thesis-check-web

A web app that shows ThesisCheck engine runs, their cost, and eval scores. It has no engine logic. It shows what the engine API returns.

## Set up

The design system sits next to this repo and installs as `file:../thesis-check-design-system`. Build it first.

```bash
cd ../thesis-check-design-system && npm install && npm run build
cd ../thesis-check-web && npm install
```

## Run

1. Start the engine in `../thesis-engine` with `uv run tc serve`.
2. Run `npm run dev`. Open http://localhost:5173.

The app calls `http://127.0.0.1:8000` unless `VITE_API_URL` is set.

## Scripts

| Script | Use |
| --- | --- |
| `npm run build` | Typecheck, then build to `dist/`. |
| `npm run typecheck` | Run `tsc`. |
| `npm run lint` | Run ESLint. |
| `npm test` | Run Vitest. |
| `npm run api:pull` | Write `openapi.json` from the engine. |
| `npm run api:generate` | Write `src/api/schema.d.ts` from `openapi.json`. |
| `npm run api:check` | Fail when `src/api/schema.d.ts` does not match `openapi.json`. |
