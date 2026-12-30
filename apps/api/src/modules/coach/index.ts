import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import { requireAuth } from '../auth'

export const coach = new OpenAPIHono()
coach.use('*', requireAuth)

function db(c: any) { return (c.env as { AUTH_DB: D1Database }).AUTH_DB }

// Create or resume session
const createSessionRoute = createRoute({
  method: 'post',
  path: '/sessions',
  tags: ['Coach'],
  summary: 'Create or resume a workout session (idempotent by clientSessionKey)',
  middleware: [requireAuth],
  request: { body: { content: { 'application/json': { schema: z.object({
    clientSessionKey: z.string().min(1),
    workoutPlanId: z.string().optional(),
    exercises: z.array(z.object({
      exerciseId: z.string().min(1),
      targetSets: z.number().int().positive(),
      targetReps: z.number().int().positive(),
    })).min(1),
  }) } } } },
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: z.any() } } }, 401: { description: 'Unauthorized' } },
})

coach.openapi(createSessionRoute, async (c) => {
  const user = c.get('user')
  const database = db(c)
  const body = c.req.valid('json')
  const existing = await database.prepare('SELECT id FROM workout_sessions WHERE userId = ? AND clientSessionKey = ?').bind(user.id, body.clientSessionKey).first<{ id: string }>()
  if (existing) {
    return c.json({ sessionId: existing.id, resumed: true }, 200)
  }
  const sessionId = crypto.randomUUID()
  const now = new Date().toISOString()
  await database.prepare('INSERT INTO workout_sessions (id, userId, workoutPlanId, status, startedAt, elapsedActiveMs, clientSessionKey, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(sessionId, user.id, body.workoutPlanId ?? null, 'preparing', now, 0, body.clientSessionKey, now, now).run()
  for (let i = 0; i < body.exercises.length; i++) {
    const ex = body.exercises[i]
    const exId = crypto.randomUUID()
    await database.prepare('INSERT INTO workout_exercises (id, sessionId, exerciseId, orderIndex, targetSets, status) VALUES (?,?,?,?,?,?)')
      .bind(exId, sessionId, ex.exerciseId, i, ex.targetSets, 'pending').run()
    for (let s = 0; s < ex.targetSets; s++) {
      await database.prepare('INSERT INTO workout_sets (id, workoutExerciseId, setIndex, targetReps, status, startedAt) VALUES (?,?,?,?,?,?)')
        .bind(crypto.randomUUID(), exId, s, ex.targetReps, 'pending', now).run()
    }
  }
  return c.json({ sessionId, resumed: false }, 200)
})

// Get session
const getSessionRoute = createRoute({
  method: 'get',
  path: '/sessions/:id',
  tags: ['Coach'],
  summary: 'Get session with exercises, sets, counts',
  middleware: [requireAuth],
  request: { params: z.object({ id: z.string() }) },
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: z.any() } } }, 401: { description: 'Unauthorized' }, 404: { description: 'Not found' } },
})

coach.openapi(getSessionRoute, async (c) => {
  const user = c.get('user')
  const database = db(c)
  const id = c.req.valid('param').id
  const session = await database.prepare('SELECT * FROM workout_sessions WHERE id = ? AND userId = ?').bind(id, user.id).first()
  if (!session) return c.json({ error: 'NOT_FOUND' }, 404)
  const exercises = await database.prepare('SELECT * FROM workout_exercises WHERE sessionId = ? ORDER BY orderIndex').bind(id).all()
  const exRows = (exercises.results ?? []) as any[]
  const outExercises = []
  for (const ex of exRows) {
    const sets = await database.prepare('SELECT * FROM workout_sets WHERE workoutExerciseId = ? ORDER BY setIndex').bind(ex.id).all()
    const setRows = (sets.results ?? []) as any[]
    const enrichedSets = []
    for (const s of setRows) {
      const reps = await database.prepare('SELECT COUNT(*) as n FROM workout_rep_events WHERE setId = ? AND accepted = 1').bind(s.id).first<{ n: number }>()
      enrichedSets.push({ ...s, repCount: reps?.n ?? 0 })
    }
    outExercises.push({ ...ex, sets: enrichedSets })
  }
  return c.json({ session, exercises: outExercises }, 200)
})

// Append events (idempotent)
const eventsRoute = createRoute({
  method: 'post',
  path: '/sessions/:id/events',
  tags: ['Coach'],
  summary: 'Append rep/set/pause/resume/mode/correction events idempotently',
  middleware: [requireAuth],
  request: { params: z.object({ id: z.string() }), body: { content: { 'application/json': { schema: z.object({
    eventId: z.string().min(1),
    type: z.string().min(1),
    setId: z.string().optional(),
    occurredAt: z.string().datetime(),
    source: z.enum(['pose','manual']).optional(),
    confidence: z.number().min(0).max(1).optional(),
    payload: z.record(z.string(), z.unknown()).optional(),
  }) } } } },
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: z.any() } } }, 400: { description: 'Bad request' }, 401: { description: 'Unauthorized' }, 404: { description: 'Not found' } },
})

