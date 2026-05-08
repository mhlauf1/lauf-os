# Ticket 011 — Domain Lookup & Auto-fill Infrastructure Fields

**Project:** Lauf OS
**Status:** Ready for implementation
**Depends on:** Tickets 004 (clients schema), 006 (client side sheet), 007 (save flow)
**Schema changes:** None

---

## Context

You are working in the Lauf OS repo. The implementation source of truth for the simple v1 is `docs/simple-v1-spec.md` — read that first if you haven't already.

This ticket extends the existing `clients` table and the side sheet built in earlier tickets. It does **not** require schema changes — it only writes to existing infrastructure fields on the client record.

**Read before starting:**

- `docs/simple-v1-spec.md` — especially §12.4 Infrastructure and §22.4 Infrastructure Section
- The current `ClientSheet` component and the Infrastructure section
- The existing `clients` schema (fields: `dns_provider`, `domain_registrar`, `email_provider`, `hosting_provider`, `cms_provider`)

**Do not:**

- Add new npm dependencies — use Node built-ins (`node:dns`) and `fetch` only
- Modify the database schema
- Touch unrelated parts of the side sheet or dashboard
- Build any UI for the `raw` debug data on the API response — that field is for tuning the detection logic during development, not for users

You may update this spec file with engineering decisions you make during implementation. Treat it as a living document.

---

## Goal

Add a single-click action in the Client side sheet that looks up a client's domain and populates the empty Infrastructure fields automatically.

The user keeps full control: only **empty** fields are populated. Fields they've manually typed into are never overwritten. Returned values become form state — the user still clicks the existing Save button to persist.

---

## Why This Matters

Manual entry of infrastructure data (DNS provider, registrar, email host, hosting host, CMS) is the highest-friction part of creating or updating a client record. Every site we work on already broadcasts most of this publicly via DNS records, RDAP, and HTTP response headers. Pulling it programmatically turns a 5-minute tab-switching exercise into a sub-second button press.

The bigger reason: the dashboard is only useful if it stays current. The lower the friction to add or update a client, the more likely it is to actually get used.

---

## Feature Summary

In the Infrastructure section of the Client side sheet, add a small "Auto-fill from domain" button.

When clicked:

1. Extract a clean domain from the record's `website_url` (fall back to `live_url` if website is empty).
2. Hit `GET /api/lookup?domain={domain}`.
3. For each returned field, populate the matching form field **only if the form field is currently empty**.
4. Show a success toast listing what was filled, or an error toast if the lookup failed.
5. The user reviews the populated values and clicks the existing Save button to persist.

---

## Part 1: API Route

### Endpoint

`GET /api/lookup?domain={domain}`

File: `app/api/lookup/route.ts`

**Input:** any domain-like string. Normalize by trimming, lowercasing, stripping protocol/path/query so `https://www.lauf.co/about?x=1` becomes `lauf.co`. Strip leading `www.` to land on apex (NS and most TXT records live there). Reject empty input with HTTP 400.

### Response Shape

```ts
type LookupResult = {
  domain: string;
  dns_provider: string | null;
  domain_registrar: string | null;
  email_provider: string | null;
  hosting_provider: string | null;
  cms_provider: string | null;
  raw: {
    ns: string[];
    mx: string[];
    txt: string[];
    headers: Record<string, string>;
  };
};
```

Always returns HTTP 200 with this shape on success (including partial success). Individual top-level fields are `null` when detection couldn't determine a value — partial results are valuable.

The `raw` block exists so that during development, when a lookup returns `null` for a field, you can inspect the underlying data and add a new detection pattern. It is not displayed in the UI.

### Implementation Approach

Use Node built-ins only — no new dependencies:

