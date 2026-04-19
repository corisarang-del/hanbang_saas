import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { applyHanBanglabsAddon, parseHanBanglabsCliOptions } from '../../cli/src/hanbanglabs'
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

  it('resolves_packaged_template_when_npm_package_contains_scaffold_source', () => {
    const packageRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'hanbang-cli-package-'))
    const bundleDir = path.join(packageRoot, 'dist')
    const templateDir = path.join(packageRoot, 'template')
    fs.mkdirSync(bundleDir, { recursive: true })
    fs.mkdirSync(templateDir, { recursive: true })

    expect(resolveScaffoldSource(bundleDir)).toBe(templateDir)
  })

  it('excludes_boilerplate_only_records_and_cli_tests_from_generated_projects', () => {
    expect(shouldCopyScaffoldFile('worker/test/security.test.ts')).toBe(true)
    expect(shouldCopyScaffoldFile('hanbanglabs/skills/socrates/SKILL.md')).toBe(false)
    expect(shouldCopyScaffoldFile('.claude/settings.json')).toBe(false)
    expect(shouldCopyScaffoldFile('.claude/commands/scaffold.md', { includeClaude: true })).toBe(true)
    expect(shouldCopyScaffoldFile('memory.md')).toBe(false)
    expect(shouldCopyScaffoldFile('NEXT_SESSION_HANDOFF.md')).toBe(false)
    expect(shouldCopyScaffoldFile('개발일지/CLI scaffold 원본 경로 오류 수정.md')).toBe(false)
    expect(shouldCopyScaffoldFile('프롬프트/CLI 실행 중 worker dev vars 생성 실패 문의.md')).toBe(false)
    expect(shouldCopyScaffoldFile('docs/개발일지/새 기능 구현.md')).toBe(false)
    expect(shouldCopyScaffoldFile('docs/프롬프트/새 기능 요청.md')).toBe(false)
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

  it('does_not_rewrite_custom_domains_twice_when_they_contain_example_dot_com', () => {
    const result = replaceScaffoldContent(
      'APP_DOMAIN=example.com\nADMIN_DOMAIN=admin.example.com\nSAAS_DOMAIN=app.example.com',
      {
        ...config,
        appDomain: 'monthlydate.example.com',
        adminDomain: 'admin.monthlydate.example.com',
      },
    )

    expect(result).toBe(
      'APP_DOMAIN=monthlydate.example.com\nADMIN_DOMAIN=admin.monthlydate.example.com\nSAAS_DOMAIN=app.monthlydate.example.com',
    )
  })
})

