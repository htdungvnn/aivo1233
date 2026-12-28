import { swaggerUI } from '@hono/swagger-ui'
import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'

const app = new OpenAPIHono()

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

app.doc('/doc', {
  openapi: '3.1.0',
  info: {
    title: 'AIVO API',
    version: '1.0.0',
    description: 'API documentation for AIVO.',
  },
})

app.get('/ui', swaggerUI({ url: '/doc' }))

export default app
