# Famous Arabian Shawarma (Next.js 14 + TypeScript)

```
npm i
cp .env.example .env.local   # set ADMIN_PASSWORD
npm run dev
npm run typecheck
```
- Public menu and restaurant review links: `/`
- Menu availability controls: `/admin` (HTTP Basic auth)
- Live Google reviews and guest-posted photos use SerpApi. Set `SERPAPI_API_KEY` in `.env.local`; keep this server-side key out of client code and source control.

## Why it's fast
- The menu is server-rendered, so first paint has real data.
- Live updates use Server-Sent Events (push), no polling.
- Animations use transforms/opacity only; the spit, marquee and steam are pure CSS.

## Before going live
- Replace the placeholder menu in `lib/seed.ts` with the real menu card and prices.
- The in-memory menu store suits one server instance. For several instances/serverless, move `lib/store.ts` to Postgres + Redis pub/sub.
# famous-arabian-shawarma-