- `node:dns` (`promises.resolveNs`, `resolveMx`, `resolveTxt`) for DNS records
- `fetch` to hit `https://rdap.org/domain/{domain}` for registrar info (RDAP is the modern JSON-based replacement for WHOIS — no auth required, redirects to the appropriate TLD's RDAP server automatically)
- `fetch` to retrieve `https://{domain}` once for response headers and a small slice of HTML body (used for CMS detection)

Run all lookups **in parallel via `Promise.allSettled`**. The total request budget should be sub-second on a normal connection. Never let one failed lookup block the others.

### Detection Logic (starting points)

Extract detection into its own module: `lib/lookup/detect.ts`. These functions are intentionally simple pattern-matching dictionaries — easy to extend as new providers turn up. Treat them as living code.

```ts
// lib/lookup/detect.ts

export function detectDnsProvider(ns: string[]): string | null {
  const j = ns.join(" ").toLowerCase();
  if (j.includes("cloudflare")) return "Cloudflare";
  if (j.includes("awsdns")) return "AWS Route 53";
  if (j.includes("vercel-dns")) return "Vercel";
  if (j.includes("registrar-servers")) return "Namecheap";
  if (j.includes("dnsimple")) return "DNSimple";
  if (j.includes("digitalocean")) return "DigitalOcean";
  if (j.includes("netlify")) return "Netlify";
  if (j.includes("dnsowl") || j.includes("registrar-servers"))
    return "Namecheap";
  if (j.includes("googledomains") || j.includes("domains.google"))
    return "Google Domains";
  return ns[0] ?? null; // fall back to raw NS hostname
}

export function detectEmailProvider(mx: string[]): string | null {
  const j = mx.join(" ").toLowerCase();
  if (j.includes("google") || j.includes("googlemail"))
    return "Google Workspace";
  if (j.includes("outlook") || j.includes("protection.outlook"))
    return "Microsoft 365";
  if (j.includes("zoho")) return "Zoho Mail";
  if (j.includes("improvmx")) return "ImprovMX";
  if (j.includes("fastmail") || j.includes("messagingengine"))
    return "Fastmail";
  if (j.includes("mailgun")) return "Mailgun";
  if (j.includes("sendgrid")) return "SendGrid";
  return mx[0] ?? null;
}

export function detectHostingProvider(
  headers: Record<string, string>,
): string | null {
  const server = (headers["server"] ?? "").toLowerCase();
  if (headers["x-vercel-id"] || server.includes("vercel")) return "Vercel";
  if (headers["x-nf-request-id"]) return "Netlify";
  if (headers["x-github-request-id"]) return "GitHub Pages";
  if (headers["x-amz-cf-id"]) return "AWS CloudFront";
  if (server.includes("cloudflare"))
    return "Cloudflare (proxy — origin hidden)";
  if (server) return server;
  return null;
}

export function detectCmsProvider(txt: string[], html: string): string | null {
  const blob = (txt.join(" ") + " " + html).toLowerCase();
  if (blob.includes("sanity")) return "Sanity";
  if (blob.includes("contentful")) return "Contentful";
  if (blob.includes("wp-content") || blob.includes("wordpress"))
    return "WordPress";
  if (blob.includes("cdn.shopify")) return "Shopify";
  if (blob.includes("webflow")) return "Webflow";
  if (blob.includes("framer.com")) return "Framer";
  if (blob.includes("ghost.org")) return "Ghost";
  return null;
}
```

### Registrar via RDAP

```ts
async function getRegistrar(domain: string): Promise<string | null> {
  try {
    const res = await fetch(`https://rdap.org/domain/${domain}`, {
      headers: { Accept: "application/rdap+json" },
      redirect: "follow",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const reg = data.entities?.find((e: any) => e.roles?.includes("registrar"));
    const fn = reg?.vcardArray?.[1]?.find((v: any[]) => v[0] === "fn");
    return fn?.[3] ?? null;
  } catch {
    return null;
  }
}
```

### Reference Route Handler

```ts
// app/api/lookup/route.ts
import { NextRequest, NextResponse } from "next/server";
import { promises as dns } from "node:dns";
import {
  detectDnsProvider,
  detectEmailProvider,
  detectHostingProvider,
  detectCmsProvider,
} from "@/lib/lookup/detect";

