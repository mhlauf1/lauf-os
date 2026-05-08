Paste this entire block into:

```txt
docs/simple-v1-spec.md
```

````md
# Lauf OS Simple V1 Spec

Version: 0.1  
Owner: Michael Laufersweiler  
Project: Lauf OS  
Status: Active V1 Direction  
Last updated: 2026-05-03

---

## 1. Purpose

This document defines the simplified v1 direction for Lauf OS.

The previous planning docs describe a larger long-term operating system with clients, projects, initiatives, assets, finances, logs, contacts, infrastructure, command palette, and more.

That larger vision may still be useful later.

But the immediate v1 should be much smaller.

The current goal is to build a simple, useful internal dashboard that lets Michael see all client/project/account records in one list and quickly view or edit the important details in a side sheet.

The first version should solve one job well:

> “Show me all my client/project context in one clean dashboard, and let me edit it without leaving the page.”

---

## 2. Why the Direction Changed

The original Lauf OS plan became too large for the immediate need.

It was not wrong as a future vision, but it was overbuilt for v1.

The current pain is simpler:

- There are several clients and projects
- Important details are scattered
- Links are hard to find quickly
- Infrastructure info is easy to forget
- Contacts and notes live in memory/email
- Switching between projects takes too much mental effort

The first version does not need a full operating system.

It needs a clean, editable client dashboard.

---

## 3. New V1 North Star

The app should make Michael feel:

> “I can open one screen and immediately see every client/project I care about, click one, and update the important details in seconds.”

---

## 4. Product Summary

Lauf OS Simple V1 is a private client/project dashboard.

It contains a single primary list of records. Each record represents a client, project, account, prospect, or internal workstream.

Clicking a row opens a shadcn/ui side sheet where the full record can be viewed and edited.

There are no separate project detail pages in v1.

There are no complex nested entities in v1.

There is one main dashboard and one main editable record type.

---

## 5. Primary User

Michael Laufersweiler.

Michael needs a fast internal tool to manage website design/development client context without relying on:

- Memory
- Desktop folders
- Browser history
- Email chains
- Scattered notes
- GitHub/Vercel dashboards
- AI chat history

---

## 6. Core V1 Job

The app should help Michael answer:

- Who are my current clients/projects?
- What is the status of each?
- Who is the primary contact?
- What are the important links?
- Where is the website?
- Where is the GitHub repo?
- Where is the Vercel project?
- Where is the CMS?
- Who handles DNS?
- Where is the domain registered?
- Who handles email?
- When did this start?
- When was it last updated?
- What relationship context should I remember?
- What notes matter?

---

## 7. V1 Concept

Use one core concept:

```txt
Client Record
```

A client record can represent any of the following:

- A true client
- A client project
- A portfolio account
- A specific website
- A prospect
- An internal Lauf project

Examples:

- Embark Pet Services
- Hound Around Resort
- Boxers Bed & Biscuits
- STOC Advisory
- Cadence Private Capital
- Lauf.co
- Lauf OS
- Maze/Brett prospect

This intentionally avoids modeling clients and projects separately in v1.

The model can be split later if the app proves useful and the need becomes clear.

---

## 8. Main Screen

The main screen is a dashboard list/table.

Route:

```txt
/app
```

or:

```txt
/app/dashboard
```

Preferred v1 route:

```txt
/app
```

The screen should show all client records in a clean, scannable table or list.

---

## 9. Dashboard Columns

The dashboard should show only the most useful fields at a glance.

Recommended visible columns:

- Name
- Status
- Type
- Primary contact
- Website/live URL
- Last updated
- Date started
- Notes preview

Optional columns if they fit cleanly:

- GitHub
- Vercel
- CMS
- DNS provider
- Registrar

Avoid making the table too wide or noisy.

The table should help Michael scan quickly, not show every field at once.

---

## 10. Row Interaction

Clicking a row opens a side sheet.

The user should not navigate to a new page.

The side sheet should slide out from the right using shadcn/ui Sheet.

The side sheet should contain:

- Full record details
- Editable fields
- Save/cancel behavior
- Important links
- Notes
- Relationship context
- Infrastructure fields

This is the core interaction of v1.

---

## 11. Side Sheet Behavior

The side sheet should feel like the main working surface.

It should allow Michael to:

- View all details
- Edit fields
- Save changes
- Open links
- Copy URLs
- Update notes
- Close and return to the list

The dashboard should remain visible behind the sheet.

This keeps the user oriented and avoids unnecessary navigation.

---

## 12. V1 Fields

The client record should include the following fields.

---

## 12.1 Identity

```txt
name
type
status
relationship_context
notes
```

### Name

The display name.

Examples:

- Hound Around Resort
- Embark Pet Services
- STOC Advisory

