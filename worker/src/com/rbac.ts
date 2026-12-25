import type { Context } from 'hono'
import type { AppBindings } from './bindings'
import { jsonError } from './http'
import { readAdminEmail } from './identity'

export type Role = 'super_admin' | 'admin' | 'editor' | 'viewer'

const ROLE_LEVEL: Record<Role, number> = {
  super_admin: 4,
  admin: 3,
  editor: 2,
  viewer: 1,
}

async function getUserRole(c: Context<{ Bindings: AppBindings }>): Promise<Role | null> {
  const email = await readAdminEmail(c)
  if (!email) return null

  const row = await c.env.DB.prepare('SELECT role, is_active FROM admin_users WHERE email = ?')
    .bind(email)
    .first<{ role: string; is_active: number }>()

  if (!row || row.is_active !== 1) return null
  return (row.role as Role) ?? 'viewer'
}

function isRoleCheckSkipped(c: Context<{ Bindings: AppBindings }>) {
  const host = new URL(c.req.url).hostname
  return c.env.ADMIN_ACCESS_MODE === 'off' || host === 'localhost' || host === '127.0.0.1'
}

/** 요청한 관리자가 해당 역할의 계정을 만들거나 바꿀 수 있는지. 자기보다 높은 역할은 다룰 수 없다. */
export async function canManageRole(c: Context<{ Bindings: AppBindings }>, role: string) {
  if (isRoleCheckSkipped(c)) return true
  const actorRole = await getUserRole(c)
  return actorRole !== null && ROLE_LEVEL[actorRole] >= (ROLE_LEVEL[role as Role] ?? 0)
}

export function requireRole(minRole: Role) {
  return async (c: Context<{ Bindings: AppBindings }>, next: () => Promise<void>) => {
    if (isRoleCheckSkipped(c)) { await next(); return }

    const role = await getUserRole(c)

    if (!role) {
      c.res = jsonError(c, 401, 'Authentication required')
      return
    }

    const userLevel = ROLE_LEVEL[role] ?? 0
    const requiredLevel = ROLE_LEVEL[minRole] ?? 0

    if (userLevel < requiredLevel) {
      c.res = jsonError(c, 403, `Requires ${minRole} role or higher`)
      return
    }

    await next()
  }
}