describe('HanBanglabs CLI add-on', () => {
  it('parses_hanbanglabs_cli_flags_with_core_as_the_default', () => {
    expect(parseHanBanglabsCliOptions([])).toEqual({
      includeClaude: false,
      installToCodex: false,
      mode: 'core',
      scaffoldOnly: false,
    })
    expect(parseHanBanglabsCliOptions(['--hanbanglabs', 'none', '--install-hanbanglabs', '--scaffold-only', '--include-claude'])).toEqual({
      includeClaude: true,
      installToCodex: true,
      mode: 'none',
      scaffoldOnly: true,
    })
  })

  it('declares_packaged_scaffold_template_for_npm_distribution', () => {
    const packageJson = JSON.parse(fs.readFileSync(path.resolve('../cli/package.json'), 'utf-8')) as {
      name: string
      version: string
      description: string
      files: string[]
      scripts: Record<string, string>
    }

    expect(packageJson.name).toBe('create-hanbang-saas')
    expect(packageJson.version).toBe('0.1.0')
    expect(packageJson.description).toContain('한방SaaS')
    expect(packageJson.files).toEqual(['dist', 'template'])
    expect(packageJson.scripts.prepack).toBe('node scripts/prepare-template.cjs')
    expect(packageJson.scripts.postpack).toBe('node scripts/clean-template.cjs')
    expect(fs.readFileSync(path.resolve('../cli/README.md'), 'utf-8')).toContain('create-hanbang-saas --scaffold-only')
  })

  it('documents_codex_default_and_other_computer_setup_in_readme', () => {
    const readme = fs.readFileSync(path.resolve('../README.md'), 'utf-8')

    expect(readme).toContain('기본 생성 결과는 Codex용 파일만 포함')
    expect(readme).toContain('create-hanbang-saas --include-claude')
    expect(readme).toContain('Node.js 20+')
    expect(readme).toContain('npm global bin')
    expect(readme).toContain('wrangler login')
    expect(readme).not.toContain('17-hanbanglabs-claude-profile-plan.md')
  })

  it('provides_beginner_publish_and_ai_news_site_guides', () => {
    const publishGuide = fs.readFileSync(path.resolve('../docs/18-create-hanbang-saas-publish-guide.md'), 'utf-8')
    const exampleGuide = fs.readFileSync(path.resolve('../docs/19-ai-news-board-example-guide.md'), 'utf-8')

    expect(publishGuide).toContain('npm view create-hanbang-saas version')
    expect(publishGuide).toContain('npm publish --access public')
    expect(publishGuide).toContain('npx wrangler login')
    expect(exampleGuide).toContain('AI 뉴스')
    expect(exampleGuide).toContain('아래 프롬프트 그대로 시작해줘')
    expect(exampleGuide).toContain('contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests')
  })

  it('provides_github_clone_based_step_by_step_product_build_guide', () => {
    const rootReadme = fs.readFileSync(path.resolve('../README.md'), 'utf-8')
    const quickStart = fs.readFileSync(path.resolve('../docs/00-quick-start.md'), 'utf-8')
    const completeGuide = fs.readFileSync(path.resolve('../docs/13-complete-usage-guide.md'), 'utf-8')
    const guide = fs.readFileSync(path.resolve('../docs/20-github-clone-to-production-guide.md'), 'utf-8')

    expect(rootReadme).toContain('GitHub clone부터 배포까지 13단계 가이드')
    expect(quickStart).toContain('GitHub clone부터 배포까지 13단계 가이드')
    expect(completeGuide).toContain('GitHub clone부터 배포까지 13단계 가이드')
    expect(guide).not.toContain('옥토워커스')
    expect(guide).not.toContain('Octoworkers')
    expect(guide).toContain('Step 0. 사전 준비')
    expect(guide).toContain('Step 14. 배포 후 확인 체크리스트')
    expect(guide).toContain('구현 전 필수 게이트')
    expect(guide).toContain('기획 없이 바로 구현')
    expect(guide).toContain('이후 기능 추가')
    expect(guide).toContain('node /Users/apple/Desktop/coding/tools/hanbang_saas/cli/dist/index.js --scaffold-only')
    expect(guide).toContain('조각어플은 같이 만날 약속을 잡고 함께 가는 오프라인 약속 웹앱이야')
    expect(guide).toContain('contracts.ts -> D1 migration -> worker biz module -> admin/landing UI -> tests')
    expect(guide).toContain('pnpm deploy:staging')
  })

  it('requires_socrates_planning_before_product_implementation', () => {
    const agentsGuide = fs.readFileSync(path.resolve('../AGENTS.md'), 'utf-8')
    const claudeGuide = fs.readFileSync(path.resolve('../CLAUDE.md'), 'utf-8')
    const planningGuide = fs.readFileSync(path.resolve('../docs/planning/README.md'), 'utf-8')
    const practicalGuide = fs.readFileSync(path.resolve('../guide.md'), 'utf-8')

    for (const guide of [agentsGuide, claudeGuide]) {
      expect(guide).toContain('구현 전 필수 게이트')
      expect(guide).toContain('docs/planning/00-project-brief.md')
      expect(guide).toContain('hanbanglabs/skills/socrates')
      expect(guide).toContain('doubt')
      expect(guide).toContain('screen-spec')
      expect(guide).toContain('tasks-generator')
      expect(guide).toContain('기획 없이 바로 구현')
    }
    expect(planningGuide).toContain('기획 산출물 없이 구현하지 않는다')
    expect(practicalGuide).toContain('Socrates 기획')
    expect(practicalGuide).toContain('구현 파일은 그 다음에 TDD로 수정한다')
  })

  it('provides_semiautomated_socrates_next_steps_after_scaffold', () => {
    const rootPackage = JSON.parse(fs.readFileSync(path.resolve('../package.json'), 'utf-8')) as {
      scripts: Record<string, string>
    }
    const nextSteps = fs.readFileSync(path.resolve('../docs/planning/NEXT_STEPS.md'), 'utf-8')
    const cliSource = fs.readFileSync(path.resolve('../cli/src/index.ts'), 'utf-8')
    const planStartOutput = execFileSync('node', [path.resolve('../scripts/plan-start.cjs')], {
      cwd: path.resolve('..'),
      encoding: 'utf-8',
    })

    expect(rootPackage.scripts['plan:start']).toBe('node scripts/plan-start.cjs')
    expect(nextSteps).toContain('pnpm plan:start')
    expect(nextSteps).toContain('socrates')
    expect(nextSteps).toContain('doubt')
    expect(nextSteps).toContain('screen-spec')
    expect(nextSteps).toContain('tasks-generator')
    expect(cliSource).toContain('pnpm plan:start')
    expect(planStartOutput).toContain('구현 전 필수 게이트')
    expect(planStartOutput).toContain('socrates')
    expect(planStartOutput).toContain('doubt')
    expect(planStartOutput).toContain('docs/planning/00-project-brief.md')
    expect(planStartOutput).toContain('screen-spec')
    expect(planStartOutput).toContain('tasks-generator')
    expect(planStartOutput.indexOf('socrates')).toBeLessThan(planStartOutput.indexOf('doubt'))
    expect(planStartOutput.indexOf('doubt')).toBeLessThan(planStartOutput.indexOf('screen-spec'))
  })

  it('keeps_claude_commands_synced_with_hanbanglabs_profile_commands', () => {
    for (const command of ['socrates', 'screen-spec', 'tasks-generator']) {
      const rootCommand = fs.readFileSync(path.resolve('../.claude/commands', `${command}.md`), 'utf-8')
      const profileCommand = fs.readFileSync(path.resolve('../hanbanglabs/profiles/claude/commands', `${command}.md`), 'utf-8')

      expect(rootCommand).toBe(profileCommand)
    }
  })

  it('declares_claude_profile_structure_for_future_hanbanglabs_profile', () => {
    const profileRoot = path.resolve('../hanbanglabs/profiles/claude')
    const manifest = JSON.parse(fs.readFileSync(path.join(profileRoot, 'manifest.json'), 'utf-8')) as {
      name: string
      description: string
      target: string
      commands: string[]
      agents: string[]
      skills: string[]
    }

    expect(manifest).toEqual({
      agents: ['code-reviewer', 'security-auditor'],
      commands: ['socrates', 'screen-spec', 'tasks-generator'],
      description: 'Claude Code profile for HanBangSaaS planning, implementation, and review workflows.',
      name: 'HanBanglabs Claude Profile',
      skills: ['hanbanglabs-claude-workflow'],
      target: 'claude-code',
    })
    expect(fs.existsSync(path.join(profileRoot, 'README.md'))).toBe(true)
    expect(fs.existsSync(path.join(profileRoot, 'skills', 'hanbanglabs-claude-workflow', 'SKILL.md'))).toBe(true)
  })

  it('vendors_only_core_skills_when_core_mode_is_enabled', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hanbanglabs-core-'))
    const sourceRoot = path.join(root, 'source')
    const targetRoot = path.join(root, 'target')
    createHanBanglabsFixture(sourceRoot)

    const result = applyHanBanglabsAddon({ sourceRoot, targetRoot, mode: 'core' })

    expect(result).toEqual({
      installedSkills: [],
      vendoredSkills: ['socrates', 'tasks-generator'],
    })
    expect(fs.existsSync(path.join(targetRoot, 'hanbanglabs', 'skills', 'socrates', 'SKILL.md'))).toBe(true)
    expect(fs.existsSync(path.join(targetRoot, 'hanbanglabs', 'skills', 'tasks-generator', 'SKILL.md'))).toBe(true)
    expect(fs.existsSync(path.join(targetRoot, 'hanbanglabs', 'skills', 'eureka', 'SKILL.md'))).toBe(false)
    expect(fs.existsSync(path.join(targetRoot, 'hanbanglabs', 'profiles', 'claude'))).toBe(false)
  })

  it('vendors_claude_profile_when_claude_files_are_requested', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hanbanglabs-claude-'))
    const sourceRoot = path.join(root, 'source')
    const targetRoot = path.join(root, 'target')
    createHanBanglabsFixture(sourceRoot)

    const result = applyHanBanglabsAddon({ sourceRoot, targetRoot, mode: 'core', includeClaude: true })

    expect(result).toEqual({
      installedSkills: [],
      vendoredSkills: ['socrates', 'tasks-generator'],
    })
    expect(fs.readFileSync(path.join(targetRoot, 'hanbanglabs', 'profiles', 'claude', 'manifest.json'), 'utf-8')).toContain('HanBanglabs Claude Profile')
  })

  it('skips_hanbanglabs_vendor_files_when_mode_is_none', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hanbanglabs-none-'))
    const sourceRoot = path.join(root, 'source')
    const targetRoot = path.join(root, 'target')
    createHanBanglabsFixture(sourceRoot)

    const result = applyHanBanglabsAddon({ sourceRoot, targetRoot, mode: 'none' })

    expect(result).toEqual({ installedSkills: [], vendoredSkills: [] })
    expect(fs.existsSync(path.join(targetRoot, 'hanbanglabs'))).toBe(false)
  })

  it('installs_vendored_core_skills_to_codex_home_when_requested', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hanbanglabs-install-'))
    const sourceRoot = path.join(root, 'source')
    const targetRoot = path.join(root, 'target')
    const codexHome = path.join(root, 'codex-home')
    createHanBanglabsFixture(sourceRoot)

    const result = applyHanBanglabsAddon({ sourceRoot, targetRoot, mode: 'core', installToCodex: true, codexHome })

    expect(result).toEqual({
      installedSkills: ['socrates', 'tasks-generator'],
      vendoredSkills: ['socrates', 'tasks-generator'],
    })
    expect(fs.readFileSync(path.join(codexHome, 'skills', 'socrates', 'SKILL.md'), 'utf-8')).toContain('socrates')
    expect(fs.existsSync(path.join(codexHome, 'skills', 'eureka', 'SKILL.md'))).toBe(false)
  })
})

