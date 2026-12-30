import { swaggerUI } from '@hono/swagger-ui'
import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'

import { auth, requireAuth } from './modules/auth'
import { nutrition } from './modules/nutrition/routes'

const app = new OpenAPIHono()

// Mount Better Auth before any catch-all route. Handles /api/auth/* including
// sign-in/social, email-otp, get-session, and sign-out.
app.all('/api/auth/*', (c) => auth.handler(c.req.raw))

const HelloSchema = z
  .object({
    message: z.string().openapi({ example: 'Hello Hono!' }),
  })
  .openapi('HelloResponse')

const rootRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Root'],
  summary: 'Health check',
  responses: {
    200: {
      description: 'API is running',
      content: {
        'application/json': {
          schema: HelloSchema,
        },
      },
    },
  },
})

app.openapi(rootRoute, (c) => {
  return c.json({ message: 'Hello Hono!' })
})

const meRoute = createRoute({
  method: 'get',
  path: '/api/me',
  tags: ['Auth'],
  summary: 'Get the authenticated user',
  middleware: [requireAuth],
  responses: {
    200: {
      description: 'Authenticated user',
      content: {
        'application/json': {
          schema: z.object({ id: z.string(), email: z.string() }).openapi('User'),
        },
      },
    },
    401: { description: 'Unauthorized' },
  },
})

app.openapi(meRoute, (c) => {
  const user = c.get('user')
  return c.json({ id: user.id, email: user.email })
})

app.doc('/doc', {
  openapi: '3.1.0',
  info: {
    title: 'AIVO API',
    version: '1.0.0',
    description: 'API documentation for AIVO.',
  },
})

import { coach } from './modules/coach'

app.route('/api/v1/coach', coach)

app.get('/ui', swaggerUI({ url: '/doc' }))

export default app
