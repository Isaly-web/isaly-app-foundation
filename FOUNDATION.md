# Isaly App Foundation

The rules every Isaly app follows. They are requirements, not suggestions. This file is the single
source: an app's `CLAUDE.md` or `AGENTS.md` points here and does not copy the list. To change a
rule, change it here (and release shared code if the rule has code in `@isaly/app-foundation`).

This repository is public. Rules are written without secrets, keys, project identifiers or internal
hostnames; app-specific values stay in each app's own repository.

Shared code (see `README.md`): `@isaly/app-foundation/auth` holds the sign-in rules that must
behave identically everywhere, and `@isaly/app-foundation/ai` the AI model prices and model-name
checks every app's AI gateway uses. Everything else below is a requirement the app implements
itself.
App-specific product logic (matching, bookkeeping, AI features and so on) is out of scope.

Status per app (what is done, what is open) is kept in the platform repository, in
`docs/foundation/legal-decisions-and-foundation-status.md`.

## App names

Applies to every new app, and to an existing app when it is renamed. It does not rename anything by
itself: an app keeps its name until the project owner decides otherwise.

- **Pattern: one short, distinctive word,** everyday or made up, without "Isaly" in front, for
  example Books, Bodythread or Meritfyr. The word has at most 12 letters, is easy to say in Swedish
  and English, and suits the whole area the app helps with rather than one feature or technology:
  no "AI", "app", "smart" or version number.
- **Isaly is the company, not part of the name.** It is shown as the company behind the app in the
  footer, on the privacy page and terms, and in emails.
- **Same name in every language.** The name is never translated, abbreviated or inflected. What the
  app does is explained by the tagline, which is translated.
- **Before a name is chosen,** check that no other Isaly app uses the word, that the subdomain is
  free, and that no known product or registered trademark in the same field has the name. The
  project owner approves it.
- **The technical names follow from the word.** With the word Books as the example:

  | Where                                                 | Form                 | Example          |
  | ----------------------------------------------------- | -------------------- | ---------------- |
  | Everything users see                                  | `<Word>`             | Books            |
  | Repository, hosting project, `name` in `package.json` | `isaly-<word>`       | `isaly-books`    |
  | Production domain                                     | `<word>.isaly.se`    | `books.isaly.se` |
  | New Postgres schema, analytics and feedback slug      | `<word>`, snake_case | `books`          |

  The domain has one label before `isaly.se`, without dots or hyphens. Technical names are lower
  case without å, ä or ö. Repository and hosting names keep "isaly-":
  users do not see them, and a bare word says too little there.

- **One constant in the code.** The name is `APP_NAME` in `src/lib/app-config.ts`. New code reads it
  from there. Files that cannot, such as the manifest and `offline.html`, repeat it exactly.
- **Where the name is used:**
  - header, sign-in page, help centre, privacy page and terms;
  - footer: `© <year> Isaly · <app name>`;
  - page titles: `<app name> – <tagline>` on the landing page, the page's own title followed by the
    app name everywhere else;
  - `og:site_name` and the name in structured data;
  - manifest: `name` is the app name, optionally followed by the tagline. `short_name` is the app
    name alone, at most 12 characters, because phones cut longer labels;
  - email sender: `<app name> <address>`.
- **Plans** are named after the app, for example "Books Pro", on receipts and wherever the app is
  not obvious from the page.
- **In documentation, issues and status reports** use the app's name too, not a nickname or
  an earlier name.