### Type

Simple category of record.

Suggested values:

```txt
Portfolio
Website
Maintenance
Prospect
Internal
Other
```

### Status

Simple working status.

Suggested values:

```txt
Prospect
Active
In Progress
Waiting
Live
Maintenance
Paused
Archived
```

### Relationship Context

Short or long text explaining the relationship.

Examples:

- “Embark portfolio client. Hound Around established the style direction for future sites.”
- “Peter introduced Maze/Brett. Possible future opportunity.”
- “One-off website project with possible ongoing updates.”

### Notes

General freeform notes.

---

## 12.2 Contacts

V1 should keep contacts simple.

Recommended first implementation:

```txt
primary_contact_name
primary_contact_role
primary_contact_email
primary_contact_phone
primary_contact_notes
```

This is intentionally simple.

Later, contacts can become a separate table if needed.

Optional future-friendly alternative:

```txt
primary_contacts: jsonb
```

But for v1, simple fields are easier and probably enough.

---

## 12.3 Links

Store important URLs directly on the record in v1.

Fields:

```txt
website_url
live_url
staging_url
github_url
vercel_url
cms_url
figma_url
drive_url
other_url
```

Notes:

- `website_url` and `live_url` may overlap.
- That is okay for v1.
- The goal is usefulness, not perfect modeling.
- Later, links can become a separate table.

The UI should make these easy to open and copy.

---

## 12.4 Infrastructure

Store infrastructure as simple fields directly on the record.

Fields:

```txt
dns_provider
domain_registrar
email_provider
hosting_provider
cms_provider
domain_notes
infrastructure_notes
```

Examples:

- DNS provider: Cloudflare
- Domain registrar: GoDaddy
- Hosting provider: Vercel
- CMS provider: Sanity
- Email provider: Microsoft 365

The goal is to prevent “where is this controlled?” confusion.

---

## 12.5 Dates

Fields:

```txt
date_started
created_at
updated_at
archived_at
```

Notes:

- `date_started` is manually entered.
- `updated_at` is the system timestamp, automatically set on every save.
- `created_at` and `updated_at` are system timestamps.
- `archived_at` supports soft archive later.

---

## 13. Proposed Database Table

Use one table in v1:

```txt
client_records
```

or:

```txt
clients
```

Recommendation:

Use:

```txt
clients
```

Reason:

- It is simple
- It matches the language Michael naturally uses
- It can still evolve later

---

## 14. Proposed Schema

Initial schema:

```txt
id
user_id

name
type
status

relationship_context
notes

primary_contact_name
primary_contact_role
primary_contact_email
primary_contact_phone
primary_contact_notes

website_url
live_url
staging_url
github_url
vercel_url
cms_url
figma_url
drive_url
other_url

dns_provider
domain_registrar
email_provider
hosting_provider
cms_provider
domain_notes
infrastructure_notes

date_started

created_at
updated_at
archived_at
```

---

## 15. Enums

## 15.1 Type Enum

Use:

```txt
portfolio
website
maintenance
prospect
internal
other
```

Display labels:

```txt
Portfolio
Website
Maintenance
Prospect
Internal
Other
```

---

## 15.2 Status Enum

Use:

```txt
prospect
active
in_progress
waiting
live
maintenance
paused
archived
```

Display labels:

```txt
Prospect
Active
In Progress
Waiting
Live
Maintenance
Paused
Archived
```

---

## 16. V1 Pages

V1 should have as few pages as possible.

Required:

```txt
/app
```

Optional:

```txt
/auth/sign-in
```

Potential later:

```txt
/app/settings
```

No required detail pages.

No nested routes.

No separate projects area.

No finances area.

No assets area.

No command palette in v1.

---

## 17. V1 Components

Core components:

```txt
ClientDashboard
ClientTable
ClientSheet
ClientForm
StatusBadge
TypeBadge
UrlButton
CopyButton
EmptyState
```

Optional helper components:

```txt
SectionHeader
FieldGroup
DateDisplay
TextareaField
```

Keep the component structure simple.

---

## 18. Client Dashboard

The dashboard should include:

- Page title
- Short description
- New client button
- Search/filter if easy
- Client table/list
- Empty state

Suggested page title:

```txt
Clients
```

Suggested subtitle:

```txt
A simple operating list for Lauf clients, projects, prospects, and internal work.
```

Primary action:

```txt
New Record
```

or:

```txt
New Client
```

Recommendation:

Use:

```txt
New Client
```

Even if the record can represent projects/prospects too.

---

## 19. Client Table

The table should be clean and scannable.

Suggested columns:

```txt
Name
Status
Type
Primary Contact
Website
Last Updated
Started
```

Row click:

```txt
Open side sheet
```

Inline actions:

