# AXL Forge – Agent Handbook

This file is the ground truth for anyone (human or agent) touching the codebase. Follow it verbatim before introducing new conventions.

## 1. Quick Facts
- Next.js 16 App Router with React Server Components by default; React Compiler is enabled in `next.config.ts`.
- Runtime: Node 20 LTS+ with `pnpm` (lockfile checked in). Use `corepack enable pnpm` if needed.
- Styling stack: Tailwind CSS 4 + shadcn/ui + custom oklch tokens defined in `src/app/globals.css`.
- Auth: Clerk (server-side `auth()` + client packages) with RBAC gating via `src/proxy.ts` and webhook sync at `/api/webhooks/clerk`.
- ORM: Prisma targeting Neon PostgreSQL, client emitted to `src/generated/prisma` and wrapped in `src/lib/prisma.ts` using the Neon adapter.

## 2. Environment & Setup
- Copy `.env` to `.env.local` and fill **without** committing secrets. Required keys: `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, Clerk redirect URLs.
- Install deps with `pnpm install`. No other package manager is supported in CI.
- Generate Prisma client after schema edits: `pnpm prisma generate` (output path is customized, so never import from `.prisma/client`).
- Seed data with `pnpm tsx src/prisma/seed.ts` (requires env vars + Neon access).

## 3. Core Commands (run with pnpm)
- `pnpm dev` – Next.js dev server with RSC + Clerk hot reload.
- `pnpm build` – production bundle (runs Next lint/type checks implicitly); use before opening PRs.
- `pnpm start` – serve `.next` output; what deployment uses.
- `pnpm lint` – Biome lint + ruleset defined in `biome.json` (2-space indent, `noUnknownAtRules` disabled for Tailwind 4).
- `pnpm format` – Biome formatter write mode. Run after large edits.
- `pnpm tsc --noEmit` – manual typecheck if needed (Next build already typechecks, but this is faster for local loops).

## 4. Testing Status & Expectations
- There is no automated test suite yet; do not assume `pnpm test` exists.
- When adding unit tests prefer Vitest; run a single spec via `pnpm exec vitest run src/.../file.test.ts`.
- For browser flows favor Playwright; once tests live under `tests/`, run one spec with `pnpm exec playwright test tests/example.spec.ts`.
- Until tests exist, validate features via Storybook-style pages under `src/app/test` or relevant routes and document manual steps in PRs.

## 5. Database & Prisma Workflow
- Schemas live in `src/prisma/schema.prisma`; migrations live under `src/prisma/migrations/`.
- Use `pnpm prisma migrate dev --name <message>` while pointing to your Neon branch or local DB.
- `PrismaNeon` adapter is mandatory; never instantiate a raw `PrismaClient` without it.
- Repositories must import from `@/lib/prisma`, not directly from the generated client, to reuse the singleton and adapter.
- Seed script wipes dependent tables in FK order—confirm before running in shared environments.

## 6. Source Layout (Clean Architecture)
- `/app` – Route segments `(auth)`, `(store)`, `(dashboard)`, plus standalone routes like `/products`, `/profile`, `/test`, and API routes under `/app/api`.
- `/actions` – Server Actions with the `"use server"` directive; keep them skinny, focused on auth, validation, calling services, and `revalidatePath`.
- `/services` – Business logic orchestration, validation of permissions via repositories, throwing rich errors on forbidden states.
- `/repositories` – Prisma queries only. Keep data mapping centralized here for reuse.
- `/components` – Shared UI; `components/ui` mirrors shadcn primitives, `components/profile` holds feature composites, `components/icons` stores SVGs.
- `/lib` – Singletons/utilities such as `prisma`, `utils` (`cn` helper), theme helpers.
- `/types` – Project-level types built on top of Prisma payload helpers (see `ProductWithImages`).
- `/store` and `/features` directories exist for future Zustand/domain modules; keep naming consistent even if currently empty.

## 7. Data Flow Contract
- **Never** hit Prisma or external APIs directly from Components or Services that bypass the layered flow.
- Standard pipeline: UI (Server Component) → Server Action (auth + DTO) → Service (business rules) → Repository (DB) → Prisma.
- Client Components may call Server Actions via hooks or form submissions; keep their responsibilities limited to UI state.

## 8. AuthN & RBAC
- Use `auth()` from `@clerk/nextjs/server` within Server Components/Actions for the current user id.
- `src/proxy.ts` (wired as middleware) protects `/dashboard` routes and redirects non-admins to `/` or `/sign-in`; extend `isDashboardRoute` for new admin paths.
- Persisted user roles live in the `User` table (`Role` enum). Clerk webhook writes/updates via `userService.syncUser`; never bypass this path.
- Client-side components rely on `<SignedIn/>` / `<SignedOut/>` wrappers plus `<UserButton/>`. Keep RBAC logic server-side even if you hide UI controls on the client.

## 9. UI System & Styling
- Tailwind CSS 4 is imported in `globals.css` alongside `tw-animate-css` and `shadcn` tokens; only extend tokens via `@theme` blocks, not legacy config files.
- Custom gradients, oklch palettes, and `--principal` brand color drive the aesthetic; lean into them when crafting new sections (avoid generic purple/gray stacks).
- Global layout injects `Navbar`, `ThemeProvider`, and `Toaster`; server components should remain layout-only, while leaf nodes such as `Navbar` are client components.
- Fonts: Inter + JetBrains Mono defined via `next/font`. Reuse CSS variables for typography.
- Use the `cn` helper for conditional classes. Avoid string concatenation for classes.

## 10. Code Style & Formatting
- Run Biome before committing; it enforces 2-space indentation, double quotes in TS/TSX, trailing commas where valid, and disables auto import reordering (`assist.source.organizeImports = off`).
- Import order convention: Node builtins → third-party → `@/` absolute paths → relative (`./`). Separate groups with blank lines.
- Prefer type-only imports (`import type { Address } ...`) to keep bundles lean; rely on Prisma-generated types via `Prisma.xxxGetPayload` rather than manual interfaces.
- Files/folders stay kebab-case, React components PascalCase, server actions camelCase verbs (`updateUserProfile`), enums `PascalCase`. Keep Spanish UI copy consistent unless a feature requires localization.
- No default exports for utilities unless Next.js requires them (e.g., route handlers, page components). Use named exports for services/repositories.

## 11. Error Handling & Responses
- Services throw `Error` with translated messages for unexpected states (`User not found`, `Unauthorized`).
- Server Actions wrap service calls in `try/catch` and return `{ success, data?, error? }`. UI components surface these via `sonner` toasts (`toast.success` / `toast.error`).
- Webhook route verifies Svix headers; keep that verification block untouched and log with context: `console.error("Error verifying webhook", err)`.
- When redirecting unauthenticated users (`profile/page.tsx`), use `redirect("/sign-in")` from `next/navigation`.

## 12. Client Components, Forms, and Actions
- Add `"use client"` **only** when you need hooks/state (`Navbar`, `ProfileForm`, `AddressList`, `AddressDialog`, `ThemeProvider`).
- Forms rely on React Hook Form + Zod; define schemas near the component, pass `zodResolver`, and keep `defaultValues` in sync with server data.
- Mutating forms call server actions (`updateUserProfile`, address actions), await their promises, then toast and close dialogs. Always disable buttons via `isLoading` flags in-flight.
- Use shadcn form primitives (`Form`, `FormField`, `FormMessage`) for consistent spacing and validation states.

## 13. Data Fetching & Caching
- Server Components fetch through services (`categoryService.getCategories`, `productService.getProductsWithImages`).
- Use Next's caching controls when hitting external APIs: set `export const revalidate = ...` (see `app/test/page.tsx`) or `cache: "no-store"` when data must always be fresh.
- When using `fetch`, prefer typed results instead of `any`; create shared DTO types under `src/types/` as the feature matures.
- After writes, call `revalidatePath` for the route that consumes the stale data (`/profile` after address mutations).

## 14. Accessibility & UX Notes
- Navigation uses `SignedIn/SignedOut` wrappers; ensure focusable buttons have `aria-label`s (see `Navbar` cart button).
- Keep motion purposeful: grid hovers, gradient blobs, menu transitions already exist—match these durations (`duration-300`, `transition-colors`).
- Spanish copy is deliberate; keep tone consistent.

## 15. Images & Assets
- Next Image remote patterns allow `https://placehold.co`. Add more domains in `next.config.ts` before using them.
- Local decorative assets (e.g., `/assets/cpu.jpg`) live under `public/`; prefer optimized dimensions and alt text.
- Iconography uses `lucide-react`; avoid mixing icon packs unless justified.