coach.openapi(eventsRoute, async (c) => {
  const user = c.get('user')
  const database = db(c)
  const sessionId = c.req.valid('param').id
  const session = await database.prepare('SELECT status FROM workout_sessions WHERE id = ? AND userId = ?').bind(sessionId, user.id).first<{ status: string }>()
  if (!session) return c.json({ error: 'NOT_FOUND' }, 404)
  if (session.status === 'completed' || session.status === 'discarded') return c.json({ error: 'TERMINAL_SESSION' }, 400)
  const body = c.req.valid('json')
  // idempotency by eventId in rep events or feedback? Use rep_events.id for rep.completed
  if (body.type === 'rep.completed' && body.setId) {
    const existing = await database.prepare('SELECT id FROM workout_rep_events WHERE id = ?').bind(body.eventId).first()
    if (existing) return c.json({ accepted: true, duplicate: true }, 200)
    await database.prepare('INSERT INTO workout_rep_events (id, setId, source, occurredAt, accepted, confidence) VALUES (?,?,?,?,?,?)')
      .bind(body.eventId, body.setId, body.source ?? 'manual', body.occurredAt, 1, body.confidence ?? null).run()
    return c.json({ accepted: true, duplicate: false }, 200)
  }
  if (body.type === 'session.paused' || body.type === 'session.resumed') {
    const newStatus = body.type === 'session.paused' ? 'paused' : 'active'
    const now = new Date().toISOString()
    await database.prepare('UPDATE workout_sessions SET status = ?, updatedAt = ? WHERE id = ?').bind(newStatus, now, sessionId).run()
    return c.json({ ok: true }, 200)
  }
  if (body.type === 'mode.changed') {
    return c.json({ ok: true }, 200)
  }
  return c.json({ ok: true }, 200)
})

// Finish
const finishRoute = createRoute({
  method: 'post',
  path: '/sessions/:id/finish',
  tags: ['Coach'],
  summary: 'Finalize session',
  middleware: [requireAuth],
  request: { params: z.object({ id: z.string() }) },
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: z.any() } } }, 400: { description: 'Bad request' }, 401: { description: 'Unauthorized' }, 404: { description: 'Not found' } },
})
coach.openapi(finishRoute, async (c) => {
  const user = c.get('user')
  const database = db(c)
  const id = c.req.valid('param').id
  const session = await database.prepare('SELECT status FROM workout_sessions WHERE id = ? AND userId = ?').bind(id, user.id).first<{ status: string }>()
  if (!session) return c.json({ error: 'NOT_FOUND' }, 404)
  if (session.status === 'completed' || session.status === 'discarded') return c.json({ error: 'TERMINAL_SESSION' }, 400)
  const now = new Date().toISOString()
  await database.prepare('UPDATE workout_sessions SET status = ?, endedAt = ?, updatedAt = ? WHERE id = ?').bind('completed', now, now, id).run()
  return c.json({ status: 'completed' }, 200)
})

// Discard
const discardRoute = createRoute({
  method: 'post',
  path: '/sessions/:id/discard',
  tags: ['Coach'],
  summary: 'Discard session',
  middleware: [requireAuth],
  request: { params: z.object({ id: z.string() }) },
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: z.any() } } }, 401: { description: 'Unauthorized' }, 404: { description: 'Not found' } },
})
coach.openapi(discardRoute, async (c) => {
  const user = c.get('user')
  const database = db(c)
  const id = c.req.valid('param').id
  const session = await database.prepare('SELECT status FROM workout_sessions WHERE id = ? AND userId = ?').bind(id, user.id).first()
  if (!session) return c.json({ error: 'NOT_FOUND' }, 404)
  const now = new Date().toISOString()
  await database.prepare('UPDATE workout_sessions SET status = ?, endedAt = ?, updatedAt = ? WHERE id = ?').bind('discarded', now, now, id).run()
  return c.json({ status: 'discarded' }, 200)
})

// Pose config
const poseConfigRoute = createRoute({
  method: 'get',
  path: '/exercises/:id/pose-config',
  tags: ['Coach'],
  summary: 'Versioned exercise pose config',
  middleware: [requireAuth],
  request: { params: z.object({ id: z.string() }) },
  responses: { 200: { description: 'OK', content: { 'application/json': { schema: z.any() } } } },
})
coach.openapi(poseConfigRoute, async (c) => {
  const database = db(c)
  const id = c.req.valid('param').id
  const row = await database.prepare('SELECT * FROM exercise_pose_configs WHERE exerciseId = ?').bind(id).first()
  return c.json(row ?? { exerciseId: id, stateMachineVersion: 'v1', cueRulesVersion: 'v1' }, 200)
})