- Open website
- Open GitHub if visible
- Open Vercel if visible

But keep inline actions minimal.

The main action is opening the side sheet.

---

## 20. Client Sheet

The side sheet should be the main detail/edit experience.

Use shadcn/ui Sheet.

Recommended sheet width:

- Desktop: wide enough for comfortable editing
- Mobile: full width

Suggested sections inside sheet:

1. Header
2. Identity
3. Contact
4. Links
5. Infrastructure
6. Relationship Context
7. Notes
8. Metadata

---

## 21. Client Sheet Header

Show:

- Name
- Status badge
- Type badge
- Last updated
- Save button
- Close button

If editing happens inline, save button should be clearly visible.

Alternative:

- Always editable fields
- Save button at bottom/sticky footer

Recommendation:

Use a clear edit form inside the sheet with save/cancel.

---

## 22. Client Sheet Sections

## 22.1 Identity Section

Fields:

- Name
- Type
- Status
- Date started

---

## 22.2 Contact Section

Fields:

- Primary contact name
- Role
- Email
- Phone
- Contact notes

---

## 22.3 Links Section

Fields:

- Website URL
- Live URL
- Staging URL
- GitHub URL
- Vercel URL
- CMS URL
- Figma URL
- Drive URL
- Other URL

Each populated URL should have:

- Open button
- Copy button if easy

---

## 22.4 Infrastructure Section

Fields:

- DNS provider
- Domain registrar
- Email provider
- Hosting provider
- CMS provider
- Domain notes
- Infrastructure notes

---

## 22.5 Relationship Context Section

Textarea for relationship context.

---

## 22.6 Notes Section

Textarea for general notes.

---

## 22.7 Metadata Section

Read-only:

- Created at
- Updated at

---

## 23. Create Flow

Clicking “New Client” should open an empty side sheet.

The user can enter details and save.

Minimum required field:

```txt
name
```

Recommended default values:

```txt
type = website
status = active
```

After save:

- Sheet can stay open with saved record
- Dashboard list updates
- Success feedback appears

---

## 24. Edit Flow

Clicking a row opens the sheet populated with that record.

The user can edit fields and save.

After save:

- Sheet remains open or closes depending on UX
- Dashboard row updates
- `updated_at` updates
- `last_updated_at` may update automatically

Recommendation:

Keep sheet open after save and show saved state.

---

## 25. Delete / Archive Flow

V1 can skip hard delete.

If needed, support archive later.

Recommended v1:

- No delete at first
- Optional status = archived
- Optional archived_at later

This avoids accidentally deleting useful business context.

---

## 26. Search and Filters

V1 includes client-side text search. Search matches against:

- Name
- Status
- Type
- Primary contact
- Notes
- Relationship context

The dashboard shows filtered count vs total when a search is active.

Status/type filters can be added later if needed.

---

## 27. Authentication

Auth is optional for the very first local prototype, but recommended before deployment.

Recommended approach:

- If building locally only, auth can wait.
- If deploying to Vercel, add auth before production use.

Simple rule:

```txt
No public deployed app without auth.
```

For implementation, this means auth can be ticketed after the basic dashboard if needed.

---

## 28. Storage / Database

Use a real database if the app is going to be deployed.

Recommended:

- Postgres
- Drizzle ORM
- Neon

But the schema should remain tiny.

Do not add:

- Separate projects table
- Links table
- Contacts table
- Assets table
- Finance tables
- Initiatives table

until the simple client dashboard proves useful.

---

## 29. Tech Stack

Still recommended:

- Next.js 16
- TypeScript
- Tailwind CSS
- shadcn/ui
- Drizzle ORM
- Neon Postgres
- Better Auth later if deploying

Keep the stack professional, but keep the product tiny.

---

## 30. What V1 Explicitly Does Not Include

Do not build these in simple v1:

- Separate projects table
- Separate contacts table
- Separate links table
- Separate infrastructure table
- Assets
- Finances
- Initiatives
- Logs
- Notes table
- Command palette
- Client portal
- Multi-user organizations
- Roles/permissions
- External API integrations
- Stripe
- QuickBooks
- GitHub API
- Vercel API
- Cloudflare API
- Email ingestion
- AI summaries
- Automated audits
- Public sharing
- File uploads

All of these are future possibilities.

---

## 31. Revised Build Tickets

The simple v1 should be built with a much smaller ticket list.

---

## Ticket 001: Simplify Docs Around Simple V1

Goal:

Make `docs/simple-v1-spec.md` the source of truth for immediate implementation.

Acceptance criteria:

- `docs/simple-v1-spec.md` exists
- Larger docs are treated as future vision
- Codex is instructed to follow simple v1 for implementation
- No app code required

---

## Ticket 002: Initialize Next App

