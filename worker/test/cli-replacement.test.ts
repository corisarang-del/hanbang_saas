import { describe, expect, it } from 'vitest'
import { replaceScaffoldContent, resolveScaffoldSource } from '../../cli/src/scaffold-replace'

const config = {
  name: 'Acme SaaS',
  slug: 'acme-saas',
  scope: 'acme',
  appDomain: 'acme.io',
  adminDomain: 'console.acme.io',
  email: 'founder@acme.io',
  accountId: 'account-id',
  d1Id: 'production-d1-id',
  d1StagingId: 'staging-d1-id',
  imagesHash: 'images-hash',
}

describe('CLI scaffold replacement', () => {
  it('resolves_project_root_when_running_from_bundled_cli_dist', () => {
    const projectRoot = '/repo/hanbang-saas'
    const bundleDir = `${projectRoot}/cli/dist`

    expect(resolveScaffoldSource(bundleDir)).toBe(projectRoot)
  })

  it('preserves_package_scope_when_slug_and_scope_are_different', () => {
    const result = replaceScaffoldContent(
      '"@hanbang-saas/worker" imports @hanbang-saas/com from hanbang-saas',
      config,
    )

    expect(result).toBe('"@acme/worker" imports @acme/com from acme-saas')
  })

  it('uses_custom_admin_domain_when_it_differs_from_the_app_domain', () => {
    const result = replaceScaffoldContent(
      'APP_DOMAIN=example.com\nADMIN_DOMAIN=admin.example.com\nSAAS_DOMAIN=app.example.com',
      config,
    )

    expect(result).toBe('APP_DOMAIN=acme.io\nADMIN_DOMAIN=console.acme.io\nSAAS_DOMAIN=app.acme.io')
  })
})
