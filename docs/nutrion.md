# AIVO Nutrition: Meal Plan & Meal Log

**Status:** Implementation specification — decisions settled via `/grill-me` (2026-12-30)
**Scope:** Mobile-first nutrition dashboard, user-state-driven AI meal plans, planned meals, confirmed food logs, and AI-assisted entry. Web must reuse the same API and business contracts.
**Source of truth:** Approved Stitch screen **AIVO — 04. Meal Plan: AI Nutrition Assistant** (`projects/15267765262943648802/screens/ece8ffb8baa2443a86da095256550881`, project `htdung-aivo`), fetched with `npx @google/stitch`. This document defines intended behavior beyond the mockup; it does not claim these features already exist.

## 1. Goals and boundaries

- Show daily calorie and protein/carbohydrate/fat targets versus **confirmed consumption**.
- Display planned meals and their independent logging status.
- Generate meal plans with Cloudflare Workers AI using the **current user health state** stored in D1; require user review before a suggested plan becomes active.
- Let users log meals through manual food search or AI photo analysis, including when they eat a **different dish than planned**.
- Require review before an AI estimate affects totals.
- Support editing, deleting, skipping, and restoring entries without double-counting.
- Share validated nutrition models, calculations, and API contracts across Expo mobile and React web.

**Release scope:** one cohesive feature covering manual logs, day summary, planned meal statuses, food search, AI photo analysis, and AI meal-plan generation. No phased deferral of these core capabilities.

**Explicitly excluded:** Voice logging, audio recording, speech-to-text and voice-analysis endpoints. _(The Stitch mockup shows a "Voice Log" FAB option; this is a visual artifact only and is intentionally not implemented.)_

**Not in initial scope:** autonomous dietary prescriptions applied without review, automatic logging without consent, grocery ordering, micronutrient completeness, barcode database guarantees, or clinical nutrition advice.

## 2. Approved Stitch UI mapping

Screen: `AIVO — 04. Meal Plan: AI Nutrition Assistant` (mobile, 780 × 2956 design canvas, dark theme). Reuse `AppHeader` and `AppBottomNav` from the common AIVO shell where possible; do not redesign the approved layout.

| Stitch element | Required behavior |
|---|---|
| Top bar (`AppHeader`) | Avatar with online dot, selected local date (`Wednesday, Oct 24` in mockup; default today, add date navigation/picker), title `Meal Plan`, Notifications icon with unread dot. |
| Calories Consumed card | `Calories Consumed` label, `1,450 / 2,100 kcal` display, `650 kcal left` chip; sum confirmed logged entries only, show signed remaining value (over-target separately). |
| Calorie progress bar | Fill `min(consumed / target, 1)` (69% in mockup); do not cap numeric remaining value. Handle zero/unset target. |
| Protein / Carbs / Fat cards | Three cards: `Protein 118/150g`, `Carbs 142/210g`, `Fat 48/65g`, with individual progress bars (78%, 68%, 74%). Use the same confirmed-entry filter. |
| AI Food Analysis card | Left accent border (`primary-container`), `smart_toy` icon, `Estimate • Needs Confirmation` chip, 80×80 food photo preview, title `Grilled Salmon & Quinoa`, `Est. Portion: 1 bowl (380g)`, `540 kcal • P: 42g • C: 38g • F: 24g`. Preview only; never auto-log. |
| `Confirm & Log` | Persist an idempotent confirmed log, refresh summary and meal list, then replace actions with `Logged to Today's Nutrition` feedback (as in the mockup). |
| `Adjust` | Open editable foods, quantities, units, meal type, time and nutrition values before confirmation. |
| `Today's Meal Plan` | Header with `4 Meals` count; render ordered cards with meal-type icon, scheduled time, status pill, title text and macro footer: Breakfast `08:00 AM` `Logged` — Greek Yogurt Parfait, Chia Seeds & Blueberries (420 kcal, P: 34g • C: 46g • F: 11g); Lunch `01:15 PM` `Logged` — Grilled Chicken Breast, Sweet Potato & Greens (610 kcal, P: 52g • C: 58g • F: 16g); Snacks `04:00 PM` `Skipped` — Almonds & Whey Protein Shake (280 kcal, P: 26g • C: 8g • F: 15g); Dinner `07:30 PM` `Planned` — Grass-Fed Steak, Asparagus & Wild Rice (650 kcal, P: 48g • C: 52g • F: 24g). Statuses: `Logged` (tertiary check chip), `Skipped` (muted card `opacity-80`), `Planned` (primary chip). |
| `+ Log Meal` FAB | Expandable menu with `Scan Food`, `Quick Search`, and manual-entry fallback. `Voice Log` is excluded from implementation. Position above bottom tabs (`bottom-24 right-4`). |
| Bottom navigation (`AppBottomNav`) | Reuse app shell: `Home`, `Daily Plan`, `AI Coach`, `Meal Plan` (active, filled `restaurant_menu` on `#ff6b00`), `Settings`. |
| Plan generation / review affordance | On-demand `Generate Plan` / `Regenerate` action near `Today's Meal Plan` (no redesign of the Stitch card layout); while a plan is `suggested`, show an `AI Suggestion • Review` chip and explicit `Confirm Plan` / `Edit` / `Regenerate` actions. |