## 16. Env & Secrets Handling
- Never commit `.env`. Document new keys in this file and add them to `.env.example` if created.
- Clerk webhook secret is required for `/api/webhooks/clerk`. Fail fast with descriptive errors if missing (current code already throws).
- When debugging locally, use Clerk development keys and isolate Neon databases per engineer.

## 17. Performance & Deployment
- `next.config.ts` enables the React Compiler; avoid unsupported patterns (mutating props, non-deterministic hooks) in Server Components.
- Keep client components minimal to reduce bundle size; e.g., `Products` is a server component rendering `ProductCard`s.
- Use `revalidate` or `cache` directives consciously to balance freshness and cost.
- Before deploying, run `pnpm lint && pnpm build` and ensure Prisma migrations have been applied to Neon.

## 18. Git & Collaboration
- Work on small, vertical slices respecting the architecture. Never mix unrelated refactors with feature work.
- Do not commit generated assets (`.next`, `dist`, Prisma client) or secret files. Add new ignores via `.gitignore` if required.
- Reference this handbook in PR descriptions when introducing new patterns; explain deviations explicitly.

## 19. Routing & Metadata
- App Router segments mirror user flows: `(auth)` for Clerk pages, `(store)` for public catalog, `(dashboard)` for admin-only routes.
- Keep layouts lightweight; compose heavy UI inside leaf pages/components.
- Use Next metadata exports for SEO/OG tags per route; keep defaults centralized in `app/layout.tsx`.
- For dynamic routes, colocate loading/error UI within the same segment to leverage React suspense boundaries.
- Redirect unauthenticated users at the server edge (`redirect()`), not inside client effects.

