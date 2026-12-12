# CHUTI WORLD – online toy store

Next.js 14 (App Router) · TypeScript · Tailwind · Supabase (Postgres, Auth, Storage, RLS) · Razorpay + Cash on Delivery.

Customer site, `/admin` dashboard, SQL migrations, RLS policies, payment verification and webhook are all included.
**Status: written but not yet built or tested** – follow "First run checklist" (section 10) and fix anything the compiler reports.

## 1. Requirements
Node.js 20.6+ · a Supabase project · a Razorpay account (use **Test mode** first).

## 2. Supabase setup
1. In your existing Supabase project, copy the **Project URL** from Project Settings → API, then copy its **publishable key** and **secret key** from Project Settings → API Keys. The publishable key starts with `sb_publishable_`; the secret key starts with `sb_secret_`.
2. SQL Editor → run, in order, the files in `supabase/migrations/`:
   `0001_schema.sql` → `0002_functions.sql` → `0003_rls.sql` → `0004_seed.sql`
   (0003 also creates the public `product-images` storage bucket.)
3. Authentication → URL Configuration: set **Site URL** to your site URL and add `http://localhost:3000/auth/callback` and `https://YOUR-DOMAIN/auth/callback` to **Redirect URLs**.
4. Authentication → Providers → Email: keep "Confirm email" on for production.
5. Optional but recommended: enable `pg_cron` and schedule `select public.expire_unpaid_orders(60);` every 15 minutes. It cancels online orders never paid and returns their stock.

## 3. Environment
If `.env.local` does not exist, copy `.env.example` to `.env.local` and fill in the values. If it already exists, update only the required entries so you do not overwrite other local configuration.
Set `NEXT_PUBLIC_SUPABASE_URL` to the Project URL and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the publishable key. Set `SUPABASE_SECRET_KEY` to the secret key; it is used only by server-side admin code. `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` are also server-only. Never prefix secret values with `NEXT_PUBLIC_` and never commit `.env.local`.

## 4. Create the first admin (secure, no default credentials)
```
npm run create-admin
```
Enter an email and a password (12+ characters) at the prompt. The script uses the service-role key locally to create the Auth user and insert a row in `user_roles`. Customers cannot do this: `user_roles` has no insert/update policy, so only the service role can write to it, and every admin page and API re-checks the role on the server.
Manual alternative: create the user in Supabase Auth → Users, then run in the SQL editor:
`insert into public.user_roles (user_id, role) values ('<USER UUID>', 'admin');`
Sign in at `/admin/login`.

## 5. Run locally
```
npm install
npm run dev          # http://localhost:3000
npm run typecheck && npm run lint && npm run build
```

## 6. Razorpay
1. Dashboard → API Keys → generate **Test** keys → `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.
2. Settings → Payment capture: use **automatic capture** (the server only confirms payments that are `captured`).
3. Webhooks → Add: URL `https://YOUR-DOMAIN/api/webhooks/razorpay` (use a tunnel such as ngrok for local testing), secret = `RAZORPAY_WEBHOOK_SECRET`, events `payment.captured`, `order.paid`, `payment.failed`.
4. Payment flow: server creates the Razorpay order (amount from the database, never from the browser) → Checkout opens → server verifies the HMAC signature **and** fetches the payment from Razorpay (order id, amount, `captured`) → `mark_payment_paid()` runs once (idempotent; unique payment ids; amount check). The webhook performs the same confirmation, so a closed tab cannot leave a paid order unconfirmed. The success page never marks anything paid.
5. Go live only after a full test-mode run, then swap in Live keys and a Live webhook.

## 7. First admin tasks (nothing is invented for you)
- Products: all nine are seeded with **stock 0**, no description, no specifications, placeholder images. Open each in `/admin/products`, upload real images (only ones you have the right to use), add verified details and set stock.
- Settings: shipping starts at ₹0 – enter your real charge, free-shipping threshold, delivery areas, estimated delivery text, and write the six policies. Empty policies show "not yet published".
- Testimonials stay hidden until you add genuine ones.

## 8. Deploy (Vercel)
1. Push to GitHub → import in Vercel (framework: Next.js).
2. Add the variables from `.env.example` in Vercel. Set `NEXT_PUBLIC_SITE_URL` to the live URL; use the project URL, publishable key, and secret key from your Supabase project's API settings.
3. Deploy, then update Supabase redirect URLs and the Razorpay webhook URL to the live domain.
4. Run `npm run create-admin` locally pointed at the production Supabase project (or use the SQL alternative).

## 9. How the key rules are enforced
| Rule | Where |
|---|---|
| Customers can't become admin / change prices / payment status | RLS: no write policies on `user_roles`, `orders`, `payments`; products writable only via `is_admin()` |
| Stock never oversold | `place_order()` locks product rows, checks and deducts in one transaction |
| No duplicate orders | `idempotency_key` unique per user |
| Stock restored once | `cancel_order()` + unique index on `inventory_transactions(order_id, product_id, reason)` |
| No duplicate payment processing | `mark_payment_paid()` idempotent, unique `razorpay_payment_id`, one open payment per order |
| Order history survives product deletion | `order_items` stores name/price/image snapshots; `product_id` → NULL |

Stock is **reserved when an order is created** (COD and online). Unpaid online orders are cancelled and restocked by `expire_unpaid_orders()` or by an admin.

## 10. First run checklist
Customer: Home → Product → Cart → Checkout → COD → Confirmation → My Orders; repeat with Razorpay test payment (UPI `success@razorpay`).
Admin: Login → Dashboard → Add product → Edit → Adjust stock → Open order → Update status → Archive/Delete product.

## Known limits
- Contrast: Coral (#FF5A5F) and Sky (#3A86FF) give about 3.0–4.0:1 with navy/white text, which passes WCAG AA only for large/bold text. They are used for large bold button and nav text; small body text is navy on cream/white (high contrast).
- Price sorting uses the effective (discounted) price. Rate limiting and CAPTCHA are not included; add them (e.g. Vercel/Upstash) before heavy public traffic.
- Customers cannot self-cancel; they contact the store, who cancel from the admin.
