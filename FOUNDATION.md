# Isaly App Foundation

The rules every Isaly app follows. They are requirements, not suggestions. This file is the single
source: an app's `CLAUDE.md` or `AGENTS.md` points here and does not copy the list. To change a
rule, change it here (and release shared code if the rule has code in `@isaly/app-foundation`).

This repository is public. Rules are written without secrets, keys, project identifiers or internal
hostnames; app-specific values stay in each app's own repository.

Shared code (see `README.md`): `@isaly/app-foundation/auth` holds the sign-in rules that must
behave identically everywhere. Everything else below is a requirement the app implements itself.
App-specific product logic (matching, bookkeeping, AI features and so on) is out of scope.

Status per app (what is done, what is open) is kept in the platform repository, in
`docs/foundation/legal-decisions-and-foundation-status.md`.

## Shared account

- All Isaly apps share one Supabase Auth user pool (`auth.users`) in the shared project. Each app
  owns only its own Postgres schema and its own storage bucket.
- No app adds triggers on `auth.users`: they would fire for every app's sign-ups. Bootstrap the
  app's own rows (profile, roles, memberships) in application code, for example in the
  authentication middleware or through an `ensure_app_account()` function that acts only on
  `auth.uid()`.
- Never delete, disable or modify the shared `auth.users` record from an individual app (for
  example `auth.admin.deleteUser`): it would delete the person's account in every other Isaly app.
  Removing the shared login is a separate, central process.
- **"Radera mina uppgifter" (delete my app data).** Every app offers it to signed-in users. It
  deletes that app's data only: the user's rows in the app's schema and the user's storage objects.
  Self-service is immediate; a support request is handled within 30 days; the shared Isaly login
  stays unless the person asks for removal in all apps (also handled within 30 days). Data the app
  must keep by law (for example bookkeeping) is not deleted, and the privacy policy says so.
- Any Supabase client an app creates must pass the app's own schema; the default schema belongs to
  another app.

## Authentication

- Methods: email and password, Google OAuth, password reset (`/reset-password`) and email
  verification. Redirects use `window.location.origin`, so an app works on its own domain as long as
  that domain is on the Supabase redirect allowlist. Do not change the project-wide Site URL
  without checking every app: it is only a fallback shared by all of them.
- Apple login is a central decision (one Apple Developer account, one provider configuration for
  all apps). Do not add it per app.
