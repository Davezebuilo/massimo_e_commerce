# Massimo Apparel — Platform Plan

Fashion-minimal storefront for **clothing** and **jewelry**, with a customer account area and an admin console.
Frontend first, but every screen reads and writes through the same typed API layer the backend will implement.

---

## 1. Decisions (locked)

| Area | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router), React 19, TypeScript** | SSR/ISR for SEO on product pages; route handlers + server actions become the backend. Astryx needs React 19. |
| Design system | **Astryx** (`@astryxdesign/core` 0.7.x + StyleX) | Templates for product detail, gallery, checkout, tables, login. Follow AGENTS.md rules. |
| Theme | Extend **`neutral`** via `defineTheme` → monochrome **black + ivory**, serif display headings | Closest to the ITURA feel without forking. |
| Database | **Neon Postgres + Drizzle ORM** | Typed schema shared by API and frontend types. |
| Auth | **Better Auth** (email/password + Google; admin/roles plugin) | Stable (Auth.js v5 is still beta); built-in roles for owner/staff. |
| Images | **Cloudflare R2** (S3-compatible) + `next/image` | Cheap egress; signed uploads from admin. |
| Payments | **Paystack** for NGN, **Stripe** for USD/GBP/EUR | Both markets. One `PaymentProvider` interface. |
| Market | **Nigeria first + international** | Currency switcher; delivery by state (NG) and zone (intl). |
| Checkout | **Guest + account** | Email-only checkout; offer account creation on confirmation page. |
| Admin roles | **owner**, **staff** (+ `customer`) | Staff: products, inventory, orders. Owner: everything + settings, staff, payments. |
| V1 extras | **Order tracking**, **gift options** | Reviews and discount codes deferred to V2. |

