import type { DatabaseSync } from 'node:sqlite'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('agents', () => ({ Agent: class {}, callable: () => (target: unknown) => target, getAgentByName: vi.fn() }))
vi.mock('hono-agents', () => ({ agentsMiddleware: () => async (_c: unknown, next: () => Promise<void>) => next() }))
vi.mock('../src/biz/agt/ops-agent', () => ({ OpsAgent: class {} }))

import { createApp } from '../src/index'
import { createMigratedDb, d1 } from './d1'

const ORIGIN = 'https://admin.example.com'
const EMAIL = 'founder@example.com'

describe('configured admin bootstrap', () => {
  let sqlite: DatabaseSync
  let env: Record<string, unknown>

  beforeEach(() => {
    sqlite = createMigratedDb()
    env = {
      DB: d1(sqlite),
      APP_KV: { get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({ keys: [] }) },
      ADMIN_ACCESS_MODE: 'hybrid',
      ADMIN_ALLOWED_EMAILS: EMAIL,
      ADMIN_LOGIN_EMAIL: EMAIL,
      ADMIN_LOGIN_PASSWORD: 'password123',
      ADMIN_JWT_SECRET: 'jwt-secret',
    }
  })

  const login = (password = 'password123') => createApp().request(`${ORIGIN}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password }),
  }, env)

  const listUsers = (cookie: string) => createApp().request(`${ORIGIN}/api/admin/users/1`, { headers: { cookie } }, env)

  it('ships_no_preset_admin_account', () => {
    expect(sqlite.prepare('SELECT * FROM admin_users').all()).toEqual([])
  })

  it('lets_the_configured_admin_use_admin_apis_after_login', async () => {
    const response = await login()
    expect(response.status).toBe(200)

    const users = await listUsers(response.headers.get('set-cookie')!.split(';')[0])
    expect(users.status).toBe(200)
    await expect(users.json()).resolves.toMatchObject({ email: EMAIL, role: 'super_admin', isActive: true })
  })

  it('does_not_create_an_admin_when_the_password_is_wrong', async () => {
    expect((await login('wrong-password')).status).toBe(401)
    expect(sqlite.prepare('SELECT * FROM admin_users').all()).toEqual([])
  })

  it('does_not_reactivate_a_disabled_admin', async () => {
    await login()
    sqlite.exec('UPDATE admin_users SET is_active = 0')
    const response = await login()
    expect((await listUsers(response.headers.get('set-cookie')!.split(';')[0])).status).toBe(401)
  })
})