### Design tokens (exact Stitch Tailwind config)

Colors: `background`/`surface`/`surface-dim` `#111317`, `surface-container-lowest` `#0c0e11`, `surface-container-low` `#1a1c1f`, `surface-container` `#1e2023`, `surface-container-high` `#282a2d`, `surface-container-highest`/`surface-variant` `#333538`, `on-surface`/`on-background` `#e2e2e6`, `on-surface-variant` `#e2bfb0`, `primary-container` `#ff6b00`, `on-primary-container` `#572000`, `primary`/`secondary-fixed-dim` `#ffb693`, `tertiary-container` `#059eff`, `tertiary` `#9ccaff`, `outline` `#a98a7d`, `outline-variant` `#5a4136`.

Typography: Manrope for display/headlines (`display-lg-mobile` 36/42, `headline-lg-mobile` 28/34, `headline-md` 28/36, `headline-sm` 20/28); Inter for body/labels (`label-sm` 12/16 uppercase tracking 0.05em, `label-lg` 14/20, `body-sm` 14/20, `body-md` 16/24, `body-lg` 18/28). Icons: Material Symbols Outlined. Radii: `lg` 0.5rem, `xl` 0.75rem, `full` 9999px. Spacing: `xs` 0.25rem, `sm` 0.5rem, `md` 1rem, `lg`/`gutter` 1.5rem, `xl` 2.5rem. Keep safe-area padding and FAB above bottom tabs; preserve labels and accessible touch targets (at least 44×44 logical px).

### Required screens / sheets

1. **NutritionHome:** daily summary, AI draft if present, meal cards, FAB.
2. **MealDetail:** planned foods, portions, macros; log, skip, unskip, edit or view associated confirmed logs.
3. **FoodSearch:** debounced query, food results with serving size and source; quantity editor; custom food/manual macros fallback.
4. **FoodEditor:** food items, grams/servings, meal category, occurred-at time, computed totals, validation.
5. **PhotoCapture / AIReview:** camera/gallery permission, upload, progress, analysis, editable results, confirm/discard.
6. **LogHistory:** selected-date entries, edit and delete with confirmation.
7. **HealthStateSetup / UserStateEditor:** edit current user state (age, sex, height, weight, activity level, goal, preferences, allergies, excluded foods, medical conditions, current energy level); displays target sync result or setup prompt.

Every screen needs loading, empty, offline, permission-denied, retryable-error and success states. AI analysis failure must not block manual logging.

## 3. Data semantics

**Plan is not consumption.** A planned meal describes intent; a confirmed log records intake. Skipped meals contribute zero. Multiple logs can attach to one planned slot, and an unplanned log can exist independently. A meal card is `logged` when at least one active confirmed log is linked; otherwise `skipped` when explicitly skipped; otherwise `planned`. If users log after skipping, clear skipped state on successful confirmation.

**Substitution is normal.** A user may eat a different dish than the planned one and still take a photo. AI photo analysis computes that actual dish's foods, portion and macros normally (never forces a match to the planned items). The resulting confirmed log can link to the planned slot via `plannedMealId` with `substituted: true`, or be logged as an independent unplanned log; in either case totals derive only from the confirmed log, and skipping is cleared transactionally. Do not display warning/judgmental wording for substitutions.

