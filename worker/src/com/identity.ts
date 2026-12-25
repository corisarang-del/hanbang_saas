import type { Context } from 'hono'
import { verifyWithJwks } from 'hono/jwt'
import type { AppBindings } from './bindings'
import { readAdminSession } from '../biz/aut/service'

type AppContext = Context<{ Bindings: AppBindings }>

const accessEmails = new WeakMap<Request, Promise<string | null>>()

async function verifyAccessToken(c: AppContext) {
  const token = c.req.header('cf-access-jwt-assertion')
  const issuer = c.env.ACCESS_TEAM_DOMAIN?.trim().replace(/\/+$/, '')
  const audience = c.env.ACCESS_AUD?.trim()
  if (!token || !issuer || !audience) return null

  try {
    const payload = await verifyWithJwks(
      token,
      {
        jwks_uri: `${issuer}/cdn-cgi/access/certs`,
        allowedAlgorithms: ['RS256'],
        verification: { iss: issuer, aud: audience },
      },
      { cf: { cacheEverything: true, cacheTtl: 3600 } } as RequestInit,
    )
    // 서비스 토큰에는 email 이 없다.
    return typeof payload.email === 'string' && payload.email ? payload.email.toLowerCase() : null
  } catch (error) {
    // 오류 메시지에 토큰 원문이 들어 있을 수 있어 이름만 남긴다.
    console.warn('Cloudflare Access token rejected', error instanceof Error ? error.name : 'unknown')
    return null
  }
}

/** Cloudflare Access 가 서명한 토큰의 이메일. 서명·발급자·AUD 가 맞지 않거나 설정이 없으면 null. */
export function readAccessEmail(c: AppContext) {
  let email = accessEmails.get(c.req.raw)
  if (!email) {
    email = verifyAccessToken(c)
    accessEmails.set(c.req.raw, email)
  }
  return email
}

/** 인증 모드에 맞게 확인된 관리자 이메일. Access 와 세션이 모두 있으면 Access 를 쓴다. */
export async function readAdminEmail(c: AppContext) {
  const mode = c.env.ADMIN_ACCESS_MODE ?? 'hybrid'
  if (mode === 'cloudflare-access' || mode === 'hybrid') {
    const email = await readAccessEmail(c)
    if (email) return email
  }
  if (mode === 'session' || mode === 'hybrid') {
    return (await readAdminSession(c))?.email.toLowerCase() ?? null
  }
  return null
}
