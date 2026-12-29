# AIVO Nutrition: Meal Plan & Meal Log

**Status:** Implementation specification  
**Scope:** Mobile-first nutrition dashboard, planned meals, confirmed food logs, and AI-assisted entry. Web must reuse the same API and business contracts.  
**Source of truth:** Supplied mobile HTML mockup. This document defines intended behavior beyond the mockup; it does not claim these features already exist.

## 1. Goals and boundaries

- Show daily calorie and protein/carbohydrate/fat targets versus **confirmed consumption**.
- Display planned meals and their independent logging status.
- Let users log meals through manual food search or AI photo analysis.
- Require review before an AI estimate affects totals.
- Support editing, deleting, skipping, and restoring entries without double-counting.
- Share validated nutrition models, calculations, and API contracts across Expo mobile and React web.

**Explicitly excluded:** Voice logging, audio recording, speech-to-text and voice-analysis endpoints.

**Not in initial scope:** autonomous dietary prescriptions, automatic logging without consent, grocery ordering, micronutrient completeness, barcode database guarantees, or clinical nutrition advice.

## 2. Mobile UI mapping

| Mockup element | Required behavior |
|---|---|
| Top bar / date | Display selected local date; default today. Add date navigation or picker. Avatar and notifications use existing app shell. |
| Calories Consumed | Sum confirmed logged entries only; show consumed / target kcal and signed remaining value. |
| Progress bar | `min(consumed / target, 1)` for visual fill; show over-target amount separately. Handle zero/unset target. |
| Protein / Carbs / Fat cards | Display consumed grams / target grams; use the same confirmed-entry filter. |
| AI Food Analysis | Preview uploaded image, predicted foods, portion and estimated macros; label as estimate until confirmed. |
| Confirm & Log | Persist an idempotent confirmed log, refresh summary and meal list, then show success. |
| Adjust | Open editable foods, quantities, units, meal type, time and nutrition values before confirmation. |
| Today's Meal Plan | Render Breakfast, Lunch, Snacks, Dinner from API; statuses planned, logged, skipped. |
| + Log Meal FAB | Expand accessible actions: Scan Food, Quick Search. Provide manual entry fallback. |
| Bottom navigation | Reuse app navigation; Meal Plan active. |

Design tokens from mockup: dark surface `#111317`, cards `#1e2023`, orange accent `#ff6b00`, text `#e2e2e6`, secondary blue `#059eff`; Manrope headings and Inter body. Keep safe-area padding and FAB above bottom tabs. Preserve labels and accessible touch targets (at least 44x44 logical px).

### Required screens / sheets

1. **NutritionHome:** daily summary, AI draft if present, meal cards, FAB.
2. **MealDetail:** planned foods, portions, macros; log, skip, unskip, edit or view associated confirmed logs.
3. **FoodSearch:** debounced query, food results with serving size and source; quantity editor; custom food/manual macros fallback.
4. **FoodEditor:** food items, grams/servings, meal category, occurred-at time, computed totals, validation.
5. **PhotoCapture / AIReview:** camera/gallery permission, upload, progress, analysis, editable results, confirm/discard.
6. **LogHistory:** selected-date entries, edit and delete with confirmation.

Every screen needs loading, empty, offline, permission-denied, retryable-error and success states. AI analysis failure must not block manual logging.

## 3. Data semantics

**Plan is not consumption.** A planned meal describes intent; a confirmed log records intake. Skipped meals contribute zero. Multiple logs can attach to one planned slot, and an unplanned log can exist independently. A meal card is `logged` when at least one active confirmed log is linked; otherwise `skipped` when explicitly skipped; otherwise `planned`. If users log after skipping, clear skipped state on successful confirmation.

