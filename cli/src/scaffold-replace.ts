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

export function resolveScaffoldSource(bundleDir: string): string {
  const parts = bundleDir.replace(/[\\/]+$/, '').split(/[\\/]/)
  const rootParts = parts.slice(0, -2)
  return rootParts.join('/') || '/'
}

export function replaceScaffoldContent(source: string, config: ScaffoldReplacementConfig): string {
  let result = source
  result = result.replace(/@hanbang-saas\//g, `@${config.scope}/`)
  result = result.replace(/admin\.example\.com/g, config.adminDomain)
  result = result.replace(/app\.example\.com/g, `app.${config.appDomain}`)
  result = result.replace(/example\.com/g, config.appDomain)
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
