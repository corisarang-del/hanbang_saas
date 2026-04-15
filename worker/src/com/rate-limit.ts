import type { Context } from 'hono'
import type { AppBindings } from './bindings'
import { jsonError } from './http'

type RateLimitOptions = {
  maxRequests: number
  windowSeconds: number
  dailyMaxRequests?: number
  keyPrefix?: string
}

export function rateLimit(opts: RateLimitOptions) {
  return async (c: Context<{ Bindings: AppBindings }>, next: () => Promise<void>) => {
    const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for') ?? 'unknown'
    const path = new URL(c.req.url).pathname
    const prefix = opts.keyPrefix ?? path
    const key = `rl:${prefix}:${ip}:${path}`
    const dayKey = opts.dailyMaxRequests
      ? `rlq:${prefix}:${ip}:${new Date().toISOString().slice(0, 10)}`
      : null

    if (!c.env.APP_KV) { await next(); return }

    try {
      const current = await c.env.APP_KV.get(key)
      const count = current ? Number(current) : 0
      const dailyCount = dayKey
        ? Number((await c.env.APP_KV.get(dayKey)) ?? '0')
        : 0

      if (count >= opts.maxRequests) {
        c.res = jsonError(c, 429, 'Too many requests. Please try again later.')
        return
      }

      if (opts.dailyMaxRequests && dailyCount >= opts.dailyMaxRequests) {
        c.res = jsonError(c, 429, 'Daily request quota exceeded. Please try again tomorrow.')
        return
      }

      await c.env.APP_KV.put(key, String(count + 1), { expirationTtl: opts.windowSeconds })
      if (dayKey) {
        const now = new Date()
        const tomorrow = new Date(now)
        tomorrow.setUTCHours(24, 0, 0, 0)
        const expirationTtl = Math.max(60, Math.ceil((tomorrow.getTime() - now.getTime()) / 1000))
        await c.env.APP_KV.put(dayKey, String(dailyCount + 1), { expirationTtl })
      }
    } catch {
      // KV 오류 시 요청 통과 (가용성 우선)
    }

    await next()
  }
}