**User state drives plan context.** `user_health_state` holds the current user's situation in D1 (1 row per user). AI meal-plan generation reads only `user_health_state` (including `currentIntake*` and `lastMealOccurredAt`) and `nutrition_targets` for the authenticated `userId`. Missing fields must produce a setup prompt or an explicit "information missing" note in the prompt, never fabricated measurements.

**User state updates on every confirmed intake.** On `POST /logs`, `PATCH /logs/:id`, or `DELETE /logs/:id` success, in the same transaction: append a `UserIntakeEvent` with the delta and update `user_health_state.currentIntake*` and `lastMealOccurredAt` so subsequent-day AI plan generation sees what the user has actually consumed. Never infer weight change from calories; `weightKg` changes only when the user enters a new measurement. `meal_logs` remains the authoritative source for daily summary.

- `UserHealthState`: `userId`, `age`, `sex`, `heightCm`, `weightKg`, `activityLevel` (`sedentary|light|moderate|active|very_active`), `goal` (`fat_loss|maintenance|muscle_gain`), `dietaryPreferences[]`, `allergies[]`, `excludedFoods[]`, `medicalConditions?`, `currentEnergyLevel?`, `currentIntakeKcal?`, `currentIntakeProteinG?`, `currentIntakeCarbsG?`, `currentIntakeFatG?`, `lastMealOccurredAt?`, `locale` (`vi|en`), `region` (default `VN`), `updatedAt`.
- `NutritionTarget`: `userId`, `effectiveFromDate`, `caloriesKcal`, `proteinG`, `carbsG`, `fatG`, `source` (`health_state_sync|user_entered|onboarding`), `updatedAt`. When `user_health_state` has sufficient data, derive/sync targets from it; otherwise show setup prompt rather than fabricated defaults.
- `UserIntakeEvent`: `id`, `userId`, `mealLogId`, `deltaKcal`, `deltaProteinG`, `deltaCarbsG`, `deltaFatG`, `occurredAt`, `createdAt`. Append-only audit of confirmed intake changes (create/edit/soft-delete), used as current-body-intake context for subsequent-day AI meal generation; daily summary still derives authoritative totals from `meal_logs`.
- `MealPlan`: `id`, `userId`, `localDate`, `timezone`, `status` (`suggested|active|archived`), `origin` (`ai|user`), `modelId?`, `promptVersion?`, `version`, `createdAt`, `updatedAt`.
- `PlannedMeal`: `id`, `planId`, `type` (`breakfast|lunch|snack|dinner|other`), `scheduledLocalTime`, `title`, `items[]`, `origin` (`ai|user`), `confirmationState` (`pending|confirmed|edited`), `skippedAt?`.
- `FoodReference`: `id`, `name`, `brand?`, `source`, `servingUnit`, `servingGrams?`, `per100g?` or `perServing` nutrition, `updatedAt`.
- `MealLog`: `id`, `userId`, `plannedMealId?`, `substituted?`, `mealType`, `occurredAt` (UTC), `localDate`, `timezone`, `status` (`confirmed|deleted`), `origin` (`manual|search|photo_ai`), `items[]`, `totals`, `createdAt`, `updatedAt`, `version`.
- `MealLogItem`: `id`, `foodReferenceId?`, `name`, `quantity`, `unit`, `grams?`, `caloriesKcal`, `proteinG`, `carbsG`, `fatG`, `nutritionSource`.
- `AnalysisDraft`: `id`, `userId`, `modality` (`photo`), `state` (`pending|ready|failed|confirmed|discarded|expired`), `candidateItems[]`, `confidence?`, `imageObjectKey?`, `expiresAt`.
- `IdempotencyRecord`: `userId`, `key`, `route`, `requestHash`, `responseBody`, `statusCode`, `expiresAt` (24h retention).

### Plan lifecycle