- `NutritionTarget`: `userId`, `effectiveFromDate`, `caloriesKcal`, `proteinG`, `carbsG`, `fatG`, `source`, `updatedAt`.
- `MealPlan`: `id`, `userId`, `localDate`, `timezone`, `version`, `createdAt`.
- `PlannedMeal`: `id`, `planId`, `type` (`breakfast|lunch|snack|dinner|other`), `scheduledLocalTime`, `title`, `items[]`, `skippedAt?`.
- `FoodReference`: `id`, `name`, `brand?`, `source`, `servingUnit`, `servingGrams?`, `per100g?` or `perServing` nutrition, `updatedAt`.
- `MealLog`: `id`, `userId`, `plannedMealId?`, `mealType`, `occurredAt` (UTC), `localDate`, `timezone`, `status` (`confirmed|deleted`), `origin` (`manual|search|photo_ai`), `items[]`, `totals`, `createdAt`, `updatedAt`, `version`.
- `MealLogItem`: `id`, `foodReferenceId?`, `name`, `quantity`, `unit`, `grams?`, `caloriesKcal`, `proteinG`, `carbsG`, `fatG`, `nutritionSource`.
- `AnalysisDraft`: `id`, `userId`, `modality` (`photo`), `state` (`pending|ready|failed|confirmed|discarded|expired`), `candidateItems[]`, `confidence?`, `imageObjectKey?`, `expiresAt`.

Store nutrition snapshots in log items so historical totals remain stable if the catalog changes. Keep original reference IDs for traceability. Use integer kcal and decimal grams with a documented precision policy; reject negative values and nonfinite numbers. Do not derive kcal exclusively from 4/4/9 macro arithmetic because food-label calories can differ.

### Daily summary formulas

For user-local date `D`:

- `confirmed = MealLog where localDate=D and status=confirmed`
- `consumedKcal = sum(confirmed.totals.caloriesKcal)`
- `consumedProteinG / CarbsG / FatG = corresponding sums`
- `remainingKcal = targetKcal - consumedKcal` (negative means over target)
- `progress = targetKcal > 0 ? clamp(consumedKcal / targetKcal, 0, 1) : null`

Use timezone-aware date assignment at entry creation; handle travel and daylight-saving boundaries explicitly. Recalculate or transactionally update aggregates after create/edit/delete; never add AI drafts or planned nutrition to consumed totals.

**Mockup consistency note:** 1,450 kcal and macro totals 118g protein, 142g carbs, 48g fat are illustrative. The displayed logged Breakfast (420 kcal) + Lunch (610 kcal) totals only 1,030 kcal, so mockup cards do not reconcile. Production UI must derive both summary and list from the same backend entries, including any other confirmed logs.

## 4. API contracts (Hono / Cloudflare Workers)

