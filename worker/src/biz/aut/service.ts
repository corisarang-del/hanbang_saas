import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { sign, verify } from 'hono/jwt'
import type { AppBindings } from '../../com/bindings'

const COOKIE_NAME_SECURE = '__Host-hanbang_saas_admin'
const COOKIE_NAME_LOCAL = 'hanbang_saas_admin'
const STATE_COOKIE_SECURE = '__Host-hanbang_saas_oauth_state'
const STATE_COOKIE_LOCAL = 'hanbang_saas_oauth_state'

function cookieName(isSecure: boolean) {
  return isSecure ? COOKIE_NAME_SECURE : COOKIE_NAME_LOCAL
}
function stateCookieName(isSecure: boolean) {
  return isSecure ? STATE_COOKIE_SECURE : STATE_COOKIE_LOCAL
}

type SessionPayload = {
  email: string
  exp: number
}

function allowedGithubUsers(env: AppBindings) {
  return (env.GITHUB_ALLOWED_USERS ?? '')
    .split(',')
    .map((user) => user.trim().toLowerCase())
    .filter(Boolean)
}

export function loginConfigured(env: AppBindings) {
  return Boolean(env.ADMIN_LOGIN_EMAIL && env.ADMIN_LOGIN_PASSWORD && env.ADMIN_JWT_SECRET)
}

export async function issueAdminSession(c: Context<{ Bindings: AppBindings }>, email: string) {
  if (!c.env.ADMIN_JWT_SECRET) {
    throw new Error('ADMIN_JWT_SECRET is not configured')
  }

  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 12
  const token = await sign({ email, exp: expiresAt }, c.env.ADMIN_JWT_SECRET, 'HS256')
  const isSecure = new URL(c.req.url).protocol === 'https:'

  setCookie(c, cookieName(isSecure), token, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'Strict',
    path: '/',
    maxAge: 60 * 60 * 12,
  })
}

export function clearAdminSession(c: Context) {
  const isSecure = new URL(c.req.url).protocol === 'https:'
  deleteCookie(c, cookieName(isSecure), {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'Strict',
    path: '/',
  })
}

export async function readAdminSession(c: Context<{ Bindings: AppBindings }>) {
  const isSecure = new URL(c.req.url).protocol === 'https:'
  const token = getCookie(c, cookieName(isSecure))

  if (!token || !c.env.ADMIN_JWT_SECRET) {
    return null
  }

  try {
    const payload = (await verify(token, c.env.ADMIN_JWT_SECRET, 'HS256')) as SessionPayload
    return { email: payload.email }
  } catch {
    return null
  }
}

// H-2: 타이밍 안전 비밀번호 비교
export async function validateCredentials(env: AppBindings, email: string, password: string) {
  if (env.ADMIN_LOGIN_EMAIL !== email) return false

  const expected = new TextEncoder().encode(env.ADMIN_LOGIN_PASSWORD ?? '')
  const actual = new TextEncoder().encode(password)

  if (expected.byteLength !== actual.byteLength) return false

  const expectedBuf = await crypto.subtle.digest('SHA-256', expected)
  const actualBuf = await crypto.subtle.digest('SHA-256', actual)

  const a = new Uint8Array(expectedBuf)
  const b = new Uint8Array(actualBuf)
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a[i] ^ b[i]
  }
  return result === 0
}

export function githubConfigured(env: AppBindings) {
  return Boolean(
    env.GITHUB_CLIENT_ID
    && env.GITHUB_CLIENT_SECRET
    && env.ADMIN_JWT_SECRET
    && allowedGithubUsers(env).length > 0,
  )
}

// C-1: OAuth state 생성
export function generateOAuthState(c: Context) {
  const state = crypto.randomUUID()
  const isSecure = new URL(c.req.url).protocol === 'https:'
  setCookie(c, stateCookieName(isSecure), state, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'Lax',
    path: '/',
    maxAge: 600,
  })
  return state
}

// C-1: OAuth state 검증
export function verifyOAuthState(c: Context, queryState: string | undefined): boolean {
  if (!queryState) return false
  const isSecure = new URL(c.req.url).protocol === 'https:'
  const cookieState = getCookie(c, stateCookieName(isSecure))
  if (!cookieState) return false

  deleteCookie(c, stateCookieName(isSecure), {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'Lax',
    path: '/',
  })

  return cookieState === queryState
}

export function buildGithubAuthUrl(env: AppBindings, redirectUri: string, state: string) {
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID!,
    redirect_uri: redirectUri,
    scope: 'read:user user:email',
    state,
  })
  return `https://github.com/login/oauth/authorize?${params}`
}

export async function exchangeGithubCode(env: AppBindings, code: string, redirectUri: string) {
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
    }),
  })
  const data = (await res.json()) as { access_token?: string; error?: string }
  if (!data.access_token) throw new Error(data.error ?? 'GitHub token exchange failed')
  return data.access_token
}

export async function fetchGithubUser(accessToken: string) {
  const res = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${accessToken}`, 'User-Agent': 'HanbangSaaS', Accept: 'application/json' },
  })
  if (!res.ok) throw new Error('Failed to fetch GitHub user')
  const user = (await res.json()) as { login: string; email: string | null; avatar_url: string; name: string | null }

  if (!user.email) {
    const emailRes = await fetch('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${accessToken}`, 'User-Agent': 'HanbangSaaS', Accept: 'application/json' },
    })
    const emails = (await emailRes.json()) as Array<{ email: string; primary: boolean }>
    const primary = emails.find((e) => e.primary)
    if (primary) user.email = primary.email
  }

  return user
}

export function isAllowedGithubUser(env: AppBindings, login: string) {
  return allowedGithubUsers(env).includes(login.toLowerCase())
}
