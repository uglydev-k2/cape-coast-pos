# Tilla

Tilla is a mobile-first point of sale for provision stores and small wholesale shops in Cape Coast, Ghana. It runs on one phone at the counter. Goods are received by the carton and sold by the piece, pack or carton, paid in cash or Mobile Money. The drawer is reconciled at closing, and selling keeps working when the network drops.

- **Stack:** Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Supabase Auth + PostgreSQL · IndexedDB (`idb`) · a hand-written service worker (installable PWA)
- **Money:** integer pesewas everywhere, shown as `GH₵12.00`
- **Business dates:** Africa/Accra
- **Stock:** one balance per product, in its base unit (bottle, sachet, tin…)

Everything runs locally for free: the Supabase CLI runs Postgres and Auth in Docker. No paid services or payment credentials are needed. MoMo is confirmed by hand by the cashier.

---

## 1. Run it locally

Prerequisites: Node 20+ and Docker Desktop (running).

The code lives in the `cape-coast-pos` folder (the project's original working name; Docker container names below still use it).

```bash
cd cape-coast-pos
```

```bash
npm install
```

Start local Supabase (Postgres, Auth, REST). The first run downloads images and takes a few minutes. Migrations in `supabase/migrations` are applied automatically on first start.

```bash
npx supabase start
```

Write `.env.local` from the running stack (URL, public key, server-only service key):

```bash
npm run env:local
```

Re-apply migrations from scratch at any time (this wipes local data):

```bash
npx supabase db reset
```

Load the fictional demo shop. It is safe to re-run, and it only touches shops flagged `is_demo` and the two demo logins:

```bash
npm run seed
```

Start the app. Use the production build: the service worker, and therefore offline reopen, is only registered in production.

```bash
npm run build && npm run start -- -H 127.0.0.1 -p 3000
```

Open <http://127.0.0.1:3000>. For quick UI work without offline reopen, use `npm run dev` instead.

### Demo logins (fictional, local only)

| Role    | Email                     | Password            |
| ------- | ------------------------- | ------------------- |
| Owner   | `owner@demo.ccpos.test`   | `demo-owner-2026`   |
| Cashier | `cashier@demo.ccpos.test` | `demo-cashier-2026` |

The demo shop is **Auntie Esi's Provisions (DEMO)**. It has 13 products with different pack sizes: water 500 ml (bottle / pack of 6 / carton of 24), water 1.5 L (carton of 12), sachet water (bag of 30), malt drink, cream crackers (carton of 20), shortbread (box of 36), noodles (box of 40), evaporated milk (carton of 48), tomato paste (box of 50), rice, oil, bar soap (box of 36) and toilet tissue (pack of 10 / bale of 40). The credit book has three regulars with history: **Auntie Ama (fish seller)** and **Kwesi the carpenter** owe money, **Mama Efua** is paid up. Demo customers have no phone numbers on purpose, so a WhatsApp reminder can never reach a real person; add your own number to one of them to show a reminder. Demo data is isolated by `shops.is_demo`. The seed refuses to run against a non-local Supabase unless `ALLOW_REMOTE_SEED=1`.

A real shop starts with **"Create an owner account"** on the sign-in screen, then **Set up your shop**. Cashier logins are added by the owner under **More → Staff access**.

---

## 2. Demonstrations

### Carton sale (retail and wholesale from one balance)

1. Sign in as the **cashier** → **Shift** → opening float `100` → **Open shift**. The app now opens on **Sell**.
2. Tap **Bottled Water 500 ml**. The picker shows `1 BOTTLE`, `PACK OF 6` and `CARTON OF 24`, each with its retail and wholesale price. Tap **Carton of 24 · Retail GH₵60.00**.
3. Tap the product again and add **1 bottle · Retail GH₵3.00** three times. Each add shows a toast with **Undo**, which removes exactly that one tap.
4. Tap the black **Basket** bar: the carton line is dark `CARTON OF 24`, and the single line is outlined `1 BOTTLE`. Quantities can be stepped, removed, or switched between retail and wholesale. Total: **GH₵69.00**.
5. **Cash** → enter `70` → shows **Change: GH₵1.00** → **Complete cash sale**. Double-tapping still produces one receipt.
6. Sign in as the **owner** → **Stock** → **Receive delivery** → Bottled Water 500 ml → **carton of 24** → quantity 3 shows **"3 cartons × 24 = 72 bottles added"**.

For MoMo, choose **MoMo** → **Customer is sending — wait for it**. You can now leave the app or reload: the basket and the "waiting" state survive, and nothing is recorded yet. Then **✓ Money received in shop wallet** (the reference is optional).

### Selling on book (credit)

Sign in as the **owner** and open a shift. Add items, open the basket and choose **Book** (cashiers do not see this button). Pick **Kwesi the carpenter**: he owes GH₵79.00 against a GH₵100.00 limit, so a box of noodles shows the over-limit warning and the button stays off until you tick **Sell anyway**. The receipt says what he now owes.

**More → Customer book** lists who owes what. Open a customer to see every book sale and payment, **Record payment** (cash or MoMo, part payments allowed; cashiers can do this too) or send a **WhatsApp reminder**. Cash payments show on the Shift screen and are counted in the expected cash; book sales are listed separately because no money was taken.

### Offline sale and lost-reply retry

**Option A: built-in practice switches (any browser).**

1. Signed in with an open shift, go to **More** → turn on **Practise offline**. The status bar turns amber.
2. Sell one bottle for cash twice. Each receipt says **"Saved on this phone"**, with **Receipt code XXXXXXXX** and **Waiting to sync**. The status bar reads **"Saved on this phone · 2 sales waiting to sync"**.
3. Reload the page. Both receipts are still under **Receipts**, the counter still says 2 waiting, and the local stock still shows the deduction.
4. **More** → turn on **Demo: lose the next server reply** (shown only in demo shops), then turn **Practise offline** off.
5. The phone uploads. The first upload reaches the server, but its reply is thrown away, so the sale stays queued.
6. **Shift** → **Retry upload now**. You should see **"2 sales uploaded (1 already on the server, not counted twice)"**. The server has exactly two new sales, and stock went down by exactly two.

**Option B: a real outage (what I ran while verifying).** Load the production build once while online. Then stop both servers:

```bash
docker stop supabase_kong_cape-coast-pos
```

Stop `npm run start` too, then reload the page. The service worker serves the app, and you can keep selling. Bring the API back:

```bash
docker start supabase_kong_cape-coast-pos
```

Pending sales upload within 20 seconds, or straight away with **Retry upload now**.

Check the server side at any time:

```bash
docker exec supabase_db_cape-coast-pos psql -U postgres -c "select receipt_no, receipt_code, origin, total from sales order by recorded_at desc limit 10;"
```

---

## 3. Tests and checks

The integration tests need the local stack running and `.env.local` present. Each scenario creates its own fresh shop, owner and cashier, and deletes them afterwards.

```bash
npm test
```

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm run build
```

| Spec scenario | Test |
| --- | --- |
| 1 Retail + wholesale from one balance | `tests/integration/acceptance.online.test.ts` › 1 |
| 2 Mixed-unit overselling (24 + 2 > 25, nothing committed, receipt counter untouched) | › 2 |
| 3 Cash change; double tap (two concurrent requests + a late retry) gives one receipt; DB unique constraint | › 3 |
| 4 Closing 100 + 80 − 20 = 160, counted 155 → GH₵5.00 short; closed totals frozen; duplicate vs return counted once | › 4 |
| 5 Carton 24 → 20 in catalogue; receipt still 24; reversal restores 24 exactly once | › 5 |
| 6 Offline: two sales, reopen, lost reply, retry → exactly 2 sales / 2 bottles; conflict stays visible until owner resolves | `tests/integration/acceptance.offline.test.ts` |
| 7 Cashier can't edit prices/reverse/receive even via direct REST; shop B can't read shop A | › 7 |
| 8 Pending MoMo: basket survives leaving; no sale/stock/MoMo revenue until confirmed | › 8 |
| Money, unit labels, receiving preview, basket demand | `tests/unit/domain.test.ts` |

---

## 4. How it holds together

### Database (`supabase/migrations`)

- **All writes go through Postgres functions** such as `complete_sale`, `receive_stock`, `adjust_stock`, `reverse_sale`, `open_shift`, `record_cash_movement`, `close_shift` and `save_product`. Each runs in one transaction. The `anon` and `authenticated` roles have **no INSERT/UPDATE/DELETE on any table**, so a direct REST write gets `403`.
- **Row level security** scopes every read to the caller's shop. The stock ledger and catalogue audit are owner-only. Roles are checked inside each function (`OWNER_ONLY`).
- **`complete_sale`:**
  - locks the shop row, then returns the existing receipt if this `client_sale_id` was already committed (`replayed: true`);
  - checks the shift is open and held by this phone;
  - validates approved prices and conversions;
  - sums **base-unit demand per product across all lines**;
  - locks those product rows and rejects the whole basket if any product is short;
  - then writes sale, payment, receipt lines (with snapshots) and one stock movement per line.

  `unique (shop_id, client_sale_id)` enforces idempotency in the database as well.
- **Snapshots:** each receipt line stores product name, variant, base unit, unit name, conversion, quantity, price tier and actual price. Reversals use these snapshots, never the live catalogue.
- **Reversals:** at most once per sale (`unique (sale_id)`).
  - A *duplicate* restores stock and pays nothing out. If it happens in the same shift, the sale drops out of that shift's takings.
  - A *return* records the refund amount, the method (cash out of the drawer, or MoMo), and whether the goods came back to stock.
- **Credit book:** `customers` and `customer_payments` (repayments cannot be edited or deleted). A balance is never stored: it is completed book sales minus repayments. Only the owner can sell on book (`complete_sale` with method `credit`) or add and edit customers (`save_customer`); any member can `record_customer_payment`, which needs the open shift and refuses more than is owed. The credit limit is a warning the owner can override (`over_limit_ok`). Reversing a book sale clears the debt and refunds nothing. Book sales work offline for customers already on the phone; adding customers and recording payments need internet.
- **Shifts:** at most one open shift per shop (partial unique index), bound to one phone (`device_id`). Expected cash = float + cash sales + cash book payments − cash refunds + cash in − withdrawals. On close the totals are written once, and a trigger refuses any later update. Sale lines, payments, stock movements, reversals and cash movements are immutable.

### Phone (`src/lib/offline`, `src/lib/checkout.ts`)

- After sign-in, the catalogue (products, units, prices, stock and open shift) is cached in IndexedDB.
- **Checkout:** if the server is reachable it commits there. Business errors such as stock or price problems are shown, and nothing is saved. If there is **no answer** (offline or timeout), `saveOfflineSale` writes the **receipt, the local stock deduction and the queued upload in one IndexedDB transaction**. Success is shown only after that commits.
- **Sync:** the queue uploads in order, with the same `client_sale_id`. It retries every 20 seconds while sales are waiting, and on demand.
  - Network or sign-in failures keep the sale queued.
  - Business failures become **conflicts**. Conflicts stay visible on **Shift** with the receipt and a recovery path, for example record the missing delivery and then retry, or the owner accepts the printed price or pack size. Queued sales are never discarded or re-priced.
- **Closing:** the shift cannot be closed while anything is queued or in conflict.
- **Basket:** persisted in `localStorage`, including the MoMo-waiting state. Its checkout ID is reused on retries and rotated when the basket is edited after an attempt.

---

## 5. Needs physical-device testing

These were exercised in a desktop browser at a 375 × 812 phone viewport, not on a real phone:

- Installing to the home screen (Android Chrome; iOS Safari via Share → Add to Home Screen) and reopening from the icon with airplane mode on.
- Service workers need **HTTPS** on anything except `localhost`. To test on a phone over Wi-Fi you need HTTPS for the app (for example `next dev --experimental-https`, or a tunnel), and `NEXT_PUBLIC_SUPABASE_URL` must point to an address the phone can reach.
- IndexedDB persistence when Android or iOS evicts storage under pressure. Consider prompting for `navigator.storage.persist()` on the pilot phone.
- Switching to the MoMo app and back on a low-memory phone (the page may be killed; the basket is persisted for this).
- Real flaky networks (2G/3G, captive portals), where requests hang instead of failing fast. The checkout timeout is 8 s.
- Touch target comfort, sunlight readability and the numeric keyboard on budget Android phones.
- Phone clock drift: offline sales use the phone time for `sold_at`, capped at server time on upload.

## 6. Known limits of the pilot

- One active checkout phone per shop. An owner can move the shift to a new phone.
- Receiving, adjustments, cash in/out, product edits, reversals and shift open/close need a connection; only checkout works offline.
- Staff logins are email + password. Phone number / PIN sign-in would suit shops better.

## 7. Roadmap (not in this release)

- Barcode scanning
- Split payments (part cash, part MoMo)
- Partial returns (by line and quantity)
- Supplier purchasing and cost prices / margins
- Automatic MoMo verification via a provider API
- Multi-branch management and multiple checkout phones per shop
- Printed / shared receipts (Bluetooth printer, WhatsApp)