### Design references
- **ITURA** (iturajewelry.com): announcement bar, centered wordmark with left nav / right icons, square outlined CTAs, small uppercase eyebrow labels over large serif headings, finish swatches on cards, "Low stock" tag, wishlist heart next to Add to bag, payment marks under the CTA.
- **21st.dev** (layout/behaviour reference only — these are shadcn/Tailwind; we rebuild with Astryx components, never paste them):
  - Hero: [Minimalist Hero Fashion](https://21st.dev/@kokonutd/components/hero-fashion) — editorial split, category list beside a large image
  - Category tiles: [Shop by Category Grid](https://21st.dev/@ziegfiroyt/components/ecommerce4)
  - Listing with filters: [Ecommerce Category Page](https://21st.dev/@mohammadshehadeh/components/ecommerce-04)
  - Product card: [Product Card (delta)](https://21st.dev/@deltacomponents/components/product-card)
  - PDP: [Product Detail Page](https://21st.dev/@kavikatiyar/components/product-detail-page)
  - Cart drawer: [Drawer — shopping cart](https://21st.dev/@shaban/components/drawer)
  - Admin overview: [Admin Dashboard Cards](https://21st.dev/@wrapcoders/components/admin-dashboard-cards)

### Visual language
- Ivory ground (`surface`), near-black text and primary actions, mid-grey secondary text. No colour accents beyond status (success/warning/danger).
- Serif display for headings (e.g. Cormorant Garamond or Fraunces), clean sans for body (e.g. Inter / Albert Sans). Set via the theme, not per page.
- Square corners (radius → 0/small) on buttons, inputs, cards. Generous whitespace, photography does the work.
- Motion: subtle image crossfade on card hover (second image), drawer slide. Respect `prefers-reduced-motion`.

---

## 2. Information architecture

```
/                                   Landing
/clothing                           Clothing section home (hero + categories + grid)
/clothing/[category]                e.g. /clothing/dresses
/jewelry                            Jewelry section home
/jewelry/[category]                 e.g. /jewelry/rings
/collections/[slug]                 Curated cross-section collections (e.g. "Holiday Edit")
/products/[slug]                    Product detail (PDP)
/search?q=                          Search results
/cart                               Full cart page (drawer is the main entry)
/checkout                           Info → Delivery → Payment → Review (single page, stepped)
/checkout/confirmation/[orderId]    Thank-you + "create account" prompt for guests
/orders/track                       Guest order lookup (order # + email)
/login  /signup  /forgot-password  /reset-password  /verify-email
/account                            Overview
/account/orders  /account/orders/[id]   History + tracking timeline
/account/addresses
/account/profile
/wishlist                           Works for guests (local) and users (synced)
/pages/[slug]                       About, Shipping & Returns, Size Guide, Care, FAQ, Contact, Privacy, Terms

/admin                              Overview (sales today/7d, orders to fulfil, low stock)
/admin/products  /admin/products/new  /admin/products/[id]
/admin/categories  /admin/collections
/admin/inventory                    Variant-level stock, low-stock filter
/admin/orders  /admin/orders/[id]   Status changes, tracking number, refunds
/admin/customers  /admin/customers/[id]
/admin/settings                     owner only: store, currencies, shipping rates, payments, staff
```

### Global UI
- **Announcement bar** (admin-editable text, optional link).
- **Header**: left nav (Clothing ▾, Jewelry ▾, Collections, About) → centered "MASSIMO" wordmark → right: search, account, wishlist (count), bag (count). Mega-menu per section lists its categories + one featured image.
- **Cart drawer** opens on "Add to bag".
- **Footer**: newsletter, link columns, currency selector, payment marks, socials.
- **Mobile**: hamburger → sheet nav; sticky Add to bag on PDP.

---

## 3. Page → Astryx template map

Scaffold with `npx astryx template <name> --type page <path>`, keep the frame, replace the content.

| Page | Astryx template | Notes |
|---|---|---|
| App shell (storefront) | `top-nav` | Header/footer layout |
| Landing | `gallery-hero` / `centered-hero` + `card-grid` blocks | Hero, section split (Clothing / Jewelry), featured collection carousel, editorial band, bestsellers |
| Section home / category | `product-gallery` | + filter sidebar (block examples: Grid*, Selector) |
| PDP | `product-detail` | Gallery, variant swatches, qty stepper, Add to bag + wishlist, collapsible details/care/shipping |
| Cart page | `order-detail` (adapt) | Drawer uses Astryx Drawer/Sheet component |
| Checkout | `checkout-wizard` | Running summary recalculates (shipping, gift wrap, currency) |
| Login / signup | `login-split` | Image on one side, matches the editorial look |
| Account | `side-nav` + `simple-table` | Orders table → order detail |
| Order detail / tracking | `order-detail` | Status timeline |
| Admin shell | `side-nav` | |
| Admin overview | `dashboard` | KPI tiles, sales chart (recharts), low-stock table |
| Admin products / orders / customers | `filterable-table` / `searchable-table` | Bulk actions (TableBulkActionsTable block) |
| Admin product editor | `two-column-form` | Images, options/variants matrix, prices per currency, SEO |
| Admin settings | `settings-panels` | |

Before writing each page: `npx astryx component <Name>` for props. Before delivering: `npx astryx doctor --built <dir>`.

---

## 4. Domain model (drives both the DB schema and frontend types)

Money is **integer minor units** (kobo, cents) + ISO currency. Prices are set **per currency** by the admin (no live FX at checkout).

```
Department      clothing | jewelry                        (enum; the two top-level sections)
Category        id, department, parentId?, name, slug, image, sortOrder
Collection      id, name, slug, description, image, productIds[], isFeatured
Product         id, department, categoryId, name, slug, description, details (rich text),
                materials, care, status: draft|active|archived, tags[], seo{title,description},
                createdAt, updatedAt
ProductOption   id, productId, name ("Size" | "Colour" | "Finish" | "Length"), values[]
ProductImage    id, productId, url, alt, sortOrder, optionValue? (e.g. image per finish)
Variant         id, productId, sku, optionValues {Size:"M", Colour:"Black"}, stock,
                lowStockThreshold, weightGrams, isActive
Price           variantId, currency (NGN|USD|GBP), amount, compareAtAmount?

Customer        id, email, name, phone?, role: customer|staff|owner, emailVerified
Address         id, customerId, name, line1, line2, city, state, country, postcode, phone, isDefault
Wishlist        customerId, variantId|productId, addedAt        (guest: localStorage, merged on login)
Cart            id, customerId?, guestToken?, currency, items[], giftOptions?, updatedAt
CartItem        cartId, variantId, quantity
Order           id, number (MSM-10421), customerId?, email, currency, items[] (snapshot: name,
                variant label, image, unit price), subtotal, shipping, giftWrapFee, tax, total,
                shippingAddress, shippingMethod, gift{wrap:boolean, message?}, status, payment{
                provider, reference, status}, tracking{carrier?, number?, url?}, createdAt
OrderEvent      orderId, status, note?, createdAt, actorId?          (powers the tracking timeline)
ShippingRate    id, zone (NG state group | country group), method, currency, amount, freeOver?
Settings        storeName, announcement, currencies enabled, giftWrapFee per currency
```

Order status: `pending_payment → paid → processing → shipped → delivered`, plus `cancelled`, `refunded`.

Variant conventions:
- **Clothing**: Size (XS–XL or numeric) × Colour. Size guide link on PDP.
- **Jewelry**: Finish (18k Gold / Sterling Silver) × optional Size (ring size) or Length (chain). Card swatches show finishes (as ITURA does).

---

## 5. Frontend ↔ backend contract

One folder owns every data call, so the backend can be swapped in without touching pages:

```
src/lib/api/
  catalog.ts     listProducts(filters), getProduct(slug), listCategories(dept), getCollection(slug), search(q)
  cart.ts        getCart(), addItem(variantId, qty), updateItem(), removeItem(), setGiftOptions(), setCurrency()
  wishlist.ts    list(), toggle(productId)
  checkout.ts    getShippingRates(address, currency), createOrder(input) → {orderId, paymentUrl}
  orders.ts      listMyOrders(), getOrder(id), trackOrder(number, email)
  account.ts     profile, addresses
  admin/*.ts     products CRUD, uploadImage (signed R2 URL), inventory, orders, customers, settings
src/lib/types.ts                 shared types = Drizzle inferred types + Zod schemas
```

- **Phase 1** (frontend only): these functions read from typed **fixtures** in `src/lib/api/_mock/` — same signatures.
- **Phase 2**: replace bodies with Drizzle queries (server) and server actions/route handlers. Pages don't change.
- **Validation**: Zod schemas shared by forms (client) and handlers (server) — the trust boundary.
- **Rendering**: catalog pages = Server Components with ISR (revalidate on admin save via `revalidateTag`). Cart, wishlist, checkout, account, admin = dynamic.
- **Guest state**: cart id in an httpOnly cookie; wishlist in localStorage; both merged into the user on login.
- **Currency**: cookie `currency`; default from geo (NG → NGN, else USD); switcher in footer/header.
- **Payments**: `createOrder` creates a `pending_payment` order, then redirects to Paystack/Stripe; a **webhook** marks it `paid` (never trust the redirect alone). Stock is decremented on `paid`.

---

## 6. Admin console — key flows

1. **Add product**: department → category → name/description/details/care → images (drag to reorder, alt text, optional per-finish image) → options (e.g. Size, Colour) → generated variant matrix (SKU, stock, price per currency) → SEO → Save as draft / Publish. Publishing revalidates the storefront.
2. **Inventory**: table of variants, inline stock edit, low-stock filter.
3. **Orders**: filter by status, open order → change status (adds OrderEvent, emails customer), add tracking number, refund (owner only).
4. **Staff** (owner): invite by email, set role.
5. Guarding: `/admin/*` checked server-side in layout + every admin action checks role. Staff can't reach settings/refunds.

---

## 7. Build phases

**Phase 0 — Setup (½ day)**
- `create-next-app` (TS, App Router, no Tailwind), install Astryx core + StyleX plugin + CLI, `astryx init`, `theme add neutral`, define the Massimo theme (palette, serif heading font, square radius).
- Project layout, ESLint, Prettier, fixtures folder.

**Phase 1 — Storefront (frontend, mock data)**
1. Shell: announcement bar, header + mega-menu, footer, currency switcher, mobile nav.
2. Landing page.
3. Section homes + category listing with filters (size, colour/finish, price, availability) and sort.
4. PDP with variant logic (unavailable combos disabled, low-stock tag, per-finish images).
5. Cart drawer + cart page; wishlist.
6. Checkout (guest + logged-in) with gift options and shipping rates; confirmation page.
7. Auth pages; account area (orders + tracking timeline, addresses, profile); guest order tracking.
8. Static content pages; search; 404/empty states.

**Phase 2 — Admin console (frontend, mock data)**
Admin shell, overview, products list + editor, inventory, orders list + detail, customers, settings.

> **Scope decision (2026-12-09):** this is a portfolio piece and will not be published. Everything stays on
> mock data in `src/lib/api/_mock/`; Phases 3 and 4 are out of scope and kept below only as a record of how
> the platform would go to production.

**Phase 3 — Backend** *(out of scope: portfolio piece, mock data only)*
Neon + Drizzle schema & migrations, seed from fixtures, Better Auth with roles, swap API bodies, R2 uploads, Paystack + Stripe + webhooks, transactional emails (order confirmation, shipped), ISR revalidation.

**Phase 4 — Launch hardening** *(out of scope)*
SEO (metadata, sitemap, Product JSON-LD), analytics, accessibility pass, performance (image sizes, LCP), error monitoring, rate limiting on auth/checkout.

**V2 backlog**: reviews & ratings, discount codes, back-in-stock alerts, gift cards, multi-language.

---

## 8. Open questions (not blocking Phase 0–1)
- Brand assets: logo/wordmark and real product photography? (Phase 1 uses placeholder photos.)
- Which international currencies exactly: USD only, or USD + GBP + EUR?
- Nigerian delivery: flat rate by state group, or a courier API (e.g. GIG, Sendbox)?
- Returns policy and whether customers can request returns from their account.
- Hosting: Vercel (simplest for Next.js) or Cloudflare (matches R2)?
