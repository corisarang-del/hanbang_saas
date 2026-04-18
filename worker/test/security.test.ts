import { Hono } from 'hono'
import { describe, expect, it, vi } from 'vitest'

vi.mock('agents', () => ({
  Agent: class {},
  callable: () => (target: unknown) => target,
  getAgentByName: vi.fn(),
}))
vi.mock('hono-agents', () => ({
  agentsMiddleware: () => async (_c: unknown, next: () => Promise<void>) => next(),
}))
vi.mock('../src/biz/agt/ops-agent', () => ({
  OpsAgent: class {},
}))

import { createApp } from '../src/index'
import { rateLimit } from '../src/com/rate-limit'

function createKvStore() {
  const store = new Map<string, string>()
  return {
    async get(key: string) {
      return store.get(key) ?? null
    },
    async put(key: string, value: string) {
      store.set(key, value)
    },
    async delete(key: string) {
      store.delete(key)
    },
    async list() {
      return { keys: [...store.keys()].map((name) => ({ name })) }
    },
  }
}

function createTestDb() {
  return {
    prepare(query: string) {
      return {
        bind(..._values: unknown[]) {
          return this
        },
        async first<T>() {
          if (query.includes('FROM site_settings')) {
            return {
              id: 1,
              brand: 'HanbangSaaS',
              hero_label: 'Cloudflare-native SaaS boilerplate',
              hero_title: 'Ship SaaS faster on Cloudflare.',
              hero_subtitle: 'Landing, admin, D1, Images, and AI Gateway in one runtime.',
              cta_primary: 'Open admin workspace',
              cta_secondary: 'Collect first lead',
              updated_at: new Date().toISOString(),
            } as T
          }
          if (query.includes('COUNT(*)')) {
            return { count: 0 } as T
          }
          return null
        },
        async all<T>() {
          return { results: [] as T[] }
        },
        async run() {
          return {}
        },
      }
    },
  }
}

function createEnv(overrides: Record<string, unknown> = {}) {
  return {
    DB: createTestDb(),
    ASSETS: { fetch },
    APP_KV: createKvStore(),
    APP_DOMAIN: 'example.com',
    ADMIN_DOMAIN: 'admin.example.com',
    ADMIN_ACCESS_MODE: 'off',
    ...overrides,
  }
}

describe('security hardening', () => {
  it('applies daily quota in addition to per-minute rate limiting', async () => {
    const app = new Hono<{ Bindings: ReturnType<typeof createEnv> }>()
    app.use('/limited', rateLimit({ maxRequests: 10, windowSeconds: 60, dailyMaxRequests: 2, keyPrefix: 'test-limit' }))
    app.get('/limited', (c) => c.json({ ok: true }))

    const env = createEnv()
    const headers = { 'cf-connecting-ip': '203.0.113.10' }

    expect((await app.request('http://localhost/limited', { headers }, env)).status).toBe(200)
    expect((await app.request('http://localhost/limited', { headers }, env)).status).toBe(200)

    const blocked = await app.request('http://localhost/limited', { headers }, env)
    expect(blocked.status).toBe(429)
    await expect(blocked.json()).resolves.toEqual({
      message: 'Daily request quota exceeded. Please try again tomorrow.',
    })
  })

  it('requires an explicit GitHub allowlist before OAuth can start', async () => {
    const app = createApp()
    const response = await app.request(
      'http://localhost/api/auth/github',
      undefined,
      createEnv({
        GITHUB_CLIENT_ID: 'client-id',
        GITHUB_CLIENT_SECRET: 'client-secret',
        ADMIN_JWT_SECRET: 'jwt-secret',
      }),
    )

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({
      message: 'GitHub OAuth is not configured. Set client credentials and an explicit allowlist first.',
    })
  })

  it('rejects oversized public lead payloads', async () => {
    const app = createApp()
    const response = await app.request(
      'http://localhost/api/public/leads',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          message: 'a'.repeat(2001),
        }),
      },
      createEnv(),
    )

    expect(response.status).toBe(400)
  })

  it('uses a non-__Host cookie name for local HTTP admin login', async () => {
    const app = createApp()
    const response = await app.request(
      'http://localhost/api/auth/login',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@example.com',
          password: 'password123',
        }),
      },
      createEnv({
        ADMIN_LOGIN_EMAIL: 'admin@example.com',
        ADMIN_LOGIN_PASSWORD: 'password123',
        ADMIN_JWT_SECRET: 'jwt-secret',
      }),
    )

    expect(response.status).toBe(200)
    const cookie = response.headers.get('set-cookie') ?? ''
    expect(cookie).toContain('hanbang_saas_admin=')
    expect(cookie).not.toContain('__Host-hanbang_saas_admin=')
  })

  it('hides upstream AI provider errors from clients', async () => {
    const originalFetch = globalThis.fetch
    const app = createApp()
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: { message: 'provider secret exploded' } }), {
        status: 500,
      })) as typeof fetch

    try {
      const response = await app.request(
        'http://localhost/api/admin/ai/copy',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            objective: 'Launch a SaaS boilerplate',
            audience: 'founders',
            tone: 'practical',
          }),
        },
        createEnv({
          AI_GATEWAY_ACCOUNT_ID: 'acc',
          AI_PROVIDER: 'workers-ai',
          AI_MODEL: '@cf/meta/llama-3.1-8b-instruct',
          AI_PROVIDER_API_KEY: 'token',
        }),
      )

      expect(response.status).toBe(503)
      await expect(response.json()).resolves.toEqual({
        message: 'AI copy generation is unavailable right now.',
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