Authenticated endpoints under `/api/v1/nutrition`; enforce ownership on every read/write and use shared Zod schemas in `packages` (following existing monorepo conventions).

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/day?date=YYYY-MM-DD` | Targets, confirmed summary, planned meal cards, linked log previews, active drafts. |
| GET | `/logs?date=YYYY-MM-DD` | Confirmed logs for date. |
| POST | `/logs` | Create confirmed log from manual/search entries or reviewed draft; require idempotency key. |
| GET | `/logs/:id` | Full log and item snapshots. |
| PATCH | `/logs/:id` | Edit with optimistic `version` check. |
| DELETE | `/logs/:id` | Soft-delete with idempotent behavior. |
| GET | `/foods?q=...&limit=...` | Food catalog search; return source and serving metadata. |
| POST | `/plans/:planId/meals/:mealId/skip` | Mark skipped (only if no confirmed linked log). |
| DELETE | `/plans/:planId/meals/:mealId/skip` | Restore planned state. |
| POST | `/analysis/photo` | Create photo analysis draft using controlled object upload flow. |
| GET | `/analysis/:id` | Poll draft state and candidates. |
| PATCH | `/analysis/:id` | Save user corrections to candidate items. |
| DELETE | `/analysis/:id` | Discard draft. |

Example create payload:

```json
{
  "mealType": "lunch",
  "plannedMealId": null,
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

Server calculates `localDate` and totals, validates all values, and returns authoritative log plus updated daily summary. `analysisDraftId` must belong to the user and may be consumed only once. Implement transaction-safe idempotency so double-tapping Confirm never creates duplicate logs. Use structured errors (`VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `ANALYSIS_FAILED`, `RATE_LIMITED`).

## 5. AI-assisted logging workflow

**Photo:** choose/take image -> permission + size/type validation -> private upload -> analysis -> review estimated food, serving, kcal and macros -> edit -> Confirm & Log -> one confirmed log.  
**Quick Search:** query -> choose food -> adjust serving -> confirm.

AI photo analysis must identify likely food items, estimate portion sizes and calculate calories, protein, carbs and fat per item and in total. The user can correct recognition, portion and nutrition values before saving. AI output is untrusted structured data. Validate with shared schema, mark all results **Estimate • Needs Confirmation**, and do not auto-log. If quantities or foods are ambiguous, show uncertainty and request correction; never silently invent precision. Handle cancellation, retry, expiry, duplicate submission, partial detection and unsupported language. Do not promise a particular vision, food-data provider until one is selected.

## 6. Architecture and persistence

- **Mobile:** Expo / React Native screens and camera/gallery adapters.
- **Web:** React/Vite equivalent views and browser file upload adapters.
- **Shared packages:** DTOs, Zod validation, meal status rules, nutrition arithmetic, typed API client and date helpers.
- **API:** Cloudflare Workers + Hono for auth, validation, ownership, orchestration and transactional writes.
- **Database:** Cloudflare D1 tables for targets, plans, planned meals, logs, log items, analysis drafts and idempotency records. Add indexes `(user_id, local_date)` and foreign-key constraints.
- **Images/audio:** private object storage with short retention and expiring access; D1 stores object keys, not binary blobs. Never expose service credentials to clients.

Use existing AIVO auth and health-profile targets as integrations, not a separate login or duplicate profile store. If targets are missing, show a setup prompt rather than fabricated defaults. Define retention and deletion rules for sensitive photos; minimize stored raw media.

## 7. Validation, safety and UX rules

- Nutrition values must be finite and nonnegative; quantity > 0; reject unsupported units, oversized inputs and empty item lists.
- The server is authoritative for totals, ownership, dates and status transitions.
- Show consumed and remaining values even when over target; don't cap numeric totals at target.
- Distinguish AI estimates from verified label/catalog values and user edits.
- Avoid judgmental language about skipped meals or exceeding goals. Display neutral, non-medical guidance.
- Ask camera permission at point of use; allow manual fallback and deletion of uploads.
- Use accessible labels, screen-reader progress descriptions, large touch targets and localization-ready units/date formatting.
- Offline manual drafts may be saved locally, but never show them as synced confirmed logs until the server acknowledges them.

## 8. Acceptance criteria

1. With a target of 2,100 kcal and confirmed logs totaling 1,450 kcal, summary shows 650 kcal remaining and ~69% progress.
2. Planned and skipped meals never affect consumed totals.
3. Confirming an AI draft exactly once creates one log, updates summary and meal status; repeating the request does not duplicate it.
4. Adjusting an AI candidate changes persisted quantities and totals only after confirmation.
5. Editing/deleting a confirmed log updates daily summary correctly and leaves an auditable soft-delete state.
6. Food search and manual entry work when AI services are unavailable.
7. User A cannot read or mutate User B's plans, logs, targets, drafts or media.
8. Midnight, timezone changes, invalid input, concurrent edits and offline/retry behavior have automated tests.
9. Mobile and web produce identical results for shared arithmetic and API contract fixtures.
10. UI matches supplied dark theme and supports empty, loading, error, permission and success states.

## 9. Suggested implementation sequence

1. Review existing AIVO nutrition, onboarding, auth, API and shared contracts; reuse them, avoid parallel schemas.
2. Implement D1 migrations and shared Zod contracts, unit tests and API endpoints for manual logs and day summary.
3. Wire mobile NutritionHome, planned cards, FoodEditor, search and CRUD; connect Web to the same contracts.
4. Add photo analysis drafts and explicit review/confirmation, and refine food recognition accuracy.
5. Add privacy retention, telemetry (without raw sensitive payloads), accessibility and integration tests.
6. Verify CI, preserve unrelated work and follow feature-branch/PR workflow; do not bypass required checks.

## 10. Open integration decisions

- Existing AIVO nutrition tables, endpoint conventions and target ownership must be inspected before migrations.
- Food catalog/provider and supported regions/languages are not yet specified; provide a custom-food fallback.
- AI vision, storage providers, quotas and retention periods require explicit selection.
- Confirm whether plan generation is a separate feature; this spec consumes existing plans and does not invent an AI meal-planning engine.

**Reference:** User-supplied AIVO Meal Plan mobile HTML UI. All numeric meals and UI samples are illustrative, not nutritional recommendations.