- `Generate Plan` calls CF Workers AI on demand (never automatically on screen open) and creates a `suggested` plan with `planned_meals` in `confirmationState: pending`.
- `suggested` plans are shown as **AI Suggestion • Review**; they are not active planned meals and do not affect consumed totals.
- User confirms whole plan or edits individual meals: `confirmationState -> confirmed|edited`, `MealPlan.status -> active`. User may also regenerate instead of confirming.
- `Regenerate` always creates a **new** `suggested` plan and archives the previous `suggested` plan (`status -> archived`); an existing `active` plan for that date is archived and replaced only when the newly suggested plan is confirmed. Plan history is retained, never overwritten in place.
- The active plan feeds `Today's Meal Plan` with statuses `planned`, `logged`, `skipped` computed from linked confirmed logs and `skippedAt`.

Store nutrition snapshots in log items so historical totals remain stable if the catalog changes. Keep original reference IDs for traceability. Use integer kcal and decimal grams with a documented precision policy; reject negative values and nonfinite numbers. Do not derive kcal exclusively from 4/4/9 macro arithmetic because food-label calories can differ.

### Daily summary formulas

For user-local date `D`:

- `confirmed = MealLog where localDate=D and status=confirmed`
- `consumedKcal = sum(confirmed.totals.caloriesKcal)`
- `consumedProteinG / CarbsG / FatG = corresponding sums`
- `remainingKcal = targetKcal - consumedKcal` (negative means over target)
- `progress = targetKcal > 0 ? clamp(consumedKcal / targetKcal, 0, 1) : null`

Use timezone-aware date assignment at entry creation; handle travel and daylight-saving boundaries explicitly. Recalculate or transactionally update aggregates after create/edit/delete; never add AI drafts, suggested or planned nutrition to consumed totals.

**Mockup consistency note:** Summary shows 1,450 kcal and macros 118g protein, 142g carbs, 48g fat, plus a 540 kcal AI estimate pending confirmation. The displayed logged Breakfast (420 kcal) + Lunch (610 kcal) totals only 1,030 kcal, so mockup cards do not reconcile. Production UI must derive both summary and list from the same backend entries, including any other confirmed logs, and keep the 540 kcal estimate out of totals until confirmed.

## 4. API contracts (Hono / Cloudflare Workers)

Authenticated endpoints under `/api/v1/nutrition`; enforce ownership on every read/write and use shared Zod schemas in `packages` (following existing monorepo conventions).

`Idempotency-Key` header (client-generated UUID) is **required** on `POST /logs`, `POST /plans/generate`, and `POST /analysis/photo`; store `(userId, key, requestHash, response)` in D1 for 24h and return the cached response on duplicate key with identical hash, or `CONFLICT` on mismatched hash. `PATCH /logs/:id` and `PATCH /user-state` use optimistic `version` checks. Skip → log transitions are transactional: creating a confirmed log linked to a skipped slot clears `skippedAt`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET / PUT / PATCH | `/user-state` | Read/create/update current user health state (optimistic `version`); returns synced target. |
| GET | `/day?date=YYYY-MM-DD` | Targets, confirmed summary, active or suggested plan, planned meal cards, linked log previews, active drafts. |
| GET | `/logs?date=YYYY-MM-DD` | Confirmed logs for date. |
| POST | `/logs` | Create confirmed log from manual/search entries, substituted dish or reviewed draft; require idempotency key. |
| GET | `/logs/:id` | Full log and item snapshots. |
| PATCH | `/logs/:id` | Edit with optimistic `version` check. |
| DELETE | `/logs/:id` | Soft-delete with idempotent behavior. |
| GET | `/foods?q=...&limit=...` | Food catalog search; return source and serving metadata. |
| POST | `/plans/generate` | Generate `suggested` AI meal plan from `user_health_state` + `nutrition_targets`; require idempotency key. |
| POST | `/plans/:planId/confirm` | Confirm/edit suggested plan -> `active`; archive previous active plan for that date. |
| POST | `/plans/:planId/meals/:mealId/skip` | Mark skipped (only if no confirmed linked log). |
| DELETE | `/plans/:planId/meals/:mealId/skip` | Restore planned state. |
| POST | `/analysis/photo` | Create photo analysis draft using controlled object upload flow; require idempotency key. |
| GET | `/analysis/:id` | Poll draft state and candidates. |
| PATCH | `/analysis/:id` | Save user corrections to candidate items. |
| DELETE | `/analysis/:id` | Discard draft. |

