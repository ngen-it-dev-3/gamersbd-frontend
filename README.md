# GamersBD Web

The storefront and administrator dashboard run as one Next.js App Router application.
The Express/MongoDB API remains a separate project in `../gamersbd-server`.

## Run locally

```powershell
npm install
npm run dev
```

Start the API in a second terminal from `gamersbd-server`:

```powershell
npm run dev
```

- Storefront: `http://localhost:3000/`
- Admin sign-in: `http://localhost:3000/admin/signin`
- Admin dashboard: `http://localhost:3000/admin/dashboard`
- Category landing editor: `http://localhost:3000/admin/category-landings`
- Custom roles: `http://localhost:3000/admin/roles`
- CMS website pages: `http://localhost:3000/admin/cms/pages`
- About Us section editor: `http://localhost:3000/admin/cms/pages/about-us`

Set `NEXT_PUBLIC_API_URL` in `web/.env.local` to the API origin
(`https://gamersbd-api.onrender.com` for local development). Storefront and dashboard API
requests use this shared base. The Express API allows the local web origin
`http://localhost:3000`; add the deployed web origin to its CORS allowlist before
release.

To enable Google sign-in and the optional One Tap prompt, configure the same OAuth
2.0 Web client ID as `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in `web/.env.local` and
`GOOGLE_CLIENT_ID` in `gamersbd-server/.env` (and the API hosting environment).
Allow the storefront origins in Google Cloud's authorized JavaScript origins.
Google still requires user consent; One Tap cannot authenticate users silently
without Google's approval.

## Checks

```powershell
npm run typecheck
npm run lint
npm run build
```

Storefront routes live under `app/(main)` and retain their existing URLs. Admin
pages are defined below `app/(admin)/admin`; the client guard controls navigation
while the API remains the authorization boundary for protected data.

Admins can create custom roles at `/admin/roles`, choose from the API's supported
permission catalog, and assign those roles in User Management. Custom role
permissions are enforced by the API and used to filter dashboard routes.

Privacy Policy, Return & Refund Policy, Shipping Information, Support, Terms &
Conditions, Contact Information, and Buying Guides each have a page-specific
editor and API under CMS & Pages → Website Pages. Policy content supports rich
text, drafts, publishing, and SEO fields; legacy page text is imported without
overwriting existing page content. Public HTML is sanitized by the API. About Us
uses a separate API and ordered section editor with editable copy, layout,
images, links, visibility, SEO, and publishing controls. FAQ entries remain
managed from the separate FAQ page.

The Category Landing Pages editor manages Gaming, Sports, Kids Zone, and Fitness
content through the existing category API. Unconfigured or empty section lists
use nine category-specific default sections and local artwork; product listings
continue to come from the live catalog. The base color can be selected in the
category editor and is stored in `landingPage.themeColor`.

The storefront install prompt and installation help are in the top bar. Privacy
choices are saved through `/api/tracking`; opting out deletes any stored
anonymous browsing history.