- **Sign-in behaviour is identical in every app, one account and one experience:**
  - The page is `/auth` with Sign in and Sign up tabs and a forgot-password mode. Signed-in users
    are sent to `/`, or back to the page they tried to reach.
  - **Sign-up with an address that already has an account** (Supabase returns success, sends no
    email and a user with empty `identities`; see `isExistingAccountSignup`) switches to the
    Sign-in tab with the message `auth.signup.existing`. Never "check your email", never a dead
    end. Count no `signup_completed` event for it.
  - A new sign-up that needs verification shows the "check your email" screen and does not
    navigate into the protected area (there is no session yet).
  - Errors go through `authErrorMessage()` (Swedish and English texts for known Supabase errors).
    Never show a raw provider message. Forgot-password always answers neutrally ("if the account
    exists …").
  - The password minimum is 8 characters (`PASSWORD_MIN_LENGTH`, `isNewPasswordLongEnough`). It
    applies only where a password is chosen (sign-up, reset), never to sign-in, so older accounts
    with a shorter password can still sign in.
  - The auth page links `/terms`, `/privacy` and the support address. The funnel events
    `signup_started` and `signup_completed` are sent as described under Analytics.
- The auth rules come from `@isaly/app-foundation/auth`. Change them there, release a new version
  and move the apps to it.

## Feedback and support

- Feedback goes to the shared Isaly Feedback Hub, with one API key per app. Do not build app-local
  feedback storage.
- Every public app has a support and contact path that works while logged out: the shared support
  address via the footer and the auth page.

## Help and documentation

- Every app has an in-app help centre for signed-in users that explains how the app works, written
  for end users in the app's own language or languages. It is reachable from the navigation or the
  account page, and a signed-out path to support exists (see above).
- **Content lives in one typed file** (`src/lib/help/content.ts`): categories, then sections
  (`id`, `title`, `summary`, `tags`), then blocks (`p`, `ul`, `ol`, `h`, `callout` with
  `info`/`warn`/`tip`, `faq`, and optionally `code`). The same file exports a flat search index
  (`buildSearchIndex`) and anchors (`sectionAnchor` = `<categoryId>--<sectionId>`). Keep the
  structure plain so a translation or a move to MDX stays trivial.
- **Page and deep links:** a route with search, category navigation and hash deep links. Small
  `HelpHint` (i) popovers explain a concept in place and link to the full section by anchor.
- **Rules for the content:** describe only what the app really does. No invented features, limits,
  prices or legal facts (legal gaps stay `[TODO: …]`). Say plainly that AI output is guidance, not
  a verdict. No secrets, internal hostnames or admin-only procedures in end-user help (those belong
  in `docs/`). When a feature changes, update its help section in the same PR.
- **Language parity:** apps with more than one UI language keep the help content in all of them
  with identical structure. Swedish is primary.
- **Tests:** at least a structural test (unique anchors, no empty text, language parity) and a
  search test.
- **Optional:** an AI help chat. It must go through the app's AI budget and fail closed; apps
  without an AI budget skip it.
- **Developer documentation** (deployment steps, migrations, runbooks, checklists) is separate from
  the help centre and lives in the repository's `docs/` folder, with a short pointer from
  `CLAUDE.md` or `AGENTS.md`.

## AI usage and quotas

Applies to every app that makes AI requests on a user's behalf. Users can always see how much AI
use they have, how much they have used and why a request was carried out or refused.

- **One entry, checked on the server.** Every AI request goes through the app's shared AI gateway,
  which respects the app's global request budget and fails closed. Allowances are enforced on the
  server; the browser is never the only check.
- **Reserve before sending.** A request takes its place in the allowance in one atomic step (a
  database function under a lock, or an equivalent conditional write) before anything is sent to
  the provider, so concurrent requests can never take more places than the allowance has. A
  request refused before it is sent costs the user nothing.
- **Only successful calls count, and never twice.** A provider error, a timeout, a refusal by the
  global budget or an answer the feature cannot use does not count. Each call has one id: a
  gateway resend belongs to the same call. A reservation that is never finished expires and stops
  counting.
- **Record every call.** User, the unit the allowance belongs to (user, household or
  organisation), plan or tier, feature, the model that actually answered, input tokens, output
  tokens (and reasoning tokens where the provider reports them), total tokens, attempts, time,
  status and a categorical failure reason. Token counts come from the provider's response, never
  from estimates. Never store a prompt, an image, an answer or provider error text.
- **Calls and tokens are two measures.** Allowances count calls. Token-based limits are introduced
  only after a written proposal of their consequences has been approved.
- **Allowances follow the plan.** The limits per plan have one definition (configuration or a code
  constant), and the pricing page shows the same numbers. Nothing is unlimited. A plan change
  applies from the next request. Where a feature can run on more than one model, each model has
  its own allowance per plan: the app checks the model it intends to use, may switch only to a
  model the plan includes that is not more expensive, and records the model that answered.
- **Reset.** Allowances run per calendar month in one documented time zone, and the app shows the
  reset date.
- **Privacy.** The usage records are server-only (no privileges for the API roles). A user sees
  their own usage, or the totals of the household or organisation the allowance belongs to, never
  another person's calls.
- **Usage view.** A signed-in page shows the plan; per feature or model the calls used of the
  limit with a progress bar and what is left (or "limit reached" / "not in your plan"); tokens in
  and out; tokens per model; the period's total tokens; the reset date; and a short explanation of
  the difference between calls and tokens. The help centre explains it too.
- **Messages where the action is.** Next to the AI action, without blocking the normal flow: only a
  few left, limit reached (with the reset date), not in the plan, and which model was used instead
  when the app switched. A technical failure says to try again later and that nothing was counted.
  Provider errors and plan limits are separate messages. All in every UI language.
- **Operator insight.** Telemetry per call with feature, model, outcome, token counts and an
  estimated cost from a per-model price table whose prices are marked as confirmed or not (never
  user content). Where an app has no admin tooling to change limits per plan or to see cost and
  usage per model and per user, the owner gets a proposal for it.
- **Tests.** At least: a full allowance, one nearly used up, one used up, the switch to another
  model (if the app has one), every model used up, a provider failure, concurrent requests against
  a real database, a new month, a plan change and token counts that differ between models.

## Installable app

- Every Isaly app can be installed on a phone or computer as a web app (PWA). This is a
  requirement for every app, not an option.
- **Manifest:** `site.webmanifest`, linked from the root document, with `name`, `short_name`, `id`,
  `start_url`, `display: standalone` and PNG icons at 192 and 512 px. An `apple-touch-icon`,
  `theme_color`, `background_color` and `scope` are recommended, as is a 512 px
  `maskable` icon with the motif inside the central 80 % so Android can crop it to any shape. `start_url` is the page the
  installed app opens on: the signed-in entry page, or `/` when that page redirects signed-in users.
- **Install prompt:** the signed-in app shows a dismissible banner that offers installation. It
  uses the browser's native install prompt where there is one and short manual steps otherwise
  (iOS: Share, then "Add to Home Screen"). It stays hidden when the app already runs installed,
  was installed earlier or was dismissed, and stays quiet on desktop browsers that have no native
  prompt. The dismissed and installed flags live in `localStorage`, read and written inside
  `try`/`catch` because storage can be unavailable.
- **Service worker:** served from the site root (`/sw.js`, scope `/`) and registered only in
  production builds and secure contexts (HTTPS; `localhost` for local tests). Its script carries
  the deployment id as version, so every deploy installs a new worker, and old caches are deleted
  when it activates.
- **Offline and caching:** pages always go to the network; offline, a static, bilingual
  `/offline.html` (`noindex`) is shown. Signed-in pages and user data are never cached, so nothing
  private stays on a shared device. Hashed build assets may be cache-first, fonts and icons
  stale-while-revalidate. API routes, server functions, the database, other origins and non-GET
  requests pass straight through.
- **Updates:** a new worker waits until the user accepts; the app then shows a translated notice
  with an update button that activates it and reloads the page once (never on the first install).
  Installed apps look for an update when they return to the foreground.
- **Push notifications:** the worker handles `push` (a JSON payload with title, body and URL) and
  `notificationclick` (opens only same-origin URLs). An app asks for permission only after a user
  action, stores subscriptions server-side and keeps VAPID keys in its environment. iOS delivers
  push only to an app added to the Home Screen (iOS 16.4 or later).
- **Help:** the help centre has a section on installing the app on iPhone, Android and a computer,
  and says what works offline.
- **Tests:** the manifest's required fields and icons, and that the worker never handles API
  routes, server functions, other origins or non-GET requests.
- **No store links:** link to App Store or Google Play only when a real listing exists.
- **Texts** exist in every language the app has (Swedish and English at least).
- **Reference implementation:** Coop Chronicle: `src/components/install-app-prompt.tsx` and the
  pure helper `src/lib/pwa-install.ts` (install prompt), `src/lib/service-worker.ts` with the route
  `src/routes/sw[.]js.ts` (worker), `src/lib/pwa-update.ts` (registration and updates) and
  `public/offline.html`. Copy it as is; only the strings and the manifest values differ per app.

## Legal

- Every public app has `/privacy`, `/terms` and a public support path, linked from the footer and
  from the sign-up and login page.
- The privacy page lists only subprocessors the code actually uses.
- Legal facts Isaly has not supplied stay as visible `[TODO: …]` markers. Do not replace a marker
  with invented legal text.

## Public pages and discoverability

- **Every public app has a public landing page at `/`**, rendered on the server so search engines
  and link previews see the content. Signed-in users are sent straight on to the signed-in entry
  page; signed-out visitors see the landing page, never a bare redirect to `/auth`. The page says,
  in the app's primary language, who the app is for, what it does and what makes it different, and
  has one clear call to action (sign up). It links `/privacy`, `/terms`, the help centre and the
  support path, and sends `landing_view` (see Analytics).
- **Only real facts:** the landing page and every public page follow the help-centre content
  rules: no invented features, customers, reviews, prices or comparisons. A price is shown only
  once Isaly has decided it.
- **Public help:** the help centre content (see Help and documentation) is also reachable signed
  out, as public server-rendered pages with one URL per section, so the articles can be found by
  search. In-app links and `HelpHint` anchors keep working. Sections that only make sense signed in
  may stay private.
- **Feature pages (optional):** a short public page per main feature or common question (for
  example "moving from another system"), each aimed at one search query and linking to sign-up and
  to the matching help section. Same content rules as above.
- **Technical basics, required on every public app:**
  - `robots.txt` that allows the public pages, disallows signed-in and API routes, and names the
    sitemap.
  - `sitemap.xml` listing every public URL (landing, feature pages, public help, `/privacy`,
    `/terms`), generated from the routes and help content, not maintained by hand.
  - A unique `<title>` and `meta description` per public page, a canonical URL on the app's
    production domain, and `lang` on `<html>` matching the page's language.
  - Open Graph and Twitter tags (`og:title`, `og:description`, `og:url`, `og:image` at 1200×630
    px, `twitter:card` = `summary_large_image`), so shared links show a preview.
  - Structured data (JSON-LD `SoftwareApplication` on the landing page, `FAQPage` where a public
    page has FAQ blocks), with only facts that are true.
  - Signed-in pages, `/auth`, invitation and token links, API routes and preview deployments are
    `noindex` (preview domains via `X-Robots-Tag` or the hosting platform's setting).
- **Search consoles:** each production domain is verified in Google Search Console and Bing
  Webmaster Tools and its sitemap submitted. The verification value (DNS record or meta tag) is
  not a secret, but it is app-specific and stays in the app's repository, not here.
- **Launch readiness:** an app is promoted to the public (announcements, directories, outreach)
  only when its legal pages have no open `[TODO: …]` markers, the support path works and the
  funnel events are sent.

## Email

- Every email that can be unsubscribed from (that is, not an authentication email) has a
  per-address unsubscribe token, a link to the public `/unsubscribe` page, and the headers
  `List-Unsubscribe` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058).
- Suppressed addresses are never emailed.
- Transactional mail the user needs to receive (for example invoices) is not marketing; keep the
  distinction explicit in the app.

## Webhooks and cron

- Never use a Supabase publishable (anon) key as webhook or cron authentication: it is public.
- Server-to-server routes authenticate with a dedicated secret in a header (`x-import-secret`) or
  the service-role key, compared in constant time. Signed provider webhooks (for example Stripe)
  use the provider's own signature check instead.

## Domains

- Production apps use a subdomain of `isaly.se`. Moving an app to its domain needs, outside the
  repository: the domain on the hosting project and its DNS record, the public app URL variables,
  the domain on the Supabase redirect allowlist, and every scheduled job that calls the app by
  absolute URL pointed at the new domain.
- Password reset, email verification and Google OAuth redirect back to `window.location.origin`;
  the allowlist entry covers all three.

## Analytics

- The shared funnel event names are fixed: `landing_view`, `signup_started`, `signup_completed`,
  `onboarding_completed`, `first_core_action`, in that order. App-specific events may be added but
  must not rename these.

## Pull requests and CI

- Every app uses the same PR template (`.github/pull_request_template.md`): summary, testing, an
  Isaly App Foundation checklist (shared account, secrets and webhooks, legal and email, public
  pages and discoverability, AI, including AI usage and quotas) and deployment notes. Copy it
  unchanged to a new app and fill in the checklist in each PR.
- The public pages item reads: "Public pages follow 'Public pages and discoverability' (only real
  facts; new public URLs in the sitemap; signed-in, `/auth`, invite/token and API routes
  `noindex`; title, description, canonical and OG tags per public page) — or N/A: no public page
  or route change". It sits under **User-facing**, before the language line.
- Every PR runs, and must pass, formatting (`prettier --check`), lint (`eslint --max-warnings 0`),
  tests, typecheck and build. All steps are blocking. New code must not add lint errors or
  warnings.
- Migrations that touch the shared database are applied by hand and each has a rollback and a
  read-only drift check; never use `supabase db push` against the shared project.