function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0];
}

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("domain");
  if (!raw)
    return NextResponse.json({ error: "domain required" }, { status: 400 });
  const domain = normalizeDomain(raw);
  if (!domain)
    return NextResponse.json({ error: "invalid domain" }, { status: 400 });

  const [nsR, mxR, txtR, regR, htmlR] = await Promise.allSettled([
    dns.resolveNs(domain),
    dns.resolveMx(domain),
    dns.resolveTxt(domain),
    getRegistrar(domain),
    fetch(`https://${domain}`, { redirect: "follow" }),
  ]);

  const ns = nsR.status === "fulfilled" ? nsR.value : [];
  const mx = mxR.status === "fulfilled" ? mxR.value.map((r) => r.exchange) : [];
  const txt = txtR.status === "fulfilled" ? txtR.value.flat() : [];

  const headers: Record<string, string> = {};
  let html = "";
  if (htmlR.status === "fulfilled" && htmlR.value.ok) {
    htmlR.value.headers.forEach((v, k) => (headers[k] = v));
    try {
      html = (await htmlR.value.text()).slice(0, 50_000);
    } catch {}
  }

  return NextResponse.json({
    domain,
    dns_provider: detectDnsProvider(ns),
    domain_registrar: regR.status === "fulfilled" ? regR.value : null,
    email_provider: detectEmailProvider(mx),
    hosting_provider: detectHostingProvider(headers),
    cms_provider: detectCmsProvider(txt, html),
    raw: { ns, mx, txt, headers },
  });
}
```

You may refactor the structure — this is a working reference, not a contract. Keep detection logic isolated in `lib/lookup/detect.ts` so it's trivial to extend.

### Performance & Reliability

- Total request budget: ~3 seconds. If any single sub-lookup takes longer, let it fail naturally to `null`.
- HTML body capped at 50KB sliced — enough to spot CMS fingerprints, avoids downloading full pages.
- No caching layer in v1. Manual single-shot usage. If usage patterns demand it later, add an in-memory cache keyed by domain with a 1-hour TTL.

### Error Handling

- HTTP 400 if `domain` param missing or unparseable
- HTTP 200 with all-null detection fields if every lookup fails (still returns `raw` for debugging)
- Never throw — wrap each parallel branch and let `Promise.allSettled` handle rejection cleanly

---

## Part 2: UI Integration

### Where the Button Lives

In the Client side sheet, in the Infrastructure section header (per `simple-v1-spec.md` §22.4). Place it right-aligned within the section header, next to any existing collapse chevron.

Label: **"Auto-fill from domain"**. Use a small Lucide icon — suggest `Wand2` or `Sparkles`. Style as a quiet secondary button. Keep it visually subtle — it's a power-user shortcut, not a primary CTA.

### State Machine

| State          | Trigger                                                          | Visual                                                              |
| -------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Disabled**   | No `website_url` and no `live_url` set                           | Grayed out + tooltip: "Add a website URL first"                     |
| **Idle**       | Domain available, ready                                          | Default button appearance                                           |
| **Loading**    | Click → request in flight                                        | Disabled + spinner + label "Looking up…"                            |
| **Success**    | Response received with at least one usable field                 | Toast: "Filled in: {comma-separated field labels}" — return to idle |
| **No results** | Response received, all fields null or all targets already filled | Toast: "No new info found" — return to idle                         |
| **Error**      | Network error or non-200                                         | Toast: "Lookup failed — couldn't reach domain" — return to idle     |

### Field-Fill Rules

**Critical rule: only populate fields that are currently empty.** Never overwrite a value the user has typed.

For each of `dns_provider`, `domain_registrar`, `email_provider`, `hosting_provider`, `cms_provider`:

```
if (formField is empty AND result[field] !== null):
  set formField = result[field]
  add field label to "filled" list for the success toast
