import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import { requireAuth } from './index'

export const nutrition = new OpenAPIHono()

// Apply auth to all nutrition routes
nutrition.use('*', requireAuth)

const HealthSchema = z.object({ ok: z.boolean() }).openapi('NutritionHealth')
const healthRoute = createRoute({
  method: 'get',
  path: '/health',
  tags: ['Nutrition'],
  summary: 'Nutrition module health check',
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: HealthSchema } } } },
})
nutrition.openapi(healthRoute, (c) => c.json({ ok: true }))

// ---------- User health state ----------
const UserStateSchema = z.object({
  age: z.number().int().min(1).max(120).optional(),
  sex: z.enum(['male', 'female']).optional(),
  heightCm: z.number().positive().optional(),
  weightKg: z.number().positive().optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).optional(),
  goal: z.enum(['fat_loss', 'maintenance', 'muscle_gain']).optional(),
  dietaryPreferences: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  excludedFoods: z.array(z.string()).optional(),
  medicalConditions: z.array(z.string()).optional(),
  currentEnergyLevel: z.enum(['low', 'normal', 'high']).optional(),
  locale: z.enum(['vi', 'en']).optional(),
  region: z.string().optional(),
})

const getUserStateRoute = createRoute({
  method: 'get',
  path: '/user-state',
  tags: ['Nutrition'],
  summary: 'Get current user health state and synced target',
  middleware: [requireAuth],
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: z.any() } } },
    401: { description: 'Unauthorized' },
  },
})

nutrition.openapi(getUserStateRoute, async (c) => {
  const user = c.get('user')
  const db = (c.env as { AUTH_DB: D1Database }).AUTH_DB
  const row = await db
    .prepare('SELECT * FROM user_health_state WHERE userId = ?')
    .bind(user.id)
    .first()
  if (!row) {
    return c.json({ healthState: null, target: null, setupRequired: true }, 200)
  }
  const target = await db
    .prepare(
      'SELECT * FROM nutrition_targets WHERE userId = ? ORDER BY effectiveFromDate DESC LIMIT 1',
    )
    .bind(user.id)
    .first()
  return c.json({ healthState: row, target, setupRequired: false }, 200)
})

const putUserStateRoute = createRoute({
  method: 'put',
  path: '/user-state',
  tags: ['Nutrition'],
  summary: 'Create or replace user health state',
  middleware: [requireAuth],
  request: { body: { content: { 'application/json': { schema: UserStateSchema } } } },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: z.any() } } },
    400: { description: 'Bad request' },
    401: { description: 'Unauthorized' },
  },
})

