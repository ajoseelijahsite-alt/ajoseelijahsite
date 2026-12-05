# The Ajose Elijah Company website

Next.js 16 (App Router) site with a built-in admin at `/admin` where every
piece of content can be edited: text, images, buttons, menu, contact details,
SEO, homepage section order and visibility, and the book page.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET
npm run dev                  # http://localhost:3000, admin at /admin
```

Without database/storage credentials, local development stores content in
`.data/store.json` and uploads in `.data/uploads/` (both git-ignored).

## Deploy on Vercel

Set these in Vercel > Project Settings > Environment Variables:

| Variable | Value |
| --- | --- |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Owner login for `/admin` |
| `SESSION_SECRET` | 32+ random characters (`openssl rand -base64 48`) |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon Postgres connection strings (pooled / direct) |
| `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET` | Neon object storage for image uploads |

Production should use the Neon `production` branch; preview deployments and
local development should use a separate Neon branch (e.g. `development`) so
testing never touches live content. Without a database the site shows its
built-in content and the admin explains that saving is not connected.

## Using the admin

| Page | What it does |
| --- | --- |
| Dashboard | Overview, unread enquiries, shortcuts |
| Homepage | Show/hide, reorder, duplicate, add or delete sections; edit each one |
| Book page | Everything on `/book` |
| Site settings | Logo, contact details, menu, social links, SEO, footer, Meta Pixel ID |
| Media library | Upload images (JPG, PNG, WebP, AVIF, GIF up to 8 MB) |
| Enquiries | Messages from the contact form, with reply/WhatsApp shortcuts |
| History | The last 20 published versions; restore any of them |
| Team | Owner adds editors (e.g. a team member) and resets their passwords |

Edits stay private until **Publish changes** is pressed; the live site
updates immediately after.

## Where things live

- `src/lib/content/schema.ts`: the content model (validated on every save)
- `src/lib/content/defaults.ts`: built-in content
- `src/components/admin/schema-fields.ts`: admin form definitions
- `src/components/site/sections/`: homepage sections
- `src/components/motion/primitives.tsx`: shared animation building blocks
- `scripts/generate-contours.mjs`: regenerates the contour-line texture

## Security notes

- Admin sessions are signed, HttpOnly cookies; passwords are hashed with scrypt.
- Failed logins are rate limited; the contact form has rate limiting and a honeypot.
- Admin write requests must come from the site's own origin.
- Uploads accept raster images only (no SVG).