- **Renaming an app** is the project owner's decision and is done in one go:
  - Change every place in the list above, the help centre and the legal pages (with a new "last
    updated" date), then search the repository for the old name.
  - Move the domain as described under Domains. The old domain redirects permanently to the new one
    and is kept, so links and bookmarks still work.
  - Rename the repository and the hosting project.
  - **Keep the names that hold data or identity:** the Postgres schema, storage buckets,
    `localStorage` keys, existing analytics and feedback slugs, and the manifest `id`. Changing them
    loses data or history, or makes installed apps count as a different app. The app's README says
    which old names remain and why.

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
  It behaves the same way in every app (reference implementation: Coop Chronicle,
  `src/routes/_authenticated/app.konto.tsx` and `src/lib/account.functions.ts`):
  - **Confirmation.** The button opens a dialog that says what is deleted, that it cannot be undone
    and that the person is signed out. The person types a word, `RADERA` in Swedish and `DELETE` in
    English, before the red delete button can be pressed. Closing the dialog clears the word.
  - **Warning for whoever pays.** A person with a paid subscription also sees, in the dialog and in
    the warning colour, that the subscription ends at once and that time already paid for is not
    refunded. Someone who wants to use the right of withdrawal does that first.
  - **Order.** The subscription ends first; if that fails, nothing is deleted. The rows are deleted
    in one database transaction. Files are deleted either before the rows, where a failure stops the
    deletion so that the person can try again, or after them, where the person is told to contact
    support if any file is left. A failure is never silent.
  - **What stays.** The shared Isaly login, feedback and usage statistics, and data that other
    members share with the person (for example a household). The app and the privacy policy say so.
  - **Afterwards** the person is signed out in this browser only, and a message confirms the deletion.
  - The help centre describes the same steps.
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
How much AI each plan gets, and what happens at the limit, is in the next section, AI limits.

- **One entry, checked on the server.** Every AI request goes through the app's shared AI gateway,
  which respects the app's global request budget and fails closed. Allowances are enforced on the
  server; the browser is never the only check.
- **AI runs in the app's own server code.** The gateway and every AI feature run in the app's
  server functions and API routes on the app's hosting (Vercel), deployed with the app and checked
  by its CI. Not in Supabase Edge Functions: those deploy separately, keep their own secrets and are
  not type-checked with the app, so the same gateway would be configured twice. The provider keys,
  model settings and Analytics Hub key are server-side environment variables of the app (never
  `VITE_`-prefixed). Work the database starts (for example a trigger after an insert) calls an app
  API route authenticated as in "Webhooks and cron".
- **Model choice in one place.** The gateway picks the model per feature from the environment (a
  feature's own setting, then the app's shared setting, then one default in code). A value that is
  not a model name or names a retired model is skipped and logged by setting name only
  (`isModelName`, `isRetiredModel` from `@isaly/app-foundation/ai`).
- **Resend only what the provider says to retry.** A provider answer that means "briefly
  unavailable" (HTTP 500, 502, 503, 504; Anthropic 529) may be sent once more within the feature's
  time limit, as the same call. Never resend a timeout, a 429, another 4xx or an unusable answer.
- **Record every call.** User, the unit the allowance belongs to (user, household or
  organisation), plan or tier, feature, the model that actually answered, input tokens, output
  tokens (and reasoning tokens where the provider reports them), total tokens, attempts, time,
  status and a categorical failure reason. Token counts come from the provider's response, never
  from estimates. Never store a prompt, an image, an answer or provider error text.
- **Privacy.** The usage records are server-only (no privileges for the API roles). A user sees
  their own usage, or the totals of the household or organisation the allowance belongs to, never
  another person's calls.
- **Usage view.** A signed-in page shows the plan; per feature or model the calls used of the
  limit with a progress bar and what is left (or "limit reached" / "not in your plan"); tokens in
  and out; tokens per model; the period's total tokens; the reset date; and a short explanation of
  the difference between calls and tokens. The help centre explains it too.
- **Operator insight.** Telemetry per call with feature, model, outcome, token counts and an
  estimated cost from a per-model price table whose prices are marked as confirmed or not (never
  user content). The price table is shared: `AI_MODEL_PRICES` and `estimateAiCostUsd` in
  `@isaly/app-foundation/ai`, never an app's own copy. An app that starts using a model adds its
  price there first. The event names are `ai_call` (one per call) and `ai_quota_denied` (one per
  call refused before it was sent), so Analytics Hub shows every app the same way. Where an app has no admin tooling to change limits per plan or to see cost and
  usage per model and per user, the owner gets a proposal for it.
- **Tests.** At least: a full allowance, one nearly used up, one used up, the switch to another
  model (if the app has one), every model used up, a provider failure, concurrent requests against
  a real database, a new month, a plan change and token counts that differ between models.

## AI limits

Applies to every app with AI features, together with "AI usage and quotas" above. Each app sets its
own numbers; how the limits work is the same everywhere.

- **Two limits, and a request must pass both.**
  - The **allowance**: successful calls per feature and calendar month, for the one who has the plan
    (the user, or the person who pays for the household or organisation). Everyone who uses AI
    under that plan shares it, and a second household under the same payer adds nothing to it.
  - The **app-wide budget**: a ceiling for all users together that protects against runaway cost.
    It has a safe default in code and can be changed with a server environment variable.
- **One definition.** The allowances are one table in code, plan level by feature, in a file without
  server or browser dependencies. The server check, the usage view, the pricing page, the help
  centre and emails all read it; no number is typed a second time. 0 means "not in the plan".
  Nothing is unlimited, on any plan.
- **Plan levels.** At least Free, trial and each paid plan. The level comes from the app's one plan
  function, read on the server for every call, so a plan change applies from the next request. Only
  a plan that is being paid for (also one cancelled but not yet ended) gets the paid allowance.
  Pro without payment (a trial or a free period) gets its own allowance, higher than Free and lower
  than paid Pro, and the usage view says so.
- **Calls and tokens are two measures.** Allowances count calls. Tokens are shown and recorded for
  insight and cost, and stop nothing. Token-based limits are introduced only after a written
  proposal of their consequences has been approved.
- **More than one model.** Where a feature can run on more than one model, each model has its own
  allowance per plan: the app checks the model it intends to use, may switch only to a model the
  plan includes that is not more expensive, and records the model that answered.
- **The order of a call:**
  1. Do everything that needs no AI first: sign-in, role, consent, input checks, and a saved
     result that still applies. None of it takes a place in the allowance.
  2. Read the plan level and its limit. 0 stops here as "not in the plan".
  3. Reserve a place in one atomic step (a database function under a lock, or an equivalent
     conditional write). Calls in progress hold a place, so concurrent requests can never take more
     places than the allowance has. The app-wide budget is reserved in the same atomic way.
  4. Send the request through the gateway.
  5. Close the reservation as succeeded or failed, also when the code throws. One that is never
     closed expires after 5 minutes and stops counting.
- **Fail closed.** If the plan, the usage or the budget cannot be read, nothing is sent.
- **Only successful calls count, and never twice.** A refusal, a provider error, a timeout, a stop by
  the app-wide budget or an answer the feature cannot use costs the user nothing. Each call has one
  id, and a gateway resend belongs to the same call.
- **Reset.** Allowances start again at 00:00 UTC on the 1st of each month. The app shows the date.
  Unused calls are not carried over.
- **Messages where the action is.** Next to the AI action, in every UI language, without blocking the
  normal flow. Plan limits and technical problems are never the same message:

  | State           | When                                       | What the user is told                            |
  | --------------- | ------------------------------------------ | ------------------------------------------------ |
  | Plenty left     | –                                          | Nothing                                          |
  | Few left        | The last part of the allowance             | How many are left, with a link to the usage view |
  | Limit reached   | The allowance is used up                   | That it is used up, and the date it starts again |
  | Not in the plan | The limit is 0                             | That the feature is not in the plan              |
  | AI unavailable  | App-wide budget used up, or a check failed | To try again later, and that nothing was counted |
  | AI failed       | Provider error, timeout or unusable answer | To try again later, and that nothing was counted |

  If the app switched to another model, it says which one.

- **The app works without AI.** At the limit only the AI action stops. Where a result can be made
  without AI (for example a rule-based summary), the app shows that instead of an error.
- **Setting and changing the numbers.** Isaly decides them per app. They start from the measured cost
  per call and the plan's price, and are checked against real use per plan and feature (average,
  highest, cost) after launch. A change is made in the one table, and the texts follow.