nutrition.openapi(putUserStateRoute, async (c) => {
  const user = c.get('user')
  const db = (c.env as { AUTH_DB: D1Database }).AUTH_DB
  const body = c.req.valid('json')
  const now = new Date().toISOString()
  const existing = await db
    .prepare('SELECT userId FROM user_health_state WHERE userId = ?')
    .bind(user.id)
    .first()
  if (existing) {
    await db
      .prepare(
        `UPDATE user_health_state SET age=?, sex=?, heightCm=?, weightKg=?, activityLevel=?, goal=?,
         dietaryPreferences=?, allergies=?, excludedFoods=?, medicalConditions=?, currentEnergyLevel=?,
         locale=?, region=?, updatedAt=? WHERE userId=?`,
      )
      .bind(
        body.age ?? null,
        body.sex ?? null,
        body.heightCm ?? null,
        body.weightKg ?? null,
        body.activityLevel ?? null,
        body.goal ?? null,
        JSON.stringify(body.dietaryPreferences ?? []),
        JSON.stringify(body.allergies ?? []),
        JSON.stringify(body.excludedFoods ?? []),
        JSON.stringify(body.medicalConditions ?? []),
        body.currentEnergyLevel ?? null,
        body.locale ?? 'vi',
        body.region ?? 'VN',
        now,
        user.id,
      )
      .run()
  } else {
    await db
      .prepare(
        `INSERT INTO user_health_state (userId, age, sex, heightCm, weightKg, activityLevel, goal,
         dietaryPreferences, allergies, excludedFoods, medicalConditions, currentEnergyLevel,
         locale, region, updatedAt)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      )
      .bind(
        user.id,
        body.age ?? null,
        body.sex ?? null,
        body.heightCm ?? null,
        body.weightKg ?? null,
        body.activityLevel ?? null,
        body.goal ?? null,
        JSON.stringify(body.dietaryPreferences ?? []),
        JSON.stringify(body.allergies ?? []),
        JSON.stringify(body.excludedFoods ?? []),
        JSON.stringify(body.medicalConditions ?? []),
        body.currentEnergyLevel ?? null,
        body.locale ?? 'vi',
        body.region ?? 'VN',
        now,
      )
      .run()
  }
  const row = await db
    .prepare('SELECT * FROM user_health_state WHERE userId = ?')
    .bind(user.id)
    .first()
  return c.json({ healthState: row }, 200)
})

// ---------- Day summary ----------
const dayRoute = createRoute({
  method: 'get',
  path: '/day',
  tags: ['Nutrition'],
  summary: 'Daily summary, targets, planned meals, logs',
  middleware: [requireAuth],
  request: { query: z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }) },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: z.any() } } },
    400: { description: 'Bad request' },
    401: { description: 'Unauthorized' },
  },
})

nutrition.openapi(dayRoute, async (c) => {
  const user = c.get('user')
  const db = (c.env as { AUTH_DB: D1Database }).AUTH_DB
  const date = c.req.valid('query').date
  const target = await db
    .prepare(
      'SELECT * FROM nutrition_targets WHERE userId = ? AND effectiveFromDate <= ? ORDER BY effectiveFromDate DESC LIMIT 1',
    )
    .bind(user.id, date)
    .first()
  const logs = await db
    .prepare('SELECT * FROM meal_logs WHERE userId = ? AND localDate = ? AND status = ?')
    .bind(user.id, date, 'confirmed')
    .all()
  const logRows = (logs.results ?? []) as Array<Record<string, unknown>>
  const consumed = logRows.reduce<{ kcal: number; protein: number; carbs: number; fat: number }>(
    (acc, r) => {
      const t = JSON.parse(String(r.totals ?? '{}')) as {
        caloriesKcal?: number
        proteinG?: number
        carbsG?: number
        fatG?: number
      }
      return {
        kcal: acc.kcal + (t.caloriesKcal ?? 0),
        protein: acc.protein + (t.proteinG ?? 0),
        carbs: acc.carbs + (t.carbsG ?? 0),
        fat: acc.fat + (t.fatG ?? 0),
      }
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
  const plans = await db
    .prepare('SELECT * FROM meal_plans WHERE userId = ? AND localDate = ?')
    .bind(user.id, date)
    .all()
  const planRows = (plans.results ?? []) as Array<Record<string, unknown>>
  const plannedMeals: Array<Record<string, unknown>> = []
  for (const p of planRows) {
    const pm = await db
      .prepare('SELECT * FROM planned_meals WHERE planId = ?')
      .bind(p.id)
      .all()
    for (const m of pm.results ?? []) plannedMeals.push(m as Record<string, unknown>)
  }
  return c.json(
    {
      date,
      target: target ?? null,
      summary: {
        consumedKcal: consumed.kcal,
        consumedProteinG: Math.round(consumed.protein * 10) / 10,
        consumedCarbsG: Math.round(consumed.carbs * 10) / 10,
        consumedFatG: Math.round(consumed.fat * 10) / 10,
        remainingKcal: target ? (target.caloriesKcal as number) - consumed.kcal : null,
        progress:
          target && (target.caloriesKcal as number) > 0
            ? Math.min(Math.max(consumed.kcal / (target.caloriesKcal as number), 0), 1)
            : null,
      },
      logs: logRows,
      plans: planRows,
      plannedMeals,
    },
    200,
  )
})

// ---------- Logs CRUD ----------
const CreateLogSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'snack', 'dinner', 'other']),
  plannedMealId: z.string().optional(),
  substituted: z.boolean().optional(),
  occurredAt: z.string().datetime(),
  timezone: z.string().min(1),
  origin: z.enum(['manual', 'search', 'photo_ai']),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        quantity: z.number().positive(),
        unit: z.string().min(1),
        grams: z.number().nonnegative().optional(),
        caloriesKcal: z.number().int().nonnegative(),
        proteinG: z.number().nonnegative(),
        carbsG: z.number().nonnegative(),
        fatG: z.number().nonnegative(),
        nutritionSource: z.enum(['label', 'catalog', 'ai_estimated', 'user_entered', 'd1_catalog']),
      }),
    )
    .min(1),
})

function localDateOf(iso: string, tz: string): string {
  // Best-effort UTC date; full TZ handling deferred to client/server utils in later slice.
  return iso.slice(0, 10)
}

const createLogRoute = createRoute({
  method: 'post',
  path: '/logs',
  tags: ['Nutrition'],
  summary: 'Create confirmed meal log',
  middleware: [requireAuth],
  request: { body: { content: { 'application/json': { schema: CreateLogSchema } } } },
  responses: {
    201: { description: 'Created', content: { 'application/json': { schema: z.any() } } },
    400: { description: 'Bad request' },
    401: { description: 'Unauthorized' },
  },
})

nutrition.openapi(createLogRoute, async (c) => {
  const user = c.get('user')
  const db = (c.env as { AUTH_DB: D1Database }).AUTH_DB
  const body = c.req.valid('json')
  const idempotencyKey = c.req.header('idempotency-key')
  if (!idempotencyKey) {
    return c.json({ error: 'VALIDATION_ERROR', message: 'Idempotency-Key header required.' }, 400)
  }
  // Idempotency check
  const existing = await db
    .prepare('SELECT responseBody, statusCode FROM idempotency_records WHERE userId = ? AND key = ?')
    .bind(user.id, idempotencyKey)
    .first<{ responseBody: string; statusCode: number }>()
  if (existing) {
    return c.json(JSON.parse(existing.responseBody), existing.statusCode as 201)
  }
  const totals = body.items.reduce(
    (acc, it) => ({
      caloriesKcal: acc.caloriesKcal + it.caloriesKcal,
      proteinG: Math.round((acc.proteinG + it.proteinG) * 10) / 10,
      carbsG: Math.round((acc.carbsG + it.carbsG) * 10) / 10,
      fatG: Math.round((acc.fatG + it.fatG) * 10) / 10,
    }),
    { caloriesKcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  )
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const ld = localDateOf(body.occurredAt, body.timezone)
  const itemsWithIds = body.items.map((it) => ({ id: crypto.randomUUID(), ...it }))
  await db
    .prepare(
      `INSERT INTO meal_logs (id, userId, plannedMealId, substituted, mealType, occurredAt, localDate,
       timezone, status, origin, items, totals, createdAt, updatedAt, version)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .bind(
      id,
      user.id,
      body.plannedMealId ?? null,
      body.substituted ? 1 : 0,
      body.mealType,
      body.occurredAt,
      ld,
      body.timezone,
      'confirmed',
      body.origin,
      JSON.stringify(itemsWithIds),
      JSON.stringify(totals),
      now,
      now,
      1,
    )
    .run()
  // Clear skipped state on planned meal if linked
  if (body.plannedMealId) {
    await db
      .prepare('UPDATE planned_meals SET skippedAt = NULL WHERE id = ?')
      .bind(body.plannedMealId)
      .run()
  }
  // Update user health state intake + intake event
  const stateRow = await db
    .prepare('SELECT * FROM user_health_state WHERE userId = ?')
    .bind(user.id)
    .first<Record<string, unknown>>()
  if (stateRow) {
    await db
      .prepare(
        `UPDATE user_health_state SET currentIntakeKcal = COALESCE(currentIntakeKcal,0) + ?,
         currentIntakeProteinG = COALESCE(currentIntakeProteinG,0) + ?,
         currentIntakeCarbsG = COALESCE(currentIntakeCarbsG,0) + ?,
         currentIntakeFatG = COALESCE(currentIntakeFatG,0) + ?,
         lastMealOccurredAt = ?, updatedAt = ? WHERE userId = ?`,
      )
      .bind(totals.caloriesKcal, totals.proteinG, totals.carbsG, totals.fatG, body.occurredAt, now, user.id)
      .run()
  }
  await db
    .prepare(
      `INSERT INTO user_intake_events (id, userId, mealLogId, deltaKcal, deltaProteinG, deltaCarbsG, deltaFatG, occurredAt, createdAt)
       VALUES (?,?,?,?,?,?,?,?,?)`,
    )
    .bind(
      crypto.randomUUID(),
      user.id,
      id,
      totals.caloriesKcal,
      totals.proteinG,
      totals.carbsG,
      totals.fatG,
      body.occurredAt,
      now,
    )
    .run()
  const response = { id, totals, localDate: ld }
  await db
    .prepare(
      `INSERT INTO idempotency_records (userId, key, route, requestHash, responseBody, statusCode, expiresAt, createdAt)
       VALUES (?,?,?,?,?,?,?,?)`,
    )
    .bind(
      user.id,
      idempotencyKey,
      'POST /logs',
      '',
      JSON.stringify(response),
      201,
      new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      now,
    )
    .run()
  return c.json(response, 201)
})

const listLogsRoute = createRoute({
  method: 'get',
  path: '/logs',
  tags: ['Nutrition'],
  summary: 'List confirmed logs for a date',
  middleware: [requireAuth],
  request: { query: z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }) },
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: z.any() } } } },
})

