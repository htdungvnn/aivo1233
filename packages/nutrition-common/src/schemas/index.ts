import { z } from 'zod'

export const ActivityLevelSchema = z.enum([
  'sedentary',
  'light',
  'moderate',
  'active',
  'very_active',
])

export const GoalSchema = z.enum(['fat_loss', 'maintenance', 'muscle_gain'])

export const LocaleSchema = z.enum(['vi', 'en'])

export const UserHealthStateSchema = z.object({
  userId: z.string().min(1),
  age: z.number().int().min(1).max(120).optional(),
  sex: z.enum(['male', 'female']).optional(),
  heightCm: z.number().positive().optional(),
  weightKg: z.number().positive().optional(),
  activityLevel: ActivityLevelSchema.optional(),
  goal: GoalSchema.optional(),
  dietaryPreferences: z.array(z.string()).default([]),
  allergies: z.array(z.string()).default([]),
  excludedFoods: z.array(z.string()).default([]),
  medicalConditions: z.array(z.string()).default([]),
  currentEnergyLevel: z.enum(['low', 'normal', 'high']).optional(),
  currentIntakeKcal: z.number().int().nonnegative().optional(),
  currentIntakeProteinG: z.number().nonnegative().optional(),
  currentIntakeCarbsG: z.number().nonnegative().optional(),
  currentIntakeFatG: z.number().nonnegative().optional(),
  lastMealOccurredAt: z.string().datetime().optional(),
  locale: LocaleSchema.default('vi'),
  region: z.string().default('VN'),
  updatedAt: z.string().datetime(),
})

export type UserHealthState = z.infer<typeof UserHealthStateSchema>

export const NutritionTargetSchema = z.object({
  userId: z.string().min(1),
  effectiveFromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  caloriesKcal: z.number().int().nonnegative(),
  proteinG: z.number().nonnegative(),
  carbsG: z.number().nonnegative(),
  fatG: z.number().nonnegative(),
  source: z.enum(['health_state_sync', 'user_entered', 'onboarding']),
  updatedAt: z.string().datetime(),
})

export type NutritionTarget = z.infer<typeof NutritionTargetSchema>

export const MealTypeSchema = z.enum([
  'breakfast',
  'lunch',
  'snack',
  'dinner',
  'other',
])

export const MealLogItemSchema = z.object({
  id: z.string().min(1),
  foodReferenceId: z.string().optional(),
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  grams: z.number().nonnegative().optional(),
  caloriesKcal: z.number().int().nonnegative(),
  proteinG: z.number().nonnegative(),
  carbsG: z.number().nonnegative(),
  fatG: z.number().nonnegative(),
  nutritionSource: z.enum([
    'label',
    'catalog',
    'ai_estimated',
    'user_entered',
    'd1_catalog',
  ]),
})

export type MealLogItem = z.infer<typeof MealLogItemSchema>

export const MealLogSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  plannedMealId: z.string().optional(),
  substituted: z.boolean().default(false),
  mealType: MealTypeSchema,
  occurredAt: z.string().datetime(),
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timezone: z.string().min(1),
  status: z.enum(['confirmed', 'deleted']),
  origin: z.enum(['manual', 'search', 'photo_ai']),
  items: z.array(MealLogItemSchema).min(1),
  totals: z.object({
    caloriesKcal: z.number().int().nonnegative(),
    proteinG: z.number().nonnegative(),
    carbsG: z.number().nonnegative(),
    fatG: z.number().nonnegative(),
  }),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  version: z.number().int().positive(),
})

export type MealLog = z.infer<typeof MealLogSchema>

export const PlannedMealSchema = z.object({
  id: z.string().min(1),
  planId: z.string().min(1),
  type: MealTypeSchema,
  scheduledLocalTime: z.string().regex(/^\d{2}:\d{2}$/),
  title: z.string().min(1),
  items: z.array(
    z.object({
      name: z.string().min(1),
      quantity: z.number().positive(),
      unit: z.string().min(1),
      caloriesKcal: z.number().int().nonnegative(),
      proteinG: z.number().nonnegative(),
      carbsG: z.number().nonnegative(),
      fatG: z.number().nonnegative(),
    }),
  ),
  origin: z.enum(['ai', 'user']),
  confirmationState: z.enum(['pending', 'confirmed', 'edited']),
  skippedAt: z.string().datetime().optional(),
})

export type PlannedMeal = z.infer<typeof PlannedMealSchema>

export const MealPlanStatusSchema = z.enum(['suggested', 'active', 'archived'])

export const MealPlanSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timezone: z.string().min(1),
  status: MealPlanStatusSchema,
  origin: z.enum(['ai', 'user']),
  modelId: z.string().optional(),
  promptVersion: z.string().optional(),
  version: z.number().int().positive(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type MealPlan = z.infer<typeof MealPlanSchema>