- **Up to each app:** the numbers, the period and size of the app-wide budget, when "few left"
  starts, and the HTTP status codes.
- **Reference implementations:** Coop Chronicle (allowance per payer, shared by households):
  `src/lib/plan.ts` (table and levels), `src/lib/ai-quota.ts` (reserve and close),
  `src/lib/ai-gateway.server.ts` (app-wide budget), `src/lib/ai-usage.ts`,
  `src/components/ai-quota-notice.tsx` and `docs/ai-gateway.md`. Bodythread (allowance per user):
  `src/lib/ai-plan.ts` (table and levels), `src/server/ai/shared/ai-quota.ts`,
  `src/server/ai/shared/ai-gateway.ts`, `src/lib/ai-usage.ts`, `src/lib/ai-quota-messages.ts` and
  `docs/ai-cost-check.sql` (use and cost per plan).

## Plans, subscriptions and payments

Applies to every app that sells a paid plan. Which plans exist, what each includes, the prices and
the trial length are Isaly's product decisions and live in the app; these are the rules for how
selling them is built.

- **One unit, one source of truth.** A plan belongs to one unit: a user, a household or an
  organisation. It is stored in the app's own schema. The payment provider (Stripe) is the source
  of truth for money; the app's database holds the entitlement derived from it. Only the server
  (the webhook and server functions using the service role) writes plan and billing columns. The
  API roles have no privilege to change them, and a test or drift check proves it.
- **One function decides the plan.** A pure function turns the stored row into the effective plan
  and its status (free, trial, paid, paused, cancelling, ended) with the date that status ends.
  Every gate (features, history window, AI allowance) asks that function; there is no second path.
