import { z } from 'zod'

export const SessionStatusSchema = z.enum(['idle', 'preparing', 'active', 'paused', 'completed', 'discarded'])
export type SessionStatus = z.infer<typeof SessionStatusSchema>

export const TrackingModeSchema = z.enum(['camera', 'manual'])
export type TrackingMode = z.infer<typeof TrackingModeSchema>

export const TrackingStatusSchema = z.enum(['initializing', 'calibrating', 'tracking', 'lost', 'unavailable'])
export type TrackingStatus = z.infer<typeof TrackingStatusSchema>

export const RepSourceSchema = z.enum(['pose', 'manual'])
export type RepSource = z.infer<typeof RepSourceSchema>

export const FormSeveritySchema = z.enum(['positive', 'tip', 'warning'])
export type FormSeverity = z.infer<typeof FormSeveritySchema>

export const CoachRuntimeStateSchema = z.object({
  sessionId: z.string().min(1),
  status: SessionStatusSchema,
  mode: TrackingModeSchema,
  trackingStatus: TrackingStatusSchema,
  exerciseId: z.string().min(1),
  exerciseIndex: z.number().int().nonnegative(),
  setIndex: z.number().int().nonnegative(),
  setCount: z.number().int().positive(),
  repCount: z.number().int().nonnegative(),
  targetReps: z.number().int().positive(),
  cameraFacing: z.enum(['user', 'environment']),
  voiceEnabled: z.boolean(),
  elapsedActiveMs: z.number().int().nonnegative(),
  latestFeedback: z
    .object({
      code: z.string().min(1),
      message: z.string().min(1),
      severity: FormSeveritySchema,
      confidence: z.number().min(0).max(1),
    })
    .optional(),
})
export type CoachRuntimeState = z.infer<typeof CoachRuntimeStateSchema>

export const WorkoutRepEventSchema = z.object({
  id: z.string().min(1),
  setId: z.string().min(1),
  source: RepSourceSchema,
  occurredAt: z.string().datetime(),
  accepted: z.boolean(),
  correctionOf: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
  metricsSummary: z.record(z.string(), z.unknown()).optional(),
})
export type WorkoutRepEvent = z.infer<typeof WorkoutRepEventSchema>

export const RepCompletedEventPayloadSchema = z.object({
  eventId: z.string().min(1),
  type: z.literal('rep.completed'),
  setId: z.string().min(1),
  occurredAt: z.string().datetime(),
  source: RepSourceSchema,
  confidence: z.number().min(0).max(1).optional(),
  evaluatorVersion: z.string().min(1).optional(),
})
export type RepCompletedEventPayload = z.infer<typeof RepCompletedEventPayloadSchema>