## 20. State & Data Modeling
- Favor server data + props; introduce client state only for UX (dialogs, optimistic UI, filters).
- Future Zustand stores belong in `src/store`; shape them as slices per domain with serializable state.
- Derived data should live in selectors/services rather than components to maximise reuse.
- Persist cart/order state in the database through server actions; client-only caches are for transient UI polish.
- Keep Prisma enums (`Role`, `OrderStatus`) as the single source of truth; mirror them in UI via helper maps when needed.

## 21. Observability & Logging
- Use `console.info` for lifecycle breadcrumbs (webhooks, seeds) and `console.error` with context objects on failures.
- Never log secrets (tokens, webhook signatures). Mask IDs if logs might leave the dev console.
- When catching errors inside services, rethrow after tagging with domain info so server actions can surface friendly copy.
- In actions, log message + `error` object before returning `{ success: false }` to aid debugging.
- Seed scripts already print checkpoints; extend them instead of adding ad-hoc `console.log` spam elsewhere.

## 22. Manual QA & Release Readiness
- Smoke test sign-in/out, profile updates, address CRUD, and admin dashboard redirects before shipping.
- Verify responsive breakpoints (mobile nav, filter sidebar) since Tailwind classes intentionally diverge per viewport.
- Run `pnpm lint && pnpm build` plus any targeted `pnpm exec playwright test <spec>` before tagging a release.
- Document manual steps (test pages visited, accounts used) inside PR descriptions until automated suites exist.
- Keep screenshots/gifs lightweight (<5 MB) and store them in PRs, not the repo.

## 23. Working With Agentic Contributors
- Tools like GitHub Copilot or Cursor have no extra repo-specific rules; this handbook is the contract.
- Capture assumptions in comments or PR notes rather than code if they are temporary.
- When uncertain, prefer conservative changes and add TODOs with owner + context.
- Annotate non-obvious code only when it shortens future investigations (e.g., auth edge cases, pricing math).
- Keep commit messages action-oriented (`feat: add profile address dialog`, `fix: sync clerk roles`).

_Last updated: March 5, 2026_
