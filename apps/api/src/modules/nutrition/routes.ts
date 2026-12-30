import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import { requireAuth } from './index'

export const nutrition = new OpenAPIHono()

const HealthSchema = z.object({ ok: z.boolean() }).openapi('NutritionHealth')

const healthRoute = createRoute({
  method: 'get',
  path: '/health',
  tags: ['Nutrition'],
  summary: 'Nutrition module health check',
  responses: {
    200: {
      description: 'OK',
      content: { 'application/json': { schema: HealthSchema } },
    },
  },
})

nutrition.openapi(healthRoute, (c) => c.json({ ok: true }))