Example create payload:

```json
{
  "mealType": "lunch",
  "plannedMealId": null,
  "substituted": false,
  "occurredAt": "2026-12-29T05:15:00Z",
  "timezone": "Asia/Ho_Chi_Minh",
  "origin": "manual",
  "analysisDraftId": null,
  "items": [{
    "name": "Grilled chicken breast",
    "quantity": 150,
    "unit": "g",
    "caloriesKcal": 248,
    "proteinG": 46.5,
    "carbsG": 0,
    "fatG": 5.4,
    "nutritionSource": "user_entered"
  }]
}
```

Server calculates `localDate` and totals, validates all values, and returns authoritative log plus updated daily summary. `analysisDraftId` must belong to the user and may be consumed only once. Implement transaction-safe idempotency so double-tapping Confirm never creates duplicate logs. Use structured errors (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `AI_UNAVAILABLE`, `ANALYSIS_FAILED`, `RATE_LIMITED`, `SETUP_REQUIRED`).

## 5. AI-assisted workflows (Cloudflare Workers AI)

Binding: add `AI: bindings.ai()` in `apps/api/cloudflare.config.ts`. All AI calls run server-side in the Hono Worker; never expose AI credentials or raw prompts with health data to clients or logs.

### 5.1 Meal-plan generation

