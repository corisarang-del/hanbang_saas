import type { DatabaseSync } from 'node:sqlite'
import { sign } from 'hono/jwt'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('agents', () => ({ Agent: class {}, callable: () => (target: unknown) => target, getAgentByName: vi.fn() }))
vi.mock('hono-agents', () => ({ agentsMiddleware: () => async (_c: unknown, next: () => Promise<void>) => next() }))
vi.mock('../src/biz/agt/ops-agent', () => ({ OpsAgent: class {} }))

import { createApp } from '../src/index'
import { createMigratedDb, d1 } from './d1'

const ORIGIN = 'https://admin.example.com'
const TEAM = 'https://team.cloudflareaccess.com'
const AUD = 'app-aud'
const ROLES = ['super_admin', 'admin', 'editor', 'viewer']
const emailOf = (role: string) => `${role.replace('_', '-')}@example.com`

type KeyPair = { privateKey: JsonWebKey & { kid: string }; publicKey: JsonWebKey & { kid: string } }

async function createKeyPair(): Promise<KeyPair> {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  ) as CryptoKeyPair
  const jwk = async (key: CryptoKey) => ({ ...(await crypto.subtle.exportKey('jwk', key)) as JsonWebKey, kid: 'key-1' })
  return { privateKey: await jwk(pair.privateKey), publicKey: await jwk(pair.publicKey) }
}

