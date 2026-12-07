# Famous Arabian Shawarma: QR table ordering (Next.js 14 + TypeScript)

```
npm i
cp .env.example .env.local   # set ADMIN_PASSWORD
npm run dev
npm run typecheck
```
- Home: `/` (animated menu, table picker)
- Customer: `/t/1` … `/t/20` (one QR per table)
- Kitchen/admin: `/admin` (HTTP Basic auth). QR sheet: `/admin/qr`

## Why it's fast
- Menu + active orders are server-rendered, so first paint has real data.
- Live updates use Server-Sent Events (push), no polling.
- Map-based O(1) lookups; cart is a keyed record; prices/totals recomputed on the server.
- Animations use transforms/opacity only; the spit, marquee and steam are pure CSS.

## Before going live
- Replace the placeholder menu in `lib/seed.ts` with the real menu card and prices.
- The in-memory store suits one server instance. For several instances/serverless, move `lib/store.ts` to Postgres + Redis pub/sub.
- Add UPI/Razorpay if you want online payment instead of pay-at-counter.
# famous-arabian-shawarma-
