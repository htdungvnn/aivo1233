export interface MacroTotals {
  caloriesKcal: number
  proteinG: number
  carbsG: number
  fatG: number
}

export interface DailySummaryInput {
  target: { caloriesKcal: number; proteinG: number; carbsG: number; fatG: number }
  confirmed: MacroTotals[]
}

export interface DailySummary {
  consumedKcal: number
  consumedProteinG: number
  consumedCarbsG: number
  consumedFatG: number
  remainingKcal: number
  progress: number | null
}

export function dailySummary(input: DailySummaryInput): DailySummary {
  const consumedKcal = input.confirmed.reduce((s, m) => s + m.caloriesKcal, 0)
  const consumedProteinG = input.confirmed.reduce((s, m) => s + m.proteinG, 0)
  const consumedCarbsG = input.confirmed.reduce((s, m) => s + m.carbsG, 0)
  const consumedFatG = input.confirmed.reduce((s, m) => s + m.fatG, 0)
  const remainingKcal = input.target.caloriesKcal - consumedKcal
  const progress =
    input.target.caloriesKcal > 0
      ? Math.min(Math.max(consumedKcal / input.target.caloriesKcal, 0), 1)
      : null
  return {
    consumedKcal,
    consumedProteinG,
    consumedCarbsG,
    consumedFatG,
    remainingKcal,
    progress,
  }
}

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active'

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

export interface HealthStateForTarget {
  age: number
  sex: 'male' | 'female'
  heightCm: number
  weightKg: number
  activityLevel: ActivityLevel
  goal: 'fat_loss' | 'maintenance' | 'muscle_gain'
}

export function mifflinStJeorBmr(s: HealthStateForTarget): number {
  const base = 10 * s.weightKg + 6.25 * s.heightCm - 5 * s.age
  return s.sex === 'male' ? base + 5 : base - 161
}

export function deriveTarget(s: HealthStateForTarget): {
  caloriesKcal: number
  proteinG: number
  carbsG: number
  fatG: number
} {
  const bmr = mifflinStJeorBmr(s)
  const tdee = bmr * ACTIVITY_FACTORS[s.activityLevel]
  const goalMultiplier =
    s.goal === 'fat_loss' ? 0.85 : s.goal === 'muscle_gain' ? 1.1 : 1.0
  let calories = tdee * goalMultiplier
  const floor = s.sex === 'male' ? 1500 : 1200
  if (calories < floor) calories = floor
  const proteinG = s.weightKg * 1.8
  const fatG = (calories * 0.25) / 9
  const proteinKcal = proteinG * 4
  const fatKcal = fatG * 9
  const carbsKcal = calories - proteinKcal - fatKcal
  const carbsG = Math.max(0, carbsKcal / 4)
  return {
    caloriesKcal: Math.round(calories),
    proteinG: Math.round(proteinG * 10) / 10,
    carbsG: Math.round(carbsG * 10) / 10,
    fatG: Math.round(fatG * 10) / 10,
  }
}

export function sumMealItems(items: { caloriesKcal: number; proteinG: number; carbsG: number; fatG: number }[]): {
  caloriesKcal: number
  proteinG: number
  carbsG: number
  fatG: number
} {
  return items.reduce(
    (acc, it) => ({
      caloriesKcal: acc.caloriesKcal + it.caloriesKcal,
      proteinG: Math.round((acc.proteinG + it.proteinG) * 10) / 10,
      carbsG: Math.round((acc.carbsG + it.carbsG) * 10) / 10,
      fatG: Math.round((acc.fatG + it.fatG) * 10) / 10,
    }),
    { caloriesKcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  )
}