function createHanBanglabsFixture(sourceRoot: string) {
  const base = path.join(sourceRoot, 'hanbanglabs')
  fs.mkdirSync(path.join(base, 'skills', 'socrates'), { recursive: true })
  fs.mkdirSync(path.join(base, 'skills', 'tasks-generator'), { recursive: true })
  fs.mkdirSync(path.join(base, 'skills', 'eureka'), { recursive: true })
  fs.writeFileSync(path.join(base, 'manifest.json'), JSON.stringify({ coreSkills: ['socrates', 'tasks-generator'] }, null, 2))
  fs.writeFileSync(path.join(base, 'README.md'), '# HanBanglabs\n')
  fs.writeFileSync(path.join(base, 'install-codex-skills.cjs'), 'module.exports = {}\n')
  fs.writeFileSync(path.join(base, 'skills', 'socrates', 'SKILL.md'), '# socrates\n')
  fs.writeFileSync(path.join(base, 'skills', 'tasks-generator', 'SKILL.md'), '# tasks-generator\n')
  fs.writeFileSync(path.join(base, 'skills', 'eureka', 'SKILL.md'), '# eureka\n')
  fs.mkdirSync(path.join(base, 'profiles', 'claude'), { recursive: true })
  fs.writeFileSync(path.join(base, 'profiles', 'claude', 'manifest.json'), JSON.stringify({ name: 'HanBanglabs Claude Profile' }, null, 2))
}