Goal:

Create the Next.js app foundation.

Acceptance criteria:

- Next.js app runs locally
- TypeScript enabled
- App Router enabled
- No business features implemented yet

---

## Ticket 003: Configure shadcn/ui

Goal:

Set up Tailwind and shadcn/ui.

Acceptance criteria:

- shadcn/ui works
- Sheet, Button, Input, Textarea, Select, Badge, Table components available
- Global styles are clean

---

## Ticket 004: Add Simple Client Schema

Goal:

Create the single `clients` table for simple v1.

Acceptance criteria:

- Clients table includes v1 fields
- Type/status enums exist
- Timestamps exist
- Migration runs

---

## Ticket 005: Build Client Dashboard Table

Goal:

Show client records in a clean dashboard table.

Acceptance criteria:

- `/app` shows clients
- Table columns match simple v1
- Empty state exists
- New Client button exists

---

## Ticket 006: Build Client Side Sheet

Goal:

Open a shadcn side sheet when clicking a row.

Acceptance criteria:

- Row click opens sheet
- Sheet shows all client fields
- Sheet sections are organized
- Sheet can close without navigation

---

## Ticket 007: Add Create/Edit Save Flow

Goal:

Make the dashboard functional.

Acceptance criteria:

- User can create client from sheet
- User can edit client from sheet
- Save persists to database
- Dashboard updates after save
- Basic validation exists

---

## Ticket 008: Add Link Open/Copy Actions and Polish

Goal:

Make the record useful for daily operation.

Acceptance criteria:

- Populated URLs have open buttons
- URLs can be copied if easy
- Status/type badges look clean
- Empty states are useful
- Layout feels polished

---

## Ticket 009: Add Seed Data

Goal:

Add initial real-ish Lauf records.

Acceptance criteria:

- Seed includes Embark
- Seed includes Hound Around
- Seed includes STOC
- Seed includes Cadence
- Seed includes Lauf internal record
- No private secrets are committed

---

## Ticket 010: Add Auth Before Deployment

Goal:

Protect the app before it is public.

Acceptance criteria:

- Auth is configured
- `/app` requires sign-in
- No unauthenticated access to client records
- User data is scoped

This can happen before or after the simple dashboard depending on local/deployment needs.

---

## 32. New Implementation Rule

For now, Codex should ignore the larger long-term docs for implementation unless explicitly told otherwise.

Codex should treat this file as the implementation source of truth:

```txt
docs/simple-v1-spec.md
```

The larger docs remain useful as future vision, but they should not drive v1 implementation.

---

## 33. Standard Codex Prompt for Simple V1

Use this prompt when starting simple v1 tickets:

```txt
You are working in the Lauf OS repo.

Important:
The project has older long-term planning docs, but the immediate implementation source of truth is:

- docs/simple-v1-spec.md

Read that file first.

You may also reference:
- docs/design-principles.md
- notes/business-context.md

Do not implement the larger future OS plan.
Do not add projects, initiatives, assets, finances, command palette, or separate links/contacts tables unless the current ticket explicitly asks for them.

We are working only on Ticket XXX from docs/simple-v1-spec.md.

Branch:
feature/XXX-ticket-name

Goal:
[copy ticket goal]

Acceptance Criteria:
[copy acceptance criteria]

Rules:
- Stay within this ticket.
- Keep the app small.
- Do not overengineer.
- Do not implement future features.
- Use shadcn/ui where helpful.
- Prioritize the single dashboard + side sheet workflow.
- Ask before introducing new dependencies.

When finished, summarize:
1. What changed
2. Files changed
3. Commands to run
4. Acceptance criteria status
5. Anything that needs manual review
```

---

## 34. Success Criteria for Simple V1

Simple v1 is successful when Michael can:

- Open Lauf OS
- See a list of clients/projects/accounts
- Click a row
- View important context in a side sheet
- Edit details
- Save changes
- Open important links
- Quickly remember what each client/project is
- Stop relying only on memory/browser history/Desktop folders for client context

---

## 35. Future Expansion Path

If simple v1 becomes useful, then expand gradually.

Possible next additions:

1. Multiple contacts per client
2. Separate links table
3. Projects under clients
4. Asset uploads
5. Finance tracking
6. Logs/history
7. Command palette
8. Auth hardening
9. Deployment
10. Client-facing views

Do not build these until the simple dashboard is actually useful.

---

## 36. Simple V1 Definition of Done

Simple v1 is done when:

- The app has one main client dashboard
- Client records can be created
- Client records can be edited
- Clicking a record opens a side sheet
- The side sheet contains identity, contact, links, infrastructure, context, and notes
- Important URLs can be opened quickly
- The interface feels clean and useful
- The app solves the immediate context-switching problem
````
