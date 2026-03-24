# Phase 6: Deployment - Research

**Researched:** 2026-03-24
**Domain:** Vercel deployment, Next.js 16 production builds, environment variable management
**Confidence:** HIGH

## Summary

Phase 6 deploys a fully-built Next.js 16.1.7 App Router application to Vercel. The production build already passes cleanly with zero errors (`next build` compiles in ~1 second, generates 1 static page and 1 dynamic API route). The only external dependency is the `ANTHROPIC_API_KEY` environment variable consumed server-side by the `/api/generate` route.

The primary risk is the Vercel Hobby tier's 10-second default function timeout. The Claude API call (structured output with retry/fallback logic) can exceed 10 seconds on first attempt. This MUST be addressed with `export const maxDuration = 60` in the route file, which Vercel Hobby supports (Fluid Compute is enabled by default on new projects since April 2025, extending Hobby max to 300s).

**Primary recommendation:** Use the Vercel CLI (`npx vercel`) for deployment since there is no git remote configured. Add `maxDuration` to the API route, set `ANTHROPIC_API_KEY` as an environment variable in Vercel, and verify the live URL manually.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DEP-01 | App is deployed to Vercel and accessible online | Vercel CLI deployment flow documented below; build passes cleanly; env var configuration researched; function timeout mitigation identified |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Vercel CLI | 50.35.0 (latest) | Deploy from local machine | No git remote exists; CLI is the direct path |
| Next.js | 16.1.7 | Framework (already installed) | Native Vercel integration, zero-config |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| npx | (bundled with npm 11) | Run Vercel CLI without global install | Use `npx vercel` to avoid global install requirement |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Vercel CLI | GitHub integration | Requires pushing to GitHub first; CLI is faster for initial deploy |
| Vercel CLI | `npx vercel --prebuilt` | Pre-built deploys skip Vercel's build step; unnecessary complexity for this project |

**Installation:**
```bash
# No global install needed - npx handles it
npx vercel
```

## Architecture Patterns

### Current Project Structure (deployment-relevant)
```
dank_moods/
├── src/
│   ├── app/
│   │   ├── api/generate/route.ts   # Dynamic — needs Node.js runtime + ANTHROPIC_API_KEY
│   │   ├── layout.tsx              # Server Component — FOUC prevention script
│   │   ├── page.tsx                # Static — prerendered
│   │   └── globals.css
│   ├── components/                 # Client + Server components
│   ├── lib/                        # Token schema, themes, injector, store
│   └── types/culori.d.ts           # Ambient type declaration
├── next.config.ts                  # Empty config (no customization needed)
├── tsconfig.json                   # Strict mode, skipLibCheck: true
├── package.json                    # type: "module", ESM
├── .env.local                      # ANTHROPIC_API_KEY (local only, gitignored)
└── .gitignore                      # Includes .env, .env.local, .next/
```

### Pattern 1: Vercel CLI First Deploy
**What:** Use `npx vercel` interactively to link a new Vercel project, set framework to Next.js, and deploy
**When to use:** No git remote, first deployment, personal project
**Flow:**
```
npx vercel                    # Interactive setup: link project, set framework
npx vercel env add            # Add ANTHROPIC_API_KEY for production
npx vercel --prod             # Deploy to production URL
```

### Pattern 2: maxDuration for LLM Route
**What:** Export `maxDuration` route segment config to extend function timeout beyond default 10s
**When to use:** Any API route that calls an external LLM API
**Example:**
```typescript
// src/app/api/generate/route.ts
// Add at top level of the file (route segment config)
export const maxDuration = 60; // seconds — Hobby tier supports up to 60s (300s with Fluid Compute)
```

### Pattern 3: Environment Variable Configuration
**What:** Set server-side env vars in Vercel dashboard or CLI without NEXT_PUBLIC_ prefix
**When to use:** API keys that must never reach the client
**Key point:** `ANTHROPIC_API_KEY` is read by the API route server-side only. It MUST NOT have the NEXT_PUBLIC_ prefix.

