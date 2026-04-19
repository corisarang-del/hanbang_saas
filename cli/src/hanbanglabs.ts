import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export type HanBanglabsMode = 'core' | 'none'

export interface HanBanglabsManifest {
  coreSkills: string[]
}

export interface HanBanglabsOptions {
  sourceRoot: string
  targetRoot: string
  mode: HanBanglabsMode
  installToCodex?: boolean
  codexHome?: string
  includeClaude?: boolean
}

export interface HanBanglabsCliOptions {
  mode: HanBanglabsMode
  installToCodex: boolean
  scaffoldOnly: boolean
  includeClaude: boolean
}

export interface HanBanglabsResult {
  vendoredSkills: string[]
  installedSkills: string[]
}

const HANBANGLABS_DIR = 'hanbanglabs'

export function parseHanBanglabsCliOptions(argv: string[]): HanBanglabsCliOptions {
  const flagIndex = argv.indexOf('--hanbanglabs')
  const rawMode = flagIndex >= 0 ? argv[flagIndex + 1] : 'core'
  const mode: HanBanglabsMode = rawMode === 'none' ? 'none' : 'core'
  return {
    includeClaude: argv.includes('--include-claude'),
    installToCodex: argv.includes('--install-hanbanglabs'),
    mode,
    scaffoldOnly: argv.includes('--scaffold-only'),
  }
}

export function applyHanBanglabsAddon(options: HanBanglabsOptions): HanBanglabsResult {
  if (options.mode === 'none') return { vendoredSkills: [], installedSkills: [] }

  const sourceBase = path.join(options.sourceRoot, HANBANGLABS_DIR)
  const targetBase = path.join(options.targetRoot, HANBANGLABS_DIR)
  const manifest = readManifest(sourceBase)
  const vendoredSkills = copyHanBanglabsBundle(sourceBase, targetBase, manifest.coreSkills)
  if (options.includeClaude) copyClaudeProfile(sourceBase, targetBase)
  const installedSkills = options.installToCodex
    ? installCoreSkills(targetBase, options.codexHome ?? path.join(os.homedir(), '.codex'), vendoredSkills)
    : []

  return { vendoredSkills, installedSkills }
}

function copyClaudeProfile(sourceBase: string, targetBase: string) {
  const sourceProfile = path.join(sourceBase, 'profiles', 'claude')
  if (!fs.existsSync(sourceProfile)) return
  copyDirectory(sourceProfile, path.join(targetBase, 'profiles', 'claude'))
}

function readManifest(sourceBase: string): HanBanglabsManifest {
  const manifestPath = path.join(sourceBase, 'manifest.json')
  const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as Partial<HanBanglabsManifest>
  if (!Array.isArray(parsed.coreSkills)) throw new Error('hanbanglabs manifest must define coreSkills')
  return { coreSkills: parsed.coreSkills }
}

function copyHanBanglabsBundle(sourceBase: string, targetBase: string, coreSkills: string[]): string[] {
  fs.mkdirSync(targetBase, { recursive: true })
  copyFileIfExists(path.join(sourceBase, 'README.md'), path.join(targetBase, 'README.md'))
  copyFileIfExists(path.join(sourceBase, 'manifest.json'), path.join(targetBase, 'manifest.json'))
  copyFileIfExists(path.join(sourceBase, 'install-codex-skills.cjs'), path.join(targetBase, 'install-codex-skills.cjs'))

  const copied: string[] = []
  for (const skill of coreSkills) {
    const sourceSkill = path.join(sourceBase, 'skills', skill)
    if (!fs.existsSync(sourceSkill)) continue
    copyDirectory(sourceSkill, path.join(targetBase, 'skills', skill))
    copied.push(skill)
  }
  return copied
}

function installCoreSkills(projectHanBanglabsDir: string, codexHome: string, skills: string[]): string[] {
  const installed: string[] = []
  for (const skill of skills) {
    const sourceSkill = path.join(projectHanBanglabsDir, 'skills', skill)
    if (!fs.existsSync(sourceSkill)) continue
    copyDirectory(sourceSkill, path.join(codexHome, 'skills', skill))
    installed.push(skill)
  }
  return installed
}

function copyFileIfExists(source: string, target: string) {
  if (!fs.existsSync(source)) return
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.copyFileSync(source, target)
}

function copyDirectory(source: string, target: string) {
  fs.mkdirSync(target, { recursive: true })
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue
    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)
    if (entry.isDirectory()) copyDirectory(sourcePath, targetPath)
    else fs.copyFileSync(sourcePath, targetPath)
  }
}