nutrition.openapi(listLogsRoute, async (c) => {
  const user = c.get('user')
  const db = (c.env as { AUTH_DB: D1Database }).AUTH_DB
  const date = c.req.valid('query').date
  const res = await db
    .prepare('SELECT * FROM meal_logs WHERE userId = ? AND localDate = ?')
    .bind(user.id, date)
    .all()
  return c.json({ logs: res.results ?? [] }, 200)
})

const getLogRoute = createRoute({
  method: 'get',
  path: '/logs/{id}',
  tags: ['Nutrition'],
  summary: 'Get a meal log',
  middleware: [requireAuth],
  request: { params: z.object({ id: z.string() }) },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: z.any() } } },
    404: { description: 'Not found' },
  },
})

nutrition.openapi(getLogRoute, async (c) => {
  const user = c.get('user')
  const db = (c.env as { AUTH_DB: D1Database }).AUTH_DB
  const id = c.req.valid('param').id
  const row = await db
    .prepare('SELECT * FROM meal_logs WHERE id = ? AND userId = ?')
    .bind(id, user.id)
    .first()
  if (!row) return c.json({ error: 'NOT_FOUND' }, 404)
  return c.json(row, 200)
})

const deleteLogRoute = createRoute({
  method: 'delete',
  path: '/logs/{id}',
  tags: ['Nutrition'],
  summary: 'Soft-delete a meal log',
  middleware: [requireAuth],
  request: { params: z.object({ id: z.string() }) },
  responses: {
    200: { description: 'OK', content: { 'application/json': { schema: z.any() } } },
    404: { description: 'Not found' },
  },
})