- **Model:** `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (JSON Mode via `response_format: { type: "json_schema", json_schema: ... }`, zero data retention), with fallback `@cf/meta/llama-3.2-3b-instruct` on model error or rate limit. Model ID is configurable via env; prompt version is stored on `MealPlan`.
- **Context:** strictly scoped to the authenticated user's `user_health_state` (age, sex, height, weight, activity level, goal, dietary preferences, allergies, excluded foods, medical conditions, current energy level, `currentIntake*`, `lastMealOccurredAt`, locale/region) and `nutrition_targets`. Never include another user's data. If state is missing, return `SETUP_REQUIRED` with a prompt to complete health state rather than inventing values.
- **Target derivation:** Mifflin-St Jeor BMR (`10×weightKg + 6.25×heightCm − 5×age + 5` male / `−161` female) × activity factor (`1.2 / 1.375 / 1.55 / 1.725 / 1.9`) × goal adjustment (`fat_loss: −15%`, `maintenance: 0`, `muscle_gain: +10%`), floored at 1,200 kcal (female) / 1,500 kcal (male). Macros: protein 1.6–2.0 g/kg, fat 25% of kcal, carbs remainder. `user_entered` targets always win over sync; editing `user_health_state` proposes a new target for explicit user confirmation, never overwrites silently.
- **Output:** validated with shared Zod schema into `suggested` `MealPlan` + 4 `PlannedMeal` slots (`breakfast|lunch|snack|dinner`) with foods, portions and estimated macros summing reasonably toward target, in the user's locale (`vi|en`). AI output is untrusted: reject invalid/negative/oversized values, flag uncertainties, and require user confirmation before activation.
- **No clinical claims:** neutral wellness guidance only; no medical prescriptions. `AI_UNAVAILABLE` must leave manual planning/logging intact.

### 5.2 Photo analysis, D1-first catalog and substitution

**Photo:** choose/take image -> client compression (target 500 KB, max 1 MB, max 1280px) -> offline queue on device when offline -> upload to R2 when online -> D1-first lookup -> optional AI vision analysis -> review estimated food, serving, kcal and macros -> edit -> Confirm & Log -> one confirmed log.
**Quick Search:** query -> choose food -> adjust serving -> confirm.

**D1-first food lookup (default path):** `food_references` is seeded with common local (VN) dishes and populated whenever AI recognizes a new dish (`source: ai_recognized`, `userId` for personal dishes). On photo upload, the server first queries `food_references` (scoped to public seed + the user's own entries) for a matching dish recognition label and serving; if found, returns the stored nutrition as the proposed log with label `From D1 Catalog`. The user can accept or tap "Không đúng / Phân tích bằng AI" to trigger vision analysis; vision is also triggered when D1 has no match. AI-recognized dishes are written back into `food_references` (`source: ai_recognized`) so subsequent entries reuse D1 data.

**Vision models:** primary `@cf/meta/llama-3.2-11b-vision-instruct` (requires one-time Meta License acceptance via `prompt: "agree"`; image passed as base64 data URI in `env.AI.run`), fallback `@cf/moondream/moondream3.1-9B-A2B` (zero data retention). `@cf/llava-hf/llava-1.5-7b-hf` is deprecated (2026-11-20) and must not be used. Vision output identifies the **actual foods in the photo**, even when they differ from the planned meal, estimates portion sizes and calculates calories, protein, carbs and fat per item and in total. The user can correct recognition, portion and nutrition values before saving. AI output is untrusted structured data. Validate with shared schema, mark all results **Estimate • Needs Confirmation**, and do not auto-log. If quantities or foods are ambiguous, show uncertainty and request correction; never silently invent precision. Handle cancellation, retry, expiry, duplicate submission, partial detection and unsupported language.

**Catalog & locale:** no external food-data provider in this release. `GET /foods` queries D1 `food_references` (seeded VN common dishes + user-saved AI dishes) with custom-food/manual macros fallback; supports `vi` and `en`, default region `VN`.

## 6. Architecture and persistence

- **Mobile:** Expo / React Native screens and camera/gallery adapters.
- **Web:** React/Vite equivalent views and browser file upload adapters.
- **Shared packages:** DTOs, Zod validation, meal status rules, nutrition arithmetic, typed API client and date helpers.
- **API:** Cloudflare Workers + Hono (`AUTH_DB` D1, `AI` Workers AI binding) for auth, validation, ownership, orchestration and transactional writes.
- **Database:** D1 migration `0002` on the existing shared `aivo-db` (`AUTH_DB`), following `0001_better_auth.sql` conventions: `user_health_state`, `nutrition_targets`, `user_intake_events`, `meal_plans`, `planned_meals`, `food_references`, `meal_logs`, `meal_log_items`, `analysis_drafts`, `idempotency_records`. Add indexes `(user_id, local_date)`, `(user_id, key)`, `(plan_id)`, `(user_id, status)` and foreign-key constraints to `"user"`. Targets derive from `user_health_state` when available; if absent, show setup prompt rather than fabricated defaults.
- **Images:** private **Cloudflare R2** bucket (no public URL), D1 stores object keys. Images retained **30 days** for future reporting, with expiring owner-only signed access; max **10 images/user/day** (`RATE_LIMITED` beyond). Client compresses to target 500 KB (max 1 MB, max 1280px, JPEG/PNG/WebP) and **queues offline on device** until connectivity returns; queued photos never count as confirmed logs. Never expose service credentials to clients.

Use existing AIVO auth (`user`/`session` from `0001_better_auth.sql`) as the identity source, not a separate login. Define retention and deletion rules for sensitive photos and health state; minimize stored raw media.

## 7. Validation, safety and UX rules

- Nutrition values must be finite and nonnegative; quantity > 0; reject unsupported units, oversized inputs and empty item lists.
- The server is authoritative for totals, ownership, dates and status transitions.
- Show consumed and remaining values even when over target; don't cap numeric totals at target.
- Distinguish AI estimates from verified label/catalog values and user edits.
- Avoid judgmental language about skipped meals, substitutions or exceeding goals. Display neutral, non-medical guidance.
- Ask camera permission at point of use; allow manual fallback and deletion of uploads.
- Use accessible labels, screen-reader progress descriptions, large touch targets and localization-ready units/date formatting.
- Offline manual drafts may be saved locally, but never show them as synced confirmed logs until the server acknowledges them.

## 8. Acceptance criteria

1. With a target of 2,100 kcal and confirmed logs totaling 1,450 kcal, summary shows 650 kcal remaining and ~69% progress.
2. Planned, AI-suggested and skipped meals never affect consumed totals.
3. `Generate Plan` uses only the authenticated user's `user_health_state` + `nutrition_targets` and produces a `suggested` plan with JSON-schema-validated meals; confirming activates it, regenerating archives the old suggestion.
4. Missing `user_health_state` returns `SETUP_REQUIRED` and never fabricates user measurements or defaults.
5. Confirming an AI photo draft exactly once creates one log, updates summary, meal status, `user_health_state.currentIntake*` and `UserIntakeEvent`, and reuses the draft's idempotency key; repeating the request does not duplicate any of them.
6. Logging a dish that differs from the planned meal computes the actual dish's nutrition normally and supports linking as `substituted: true` without forcing planned items.
7. Adjusting an AI candidate changes persisted quantities and totals only after confirmation.
8. Editing/deleting a confirmed log updates daily summary correctly and leaves an auditable soft-delete state.
9. Food search and manual entry work when AI services are unavailable.
10. User A cannot read or mutate User B's plans, health state, logs, targets, drafts or media.
11. Midnight, timezone changes, invalid input, concurrent edits and offline/retry behavior have automated tests.
12. Mobile and web produce identical results for shared arithmetic and API contract fixtures.
13. Confirming an AI photo draft exactly once creates one log, updates summary, meal status, `user_health_state.currentIntake*` and `UserIntakeEvent`; repeating the request does not duplicate any of them.
14. D1-first photo lookup proposes a `From D1 Catalog` entry without calling vision; tapping "Không đúng / Phân tích bằng AI" or a catalog miss invokes vision and writes newly recognized dishes into `food_references`.
15. Offline photos are queued on device (500 KB target / 1 MB max / 1280px max) and uploaded to private R2 only when online; 30-day retention and 10 images/user/day quota are enforced.
16. UI matches the approved Stitch dark theme (tokens in §2), layout order (summary → AI analysis → meal plan), FAB actions (`Scan Food`, `Quick Search`, manual entry), and supports empty, loading, error, permission and success states.

## 9. Suggested implementation sequence

1. Add `AI` binding and D1 migration `0002` (`user_health_state`, targets, plans, planned meals, logs, items, food references, drafts, idempotency).
2. Implement shared Zod contracts, nutrition arithmetic, user-state/target sync and `/day` + `/logs` CRUD with idempotency and optimistic versioning.
3. Implement CF Workers AI plan generation (`suggested` → confirm/regenerate) and user-state setup screens.
4. Wire mobile `NutritionHome`, planned cards, `FoodEditor`, search, photo capture/review and CRUD; connect Web to the same contracts.
5. Add privacy retention, telemetry (without raw sensitive payloads), accessibility and integration tests.
6. Verify CI, preserve unrelated work and follow feature-branch/PR workflow; do not bypass required checks.

## 10. Settled integration decisions

| Topic | Decision |
|---|---|
| Target derivation | Mifflin-St Jeor × activity × goal, safe kcal floor; protein 1.6–2.0 g/kg, fat 25% kcal, carbs remainder (§5.1). `user_entered` target wins; state edits only propose new target. |
| Food catalog & locale | Internal D1 `food_references` seeded with common VN dishes + AI-recognized dishes written back; custom-food fallback; `vi`/`en`, default region `VN`. No external provider. |
| Photo flow & D1-first | On upload, look up D1 first and propose `From D1 Catalog`; call AI vision only on no match or user "Không đúng / Phân tích bằng AI". Recognized new dishes are persisted to D1. |
| Vision models | Primary `@cf/meta/llama-3.2-11b-vision-instruct` (Meta License acceptance required once), fallback `@cf/moondream/moondream3.1-9B-A2B`. `@cf/llava-hf/llava-1.5-7b-hf` deprecated — excluded. |
| Image pipeline & offline | Client compresses to 500 KB target / 1 MB max / 1280px max; offline queue on device; upload to private R2 when online. |
| R2 retention & quota | Owner-only private R2, images kept 30 days for reporting; max 10 images/user/day; 5 AI plan generations/user/day (`RATE_LIMITED`). |
| Post-meal user state | Every confirmed create/edit/delete updates `user_health_state.currentIntake*` + `lastMealOccurredAt` and appends `UserIntakeEvent` in the same transaction; weight changes only on user input. |

**Reference:** Approved Stitch screen `AIVO — 04. Meal Plan: AI Nutrition Assistant` (project `htdung-aivo` / `15267765262943648802`, screen `ece8ffb8baa2443a86da095256550881`). Decisions in §1–§10 settled via `/grill-me`. All numeric meals, foods and UI samples are illustrative, not nutritional recommendations.