```

If a returned value is null and the form field is empty, leave it empty. Never write the strings `"null"`, `"Unknown"`, or `""` into a form field.

This updates form state only — no save. The user reviews the populated values and clicks the existing Save button to persist.

### Domain Source

Extract domain from form state in this priority order:

1. `website_url` if non-empty
2. `live_url` if non-empty
3. else button is disabled

Run input through the same `normalizeDomain` logic on the client side before constructing the fetch URL (or let the server handle normalization — but client-side guard avoids obvious bad calls).

---

## Edge Cases & Gotchas

- **Cloudflare proxying:** if the site sits behind Cloudflare, response headers reflect Cloudflare and the actual origin (Vercel, Netlify, etc.) is hidden. The detect function returns `"Cloudflare (proxy — origin hidden)"` — the user can manually correct.
- **Apex vs www:** always normalize to apex. NS records live on apex; querying `www.lauf.co` for NS often returns nothing.
- **Sites without MX records:** common (e.g., marketing sites without email at the domain). `email_provider` returns null. Correct behavior.
- **RDAP transient failures:** rdap.org occasionally times out or returns 5xx. Registrar branch returns null on any non-200. Don't retry.
- **Non-HTTPS sites:** `fetch('https://...')` may fail. v1 assumes HTTPS-capable sites. Acceptable failure mode.
- **Domain doesn't exist or doesn't resolve:** every branch fails, response is all-nulls, UI shows "Lookup failed" toast.
- **TXT records are arrays of arrays:** Node's `dns.resolveTxt` returns `string[][]`. Flatten before passing to detection.

---

## What NOT to Do

- No new npm dependencies. `node:dns` + `fetch` cover everything required.
- No persistent caching, no DB writes from the lookup route — it's read-only.
- No automatic background re-checking. Manual button only.
- Don't expose the `raw` field in the UI. It's a developer aid for tuning detection logic.
- Don't write any value (including `null`, `""`, or `"Unknown"`) into a form field that already has user input.
- Don't navigate, refresh, close the sheet, or auto-save on success. The user reviews and saves manually.
- Don't add a "rerun lookup" or "reset" button in this ticket. Single action only.

---

## Acceptance Criteria

- [ ] `app/api/lookup/route.ts` exists and handles `GET` with a `domain` query param
- [ ] Domain normalization strips protocol, path, query, and leading `www.`
- [ ] Route returns the documented `LookupResult` shape, including `null` fields where detection failed
- [ ] All sub-lookups run in parallel via `Promise.allSettled`
- [ ] Detection logic lives in `lib/lookup/detect.ts` and is independently testable
- [ ] Total response time ~1s on cached DNS, ~3s worst case
- [ ] "Auto-fill from domain" button appears in the Infrastructure section header of the Client side sheet
- [ ] Button is disabled with explanatory tooltip when no website/live URL is set
- [ ] Clicking the button shows loading state, then success / no-results / error toast
- [ ] Only empty form fields are populated — manually entered values are never overwritten
- [ ] Success toast lists the human-readable labels of the fields that were populated
- [ ] Form state is updated; the user must click the existing Save button to persist
- [ ] No new npm dependencies introduced

---

## Files Likely to Touch

| Path                                                 | Status         | Purpose                                          |
| ---------------------------------------------------- | -------------- | ------------------------------------------------ |
| `app/api/lookup/route.ts`                            | new            | Route handler                                    |
| `lib/lookup/detect.ts`                               | new            | Detection functions                              |
| `lib/lookup/normalize.ts`                            | new (optional) | `normalizeDomain` helper, shared client + server |
| `components/client-sheet/infrastructure-section.tsx` | edit           | Add button + handler                             |
| `components/client-sheet/client-sheet.tsx`           | possibly edit  | Form state plumbing if needed                    |
| `lib/toast.ts` or similar                            | possibly edit  | Toast util if not already present                |

Keep detection isolated so it can be unit-tested without standing up the route.

---

## Out of Scope (Future Tickets)

- Caching lookup results across users
- Periodic re-verification (warn when DNS provider changes from last known)
- Reverse-IP lookup to defeat Cloudflare proxy masking
- Bulk lookup across all clients in a single action
- Lookup history / "last verified" timestamp per record
- HTML scraping for analytics or framework detection beyond CMS
- Storing the `raw` payload for debugging support tickets

These are reasonable extensions but should be earned by the simple version proving useful first.

---

## Workflow

Branch: `feature/011-domain-lookup-autofill`

When finished, summarize:

1. What changed
2. Files changed
3. Commands to run (e.g., `pnpm dev`, manual test against `lauf.co`)
4. Acceptance criteria status (checkbox-by-checkbox)
5. Anything that needs manual review (especially: edge cases you hit during testing that the detect functions don't yet handle — list them so they can be added)