- **Billing data is server-only.** Provider ids (customer, subscription, price), the provider's
  status, the period end and payment failures live in a separate table with RLS on, no policies and
  no privileges for the API roles. The browser gets only what the UI needs (plan, status, dates,
  interval), never a provider id.
- **Pay through the provider's hosted pages.** Payment happens only in the provider's hosted
  Checkout; card changes, invoices and receipts in its customer portal. Sessions are created on the
  server, only for the person who pays for the unit (the payer on record). A unit that already pays
  is sent to the portal, never into a second subscription.
- **Webhook.** One POST-only route whose signature is checked on the raw body before anything else
  (see Webhooks and cron). Processing is idempotent: event ids are stored once the write has
  succeeded. Handlers fetch the current subscription and write absolute state, so replayed and
  out-of-order events end in the same result. A failure answers 5xx so the provider retries;
  missing configuration answers "not configured" and writes nothing.
- **Prices.** Consumer prices are shown including VAT, from one constant shared by the pricing
  page, the help centre and the legal pages. The provider's prices are created tax-inclusive with
  exactly those amounts. A price is shown only once Isaly has decided it (see Public pages and
  discoverability). Test and live mode have separate prices; a customer id from the other mode is
  ignored, never reused.
- **How the buyer pays.** The same in every app, unless Isaly decides otherwise for one of them:
  - Pro is paid in advance, per month or per year, and renews automatically until it is cancelled.
    The buyer gets a receipt by email and finds invoices and card changes in the customer portal.
  - Before paying, the buyer ticks a required box in Checkout: they accept the terms, ask for the
    plan to start at once, and understand that they pay for the time used if they withdraw. The
    provider records the acceptance. Without that request the law does not allow a charge for the
    time used. The text next to the pay button says that the plan renews and how to withdraw.
  - With free days left, nothing is taken until they run out.
  - Cancelling refunds no unused time, except where the law requires it or under the right of
    withdrawal.
- **Trials and unpaid access.** A trial (or a beta period) may give the paid plan's features, but
  not its AI allowance: unpaid use has its own, smaller allowance (see AI limits).
  Starting to pay during a trial keeps the free days that are left where the provider allows it.
  Someone who deletes their app data and comes back gets a new trial: nothing is kept after the
  deletion to prevent it.
- **Lifecycle.** Cancelling takes effect at the end of the paid period. After a failed payment the
  plan stays on for a documented grace period, the payer is told how to fix it, and the unit then
  moves to Free by itself. Pausing, where offered, has a maximum length and ends by itself. Users
  are reminded before a free period ends: in the app, and by push or email only if they allow it.
  The exception is a one-time service email to the plan's owner, which needs no setting (see Email).
- **Nothing is deleted when a plan lapses.** A lower plan only gates: it hides or limits, it never
  removes the user's data.
- **Account deletion and payer changes.** "Radera mina uppgifter" first ends any subscription the
  person pays for, and fails closed: if the provider cannot be reached, nothing is deleted and the
  person can try again. Paid time that is left is not refunded, except under the right of withdrawal,
  and the app says so before the deletion. Nobody is charged for a unit they no longer run, and
  nobody sees or inherits another person's payment method.