describe('admin access', () => {
  let team: KeyPair
  let stranger: KeyPair
  let sqlite: DatabaseSync
  let env: Record<string, unknown>

  beforeAll(async () => {
    team = await createKeyPair()
    stranger = await createKeyPair()
  })

  beforeEach(() => {
    sqlite = createMigratedDb()
    for (const role of ROLES) {
      sqlite.prepare('INSERT INTO admin_users (email, name, role, created_at, updated_at) VALUES (?, ?, ?, datetime(), datetime())').run(emailOf(role), role, role)
    }
    env = {
      DB: d1(sqlite),
      ASSETS: { fetch: async () => new Response('ok') },
      APP_KV: { get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({ keys: [] }) },
      APP_DOMAIN: 'example.com',
      ADMIN_DOMAIN: 'admin.example.com',
      ADMIN_ACCESS_MODE: 'hybrid',
      ADMIN_JWT_SECRET: 'jwt-secret',
      ACCESS_TEAM_DOMAIN: TEAM,
      ACCESS_AUD: AUD,
    }
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('fetch', async (url: string) => {
      if (url !== `${TEAM}/cdn-cgi/access/certs`) throw new Error(`unexpected fetch: ${url}`)
      return Response.json({ keys: [team.publicKey] })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const request = (path: string, headers: Record<string, string>, method = 'GET', body?: unknown) =>
    createApp().request(`${ORIGIN}${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    }, env)

  const session = async (role: string) => ({
    cookie: `__Host-hanbang_saas_admin=${await sign({ email: emailOf(role), exp: Math.floor(Date.now() / 1000) + 600 }, 'jwt-secret', 'HS256')}`,
  })

  const accessToken = async (claims: Record<string, unknown> = {}, keys = team) => ({
    'cf-access-jwt-assertion': await sign(
      { iss: TEAM, aud: [AUD], email: emailOf('admin'), exp: Math.floor(Date.now() / 1000) + 600, ...claims },
      keys.privateKey,
      'RS256',
    ),
  })

  const idOf = (role: string) => (sqlite.prepare('SELECT id FROM admin_users WHERE email = ?').get(emailOf(role)) as { id: number }).id

  describe('cloudflare access', () => {
    it('ignores_the_plain_email_header', async () => {
      const headers = { 'cf-access-authenticated-user-email': emailOf('super_admin') }
      expect((await request('/api/admin/users', headers)).status).toBe(401)
      expect((await request('/agents/ops-agent/main', headers)).status).toBe(401)
    })

    it('accepts_a_signed_token_without_a_session', async () => {
      const headers = await accessToken()
      expect((await request('/api/admin/users', headers)).status).toBe(200)
      await expect((await request('/api/auth/me', headers)).json()).resolves.toEqual({ email: emailOf('admin') })
    })

    it('rejects_tokens_that_do_not_belong_to_this_application', async () => {
      const rejected = [
        await accessToken({}, stranger),
        await accessToken({ aud: ['other-app'] }),
        await accessToken({ iss: 'https://other.cloudflareaccess.com' }),
        await accessToken({ exp: Math.floor(Date.now() / 1000) - 10 }),
        await accessToken({ email: undefined, common_name: 'service-token' }),
        { 'cf-access-jwt-assertion': 'not-a-token' },
      ]
      for (const headers of rejected) {
        expect((await request('/api/admin/users', headers)).status).toBe(401)
      }
    })

    it('rejects_every_token_when_access_is_not_configured', async () => {
      env.ACCESS_AUD = ''
      expect((await request('/api/admin/users', await accessToken())).status).toBe(401)
    })

    it('still_applies_the_email_allowlist', async () => {
      env.ADMIN_ALLOWED_EMAILS = 'someone-else@example.com'
      expect((await request('/api/admin/users', await accessToken())).status).toBe(403)
    })

    it('does_not_use_a_session_in_access_only_mode', async () => {
      env.ADMIN_ACCESS_MODE = 'cloudflare-access'
      expect((await request('/api/admin/users', await session('admin'))).status).toBe(401)
    })
  })

  describe('agents', () => {
    it('requires_an_active_editor', async () => {
      expect((await request('/agents/ops-agent/main', await session('editor'))).status).toBe(200)
      expect((await request('/agents/ops-agent/main', await session('viewer'))).status).toBe(403)

      sqlite.prepare('UPDATE admin_users SET is_active = 0 WHERE email = ?').run(emailOf('editor'))
      expect((await request('/agents/ops-agent/main', await session('editor'))).status).toBe(401)
    })
  })

  describe('user management', () => {
    const newUser = (role: string) => ({ email: 'New.User@Example.com', name: 'New', role })

    it('blocks_an_admin_from_touching_super_admin', async () => {
      const headers = await session('admin')
      const target = `/api/admin/users/${idOf('super_admin')}`
      const before = sqlite.prepare('SELECT * FROM admin_users ORDER BY id').all()

      const responses = await Promise.all([
        request('/api/admin/users', headers, 'POST', newUser('super_admin')),
        request(`/api/admin/users/${idOf('admin')}`, headers, 'PUT', { name: 'Me', role: 'super_admin' }),
        request(target, headers, 'PUT', { name: 'Demoted', role: 'viewer' }),
        request(`${target}/toggle`, headers, 'PUT'),
        request(target, headers, 'DELETE'),
      ])

      expect(responses.map((response) => response.status)).toEqual([403, 403, 403, 403, 403])
      expect(sqlite.prepare('SELECT * FROM admin_users ORDER BY id').all()).toEqual(before)
    })

    it('lets_an_admin_manage_roles_up_to_admin', async () => {
      const headers = await session('admin')
      expect((await request('/api/admin/users', headers, 'POST', newUser('admin'))).status).toBe(201)
      expect((await request(`/api/admin/users/${idOf('viewer')}`, headers, 'PUT', { name: 'V', role: 'editor' })).status).toBe(200)
      expect((await request(`/api/admin/users/${idOf('editor')}`, headers, 'DELETE')).status).toBe(200)
      expect((await request('/api/admin/users/9999', headers, 'DELETE')).status).toBe(404)
    })

    it('lets_a_super_admin_create_a_super_admin_with_a_lower_case_email', async () => {
      expect((await request('/api/admin/users', await session('super_admin'), 'POST', newUser('super_admin'))).status).toBe(201)
      expect(sqlite.prepare("SELECT role FROM admin_users WHERE email = 'new.user@example.com'").get()).toMatchObject({ role: 'super_admin' })
    })
  })
})
