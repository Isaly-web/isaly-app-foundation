# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

`@isaly/app-foundation`: code shared by every Isaly app (Auto Job Radar, Isaly Books, Snap & Savor
and the others in the `Isaly-web` organization). See `README.md` for the contents, how apps install
it and how a release is made.

The Isaly App Foundation rules themselves are in `FOUNDATION.md`: the single source for every app.
Change a rule there, not in an app's own `CLAUDE.md`.

## Commands

```bash
bun install        # bun.lock is the only lockfile; bunfig.toml has a 24h supply-chain guard
bun run test       # vitest run
bun run typecheck  # tsc --noEmit
bun run build:dist # rewrites dist/ (committed)
bun run format     # prettier --write .
```

CI (`.github/workflows/ci.yml`, on pull requests): prettier, typecheck, tests, build, and a check
that the committed `dist/` equals the build output. All blocking.

## Rules

- `FOUNDATION.md` is public like the rest of the repository: no secrets, keys, project identifiers or
  internal hostnames. App-specific values stay in the app's repository.
- Only code that at least two apps use in the same way belongs here. App-specific product logic
  stays in the app.
- **This repository is public.** Never commit secrets, keys, tokens, passwords, internal
  hostnames, personal data or environment-specific values, not even in a commit that a later one
  removes: the history is public too. Code that needs a secret reads it from the app's environment.
- Keep modules pure and isomorphic unless the file name ends in `.server.ts`.
- No runtime dependencies without the project owner's approval; the package must stay cheap to
  install in every app.
- Relative imports end in `.js` (NodeNext). Every public symbol is exported from an entry file
  listed under `exports` in `package.json`.
- User-facing texts exist in Swedish and English and never contain a raw provider message.
- `PASSWORD_MIN_LENGTH` mirrors a setting in Supabase Auth for the shared project. Do not change it
  unless the project owner has changed that setting.
- Apps install this package from git (`github:Isaly-web/isaly-app-foundation#v<version>`), and
  npm then runs `npm install` inside it before use when `package.json` has a script named `build`,
  `prepare`, `prepack`, `preinstall`, `install` or `postinstall`. That fails, so none of those
  script names may exist (`package.test.ts` checks it); the build script is `build:dist` and `dist/`
  is committed instead.
- A change in behaviour needs a test, a rebuilt `dist/` and a new version; apps pick it up only
  when they move to the new tag.
