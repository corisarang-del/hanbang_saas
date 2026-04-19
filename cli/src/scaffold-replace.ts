import fs from 'node:fs'
import path from 'node:path'

export interface ScaffoldReplacementConfig {
  name: string
  slug: string
  scope: string
  appDomain: string
  adminDomain: string
  email: string
  accountId: string
  d1Id: string
  d1StagingId: string
  imagesHash: string
}

export interface ScaffoldCopyOptions {
  includeClaude?: boolean
}

export function resolveScaffoldSource(bundleDir: string): string {
  const packageRoot = path.resolve(bundleDir, '..')
  const packagedTemplate = path.join(packageRoot, 'template')
  if (fs.existsSync(packagedTemplate)) return packagedTemplate

  return path.resolve(bundleDir, '..', '..')
}

export function shouldCopyScaffoldFile(relPath: string, options: ScaffoldCopyOptions = {}): boolean {
  const normalized = relPath.replace(/\\/g, '/')
  if (normalized === 'memory.md' || normalized === 'NEXT_SESSION_HANDOFF.md') return false
  if (normalized.startsWith('.claude/') && !options.includeClaude) return false
  if (normalized.startsWith('개발일지/') || normalized.startsWith('프롬프트/')) return false
  if (normalized.startsWith('docs/개발일지/') || normalized.startsWith('docs/프롬프트/')) return false
  if (normalized.startsWith('hanbanglabs/')) return false
  if (normalized === 'worker/test/cli-replacement.test.ts') return false
  return true
}

export function replaceScaffoldContent(source: string, config: ScaffoldReplacementConfig): string {
  let result = source
  const adminDomainPlaceholder = '__HANBANG_ADMIN_DOMAIN__'
  const appSubdomainPlaceholder = '__HANBANG_APP_SUBDOMAIN__'

  result = result.replace(/@hanbang-saas\//g, `@${config.scope}/`)
  result = result.replace(/admin\.example\.com/g, adminDomainPlaceholder)
  result = result.replace(/app\.example\.com/g, appSubdomainPlaceholder)
  result = result.replace(/example\.com/g, config.appDomain)
  result = result.replaceAll(adminDomainPlaceholder, config.adminDomain)
  result = result.replaceAll(appSubdomainPlaceholder, `app.${config.appDomain}`)
  if (config.accountId) result = result.replace(/REPLACE_WITH_ACCOUNT_ID/g, config.accountId)
  if (config.d1Id) result = result.replace(/REPLACE_WITH_D1_DATABASE_ID/g, config.d1Id)
  if (config.d1StagingId) result = result.replace(/REPLACE_WITH_STAGING_D1_DATABASE_ID/g, config.d1StagingId)
  if (config.imagesHash) {
    result = result.replace(/REPLACE_WITH_IMAGES_DELIVERY_HASH/g, config.imagesHash)
    result = result.replace(/REPLACE_WITH_STAGING_IMAGES_DELIVERY_HASH/g, config.imagesHash)
  }
  if (config.email) result = result.replace(/founder@example\.com/g, config.email)
  result = result.replace(/한방SaaS/g, config.name)
  result = result.replace(/HanbangSaaS/g, config.name)
  result = result.replace(/hanbang-saas/g, config.slug)
  return result
}