- **Right of withdrawal.** The app implements the right of withdrawal exactly as the terms state it
  (the period, and what is refunded once a payment has been taken), and confirms it by email. The
  terms text is Isaly's (see Legal). The shared rules:
  - **Period:** 14 days from the purchase, the day of purchase not counted, in Swedish time. Free days
    do not move the last day. A last day on a Saturday, Sunday or Swedish public holiday (Midsummer
    Eve, Christmas Eve and New Year's Eve included) moves to the next working day. The terms, the
    Checkout text and the code follow the same rule, and the account shows the last day as a date.
  - **What the buyer pays:** nothing if no payment has been taken. After a payment, the days used in
    proportion to the full price, the day of the payment included; the rest is refunded to the same
    payment method. Example: 49 kr for 28 days, withdrawn on day 4: 7 kr is kept, 42 kr refunded.
  - **The function** (distansavtalslagen 2005:59, 2 kap. 10 a §): a clearly labelled button in the
    account ("Ångra köpet här"), visible through the whole period, also while new sales are closed.
    The buyer states or confirms their name, the purchase and the email address for the receipt,
    sees the refund, and confirms.
  - **Order:** refund first, then end the subscription at once, then send the receipt. What is
    already refunded is read from the provider and subtracted, so a retry never refunds twice. If a
    step fails the buyer is told what happened and how to reach support, and the time of the attempt
    is logged.
  - **The receipt** is transactional email, sent without delay, with the buyer's name, the purchase,
    the refund and the date and time the withdrawal was received. If it cannot be sent, the app
    shows the same facts and says so.
- **Messages.** Plan limits and payment problems are shown where the user is, in every UI language,
  never as raw provider text. In a shared unit, members who do not pay see that there is a payment
  problem and who can fix it.
- **Analytics.** The browser sends the payment funnel events `checkout_started`,
  `checkout_completed`, `checkout_cancelled`, `billing_portal_opened`, `withdrawal_started` and
  `withdrawal_completed` with categorical properties only: no amounts, dates or anything that
  identifies the payer. Whether a payment went through is known only to the webhook.
- **Legal pages.** Once payments are live, the privacy page lists the payment provider as a
  subprocessor and the terms state the price, renewal, cancellation and withdrawal.
- **Tests.** At least: the plan function for every status and its boundaries, the mapping from the
  provider's subscription to the entitlement, a webhook with a bad signature, a replayed and an
  out-of-order event, the grace period, the withdrawal's last day and refund, a repeated withdrawal
  after a half-finished one, the API roles' missing privileges on plan and billing columns, and a
  plan change reaching the AI allowance on the next request.
- **Reference implementation:** Coop Chronicle: `src/lib/plan.ts` (plan function and allowances),
  `src/lib/pricing.ts`, `src/lib/stripe-billing.ts` (provider-to-entitlement mapping),
  `src/lib/billing.functions.ts` (Checkout and portal), `src/lib/stripe-webhook.functions.ts` with
  the route `src/routes/api/public/hooks/stripe.ts`, `src/lib/billing-lifecycle.ts`,
  `src/lib/withdrawal.ts`, `src/components/subscription-card.tsx` and `docs/stripe-billing-plan.md`.
  For the withdrawal function and its receipt: Bodythread, `src/lib/withdrawal.ts`,
  `src/lib/withdrawal.functions.ts`, `src/lib/withdrawal-email.ts` and
  `src/components/WithdrawalSection.tsx`.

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
- The wording shared by every app is in [`LEGAL-TEXTS.md`](LEGAL-TEXTS.md): the terms and the privacy
  policy, with the texts for paid plans and the points that are still open. Start from it, and keep
  only what is true for the app. To change a shared text, change it there first.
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

- Every email that can be unsubscribed from (that is, not an authentication or
  service email) has a per-address unsubscribe token, a link to the public `/unsubscribe` page, and
  the headers `List-Unsubscribe` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC
  8058).
- Suppressed addresses are never emailed.
- Each app sends with its own API key, limited to sending from Isaly's verified sending domain, and
  keeps it only as a server-side secret in its environment (`RESEND_API_KEY`). Click tracking is off
  on that domain, so links in the emails are not rewritten. The privacy page lists the email
  provider once the app sends email.
- Transactional mail the user needs to receive (for example invoices) is not marketing; keep the
  distinction explicit in the app.
- A one-time service email without prices or offers may be sent to the plan's owner without a
  separate setting or an unsubscribe link, for example that a free period is about to end. It says
  only what changes and when, and may link to the account page. The code states that it is
  transactional, and a test checks that it contains no prices or sales text. An email that also
  sells the paid plan is marketing and follows the unsubscribe rule above.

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
  pages and discoverability, AI, including AI usage and quotas, plans and payments) and deployment
  notes. Copy it
  unchanged to a new app and fill in the checklist in each PR.
- The public pages item reads: "Public pages follow 'Public pages and discoverability' (only real
  facts; new public URLs in the sitemap; signed-in, `/auth`, invite/token and API routes
  `noindex`; title, description, canonical and OG tags per public page) — or N/A: no public page
  or route change". It sits under **User-facing**, before the language line.
- The plans item reads: "Plans and payments follow 'Plans, subscriptions and payments' (plan and
  billing columns written by the server only; one plan function; webhook signed and idempotent;
  prices from the shared constant; nothing deleted when a plan lapses) — or N/A: no plan, price or
  payment change". It sits in its own **Plans and payments** section, after **AI**.
- Every PR runs, and must pass, formatting (`prettier --check`), lint (`eslint --max-warnings 0`),
  tests, typecheck and build. All steps are blocking. New code must not add lint errors or
  warnings.
- Migrations that touch the shared database are applied by hand and each has a rollback and a
  read-only drift check; never use `supabase db push` against the shared project.
