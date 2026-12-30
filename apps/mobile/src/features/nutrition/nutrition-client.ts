import { AIVO_URLS } from '@aivo/auth-common'

const baseURL = process.env.EXPO_PUBLIC_AUTH_API_URL ?? AIVO_URLS.api

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseURL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    credentials: 'include',
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { message?: string }).message ?? `HTTP ${res.status}`)
  }
  return (await res.json()) as T
}

export interface DaySummary {
  date: string
  target: { caloriesKcal: number; proteinG: number; carbsG: number; fatG: number } | null
  summary: {
    consumedKcal: number
    consumedProteinG: number
    consumedCarbsG: number
    consumedFatG: number
    remainingKcal: number | null
    progress: number | null
  }
  logs: Array<{ id: string; mealType: string; totals: string; items: string }>
  plans: unknown[]
  plannedMeals: unknown[]
}

export const nutritionClient = {
  getDay: (date: string) => request<DaySummary>(`/api/v1/nutrition/day?date=${date}`),
  getUserState: () => request<{ healthState: unknown; target: unknown; setupRequired: boolean }>(`/api/v1/nutrition/user-state`),
  putUserState: (body: unknown) =>
    request<{ healthState: unknown }>(`/api/v1/nutrition/user-state`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  createLog: (body: unknown, idempotencyKey: string) =>
    request<{ id: string; totals: { caloriesKcal: number; proteinG: number; carbsG: number; fatG: number } }>(
      `/api/v1/nutrition/logs`,
      {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Idempotency-Key': idempotencyKey },
      },
    ),
}
