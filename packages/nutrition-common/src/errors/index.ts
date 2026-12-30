export const NUTRITION_ERROR_CODES = [
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'CONFLICT',
  'AI_UNAVAILABLE',
  'ANALYSIS_FAILED',
  'RATE_LIMITED',
  'SETUP_REQUIRED',
] as const

export type NutritionErrorCode = (typeof NUTRITION_ERROR_CODES)[number]

export interface NutritionError {
  code: NutritionErrorCode
  message: string
  details?: unknown
}