### Anti-Patterns to Avoid
- **Committing .env.local to git:** The .gitignore already blocks this; env vars must be set in Vercel separately
- **Using NEXT_PUBLIC_ for API keys:** Exposes the key to the browser; the current code correctly reads it server-side only
- **Skipping maxDuration:** Default 10s timeout will cause Claude API calls to fail intermittently on Hobby tier
- **Creating a vercel.json for framework detection:** Vercel auto-detects Next.js; no config file needed

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CI/CD pipeline | Custom deploy scripts | `npx vercel --prod` | Single command, handles build + deploy + CDN |
| SSL/HTTPS | Certificate management | Vercel auto-SSL | Free, automatic, zero config |
| Environment secrets | Custom secret management | Vercel Environment Variables | Encrypted at rest, scoped per environment |
| Build optimization | Custom webpack config | Vercel + Turbopack defaults | Next.js 16 uses Turbopack by default, already optimized |

## Common Pitfalls

### Pitfall 1: Function Timeout on LLM Calls
**What goes wrong:** The `/api/generate` route times out at 10 seconds (Hobby default), returning a 504 to the user
**Why it happens:** Claude structured output calls typically take 5-15 seconds; with retry logic, total can reach 30+ seconds
**How to avoid:** Add `export const maxDuration = 60;` to `src/app/api/generate/route.ts`
**Warning signs:** Intermittent 504 errors on theme generation in production while working fine locally

### Pitfall 2: Missing ANTHROPIC_API_KEY in Production
**What goes wrong:** API route returns 500 because `process.env.ANTHROPIC_API_KEY` is undefined
**Why it happens:** .env.local is gitignored and not uploaded to Vercel; env var must be set separately
**How to avoid:** Set it via `npx vercel env add ANTHROPIC_API_KEY` or Vercel dashboard before production deploy
**Warning signs:** Generation fails in production but works locally; error logs show "check your connection or API key"

### Pitfall 3: Directory Name with Capital Letter
**What goes wrong:** Build fails or deploy fails because the project path contains "Plans" (capital P)
**Why it happens:** npm/node can be sensitive to directory names in some contexts
**How to avoid:** Vercel CLI builds remotely by default — this should not be an issue. If using `--prebuilt`, build locally first and verify. The local `next build` already succeeds, confirming no issue.
**Warning signs:** Build errors mentioning package name validation

### Pitfall 4: Forgetting to Set Environment for Production
**What goes wrong:** Env var is set for Preview but not Production (or vice versa)
**Why it happens:** Vercel env vars are scoped to environments (Production, Preview, Development)
**How to avoid:** When adding ANTHROPIC_API_KEY, select all environments or at minimum Production
**Warning signs:** Works in preview deployments but not on the production URL

### Pitfall 5: ESM Module Type Compatibility
**What goes wrong:** Build fails due to `"type": "module"` in package.json conflicting with some tooling
**Why it happens:** The project uses ESM (`"type": "module"`) which was set in Phase 1 for vitest
**How to avoid:** Already verified — `next build` passes cleanly with current config. No action needed.
**Warning signs:** N/A — already confirmed working

## Code Examples

### Adding maxDuration to the API Route
```typescript
// src/app/api/generate/route.ts — add this export at the top level
export const maxDuration = 60;
```

### Vercel CLI Deployment Flow
```bash
# Step 1: Deploy (interactive first time — links project)
npx vercel

# Step 2: Add environment variable
npx vercel env add ANTHROPIC_API_KEY production
# (paste API key when prompted)

# Step 3: Production deploy
npx vercel --prod

# Step 4: Verify
# Open the URL printed by the CLI
```

