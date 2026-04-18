import { describe, expect, it } from 'vitest'
import { replaceScaffoldContent, resolveScaffoldSource, shouldCopyScaffoldFile } from '../../cli/src/scaffold-replace'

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

  it('excludes_boilerplate_only_records_and_cli_tests_from_generated_projects', () => {
    expect(shouldCopyScaffoldFile('worker/test/security.test.ts')).toBe(true)
    expect(shouldCopyScaffoldFile('memory.md')).toBe(false)
    expect(shouldCopyScaffoldFile('NEXT_SESSION_HANDOFF.md')).toBe(false)
    expect(shouldCopyScaffoldFile('개발일지/CLI scaffold 원본 경로 오류 수정.md')).toBe(false)
    expect(shouldCopyScaffoldFile('프롬프트/CLI 실행 중 worker dev vars 생성 실패 문의.md')).toBe(false)
    expect(shouldCopyScaffoldFile('worker/test/cli-replacement.test.ts')).toBe(false)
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