nutrition.openapi(deleteLogRoute, async (c) => {
  const user = c.get('user')
  const db = (c.env as { AUTH_DB: D1Database }).AUTH_DB
  const id = c.req.valid('param').id
  const row = await db
    .prepare('SELECT * FROM meal_logs WHERE id = ? AND userId = ?')
    .bind(id, user.id)
    .first<Record<string, unknown>>()
  if (!row) return c.json({ error: 'NOT_FOUND' }, 404)
  if (row.status === 'deleted') return c.json({ id, status: 'deleted' }, 200)
  const now = new Date().toISOString()
  await db
    .prepare('UPDATE meal_logs SET status = ?, updatedAt = ?, version = version + 1 WHERE id = ? AND userId = ?')
    .bind('deleted', now, id, user.id)
    .run()
  // Reverse intake
  const totals = JSON.parse(String(row.totals ?? '{}')) as {
    caloriesKcal?: number
    proteinG?: number
    carbsG?: number
    fatG?: number
  }
  await db
    .prepare(
      `UPDATE user_health_state SET currentIntakeKcal = COALESCE(currentIntakeKcal,0) - ?,
       currentIntakeProteinG = COALESCE(currentIntakeProteinG,0) - ?,
       currentIntakeCarbsG = COALESCE(currentIntakeCarbsG,0) - ?,
       currentIntakeFatG = COALESCE(currentIntakeFatG,0) - ?,
       updatedAt = ? WHERE userId = ?`,
    )
    .bind(
      totals.caloriesKcal ?? 0,
      totals.proteinG ?? 0,
      totals.carbsG ?? 0,
      totals.fatG ?? 0,
      now,
      user.id,
    )
    .run()
  await db
    .prepare(
      `INSERT INTO user_intake_events (id, userId, mealLogId, deltaKcal, deltaProteinG, deltaCarbsG, deltaFatG, occurredAt, createdAt)
       VALUES (?,?,?,?,?,?,?,?,?)`,
    )
    .bind(
      crypto.randomUUID(),
      user.id,
      id,
      -(totals.caloriesKcal ?? 0),
      -(totals.proteinG ?? 0),
      -(totals.carbsG ?? 0),
      -(totals.fatG ?? 0),
      String(row.occurredAt),
      now,
    )
    .run()
  return c.json({ id, status: 'deleted' }, 200)
})