### Vercel CLI Non-Interactive (if project already linked)
```bash
npx vercel --prod --yes
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| vercel.json for config | Zero-config auto-detection | Next.js 13+ | No vercel.json needed for standard Next.js |
| Serverless Functions (10s limit) | Fluid Compute (300s limit on Hobby) | April 2025 | LLM API routes work on Hobby tier |
| `next.config.js` (CJS) | `next.config.ts` (TS) | Next.js 15+ | Already using TS config |
| Webpack | Turbopack (default) | Next.js 15+ | Faster builds, already active |

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Runtime | Yes | v25.8.1 | -- |
| npm | Package management | Yes | 11.11.0 | -- |
| Vercel CLI | Deployment | No (not global) | -- | `npx vercel` (downloads on demand) |
| gh (GitHub CLI) | GitHub integration (optional) | Yes | 2.87.3 | Not needed — using CLI deploy |
| Git remote | GitHub-based deploy | No | -- | Use Vercel CLI direct deploy |
| ANTHROPIC_API_KEY | LLM generation | Yes (local .env.local) | -- | Must be added to Vercel env vars |

**Missing dependencies with no fallback:**
- None. All deployment can proceed with `npx vercel`.

**Missing dependencies with fallback:**
- Git remote not configured -- using Vercel CLI instead of GitHub integration (simpler for this use case)

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.0 |
| Config file | vitest.config.ts |
| Quick run command | `npm test` |
| Full suite command | `npm test` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DEP-01 | App loads at public URL, generation works, persistence works | manual/smoke | Manual verification via browser | N/A |

### Sampling Rate
- **Per task commit:** `npm run build` (ensures no build regressions)
- **Per wave merge:** N/A (single deployment phase)
- **Phase gate:** Manual smoke test of live URL (load page, generate theme, save/reload)

### Wave 0 Gaps
None -- deployment verification is inherently manual (checking a live URL). The build step (`next build`) serves as the automated gate. No new test files needed.

## Open Questions

1. **Vercel Account Authentication**
   - What we know: User needs a Vercel account; `npx vercel` will prompt for login
   - What's unclear: Whether user already has a Vercel account or prefers a specific team/org
   - Recommendation: Plan should include the login step as an interactive human step

2. **Custom Domain**
   - What we know: DEP-01 only requires "accessible online" -- a Vercel auto-generated URL suffices
   - What's unclear: Whether user wants a custom domain
   - Recommendation: Out of scope for DEP-01; can be added later via Vercel dashboard

3. **Vercel Plan Tier**
   - What we know: Hobby tier is free, supports 60s function timeout (300s with Fluid Compute), 100GB bandwidth
   - What's unclear: Whether user is on Hobby or Pro
   - Recommendation: Plan for Hobby tier constraints (maxDuration = 60); works on Pro too

## Sources

### Primary (HIGH confidence)
- Local project analysis: package.json, next.config.ts, tsconfig.json, route.ts, layout.tsx, .gitignore
- Local build verification: `npm run build` passes cleanly (Next.js 16.1.7, Turbopack)
- [Vercel CLI docs](https://vercel.com/docs/cli/deploy) - deployment commands
- [Vercel Environment Variables](https://vercel.com/docs/environment-variables) - env var configuration
- [Vercel Function Duration](https://vercel.com/docs/functions/configuring-functions/duration) - maxDuration config
- [Next.js Route Segment Config](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config) - maxDuration export

### Secondary (MEDIUM confidence)
- [Vercel Limits](https://vercel.com/docs/limits) - Hobby tier: 10s default, 60s max for standard functions, 300s with Fluid Compute
- [Vercel Fluid Compute](https://vercel.com/docs/fluid-compute) - enabled by default since April 2025

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Vercel + Next.js is the canonical deployment path; verified build passes locally
- Architecture: HIGH - zero-config deployment, only maxDuration and env var needed
- Pitfalls: HIGH - timeout and env var issues are well-documented; verified against current project code

**Research date:** 2026-03-24
**Valid until:** 2026-04-24 (stable domain, Vercel CLI updates are backward compatible)
