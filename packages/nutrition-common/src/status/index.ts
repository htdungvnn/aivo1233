export type MealCardStatus = 'planned' | 'logged' | 'skipped'

export interface PlannedMealCardInput {
  skippedAt?: string
  linkedConfirmedLogCount: number
}

export function mealCardStatus(input: PlannedMealCardInput): MealCardStatus {
  if (input.linkedConfirmedLogCount > 0) return 'logged'
  if (input.skippedAt) return 'skipped'
  return 'planned'
}

export function clearSkipOnLog(skippedAt: string | undefined): undefined {
  return skippedAt ? undefined : undefined
}