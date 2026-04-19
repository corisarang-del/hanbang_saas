#!/usr/bin/env node

const fs = require('node:fs')
const path = require('node:path')

const cliRoot = path.resolve(__dirname, '..')
const projectRoot = path.resolve(cliRoot, '..')
const templateRoot = path.join(cliRoot, 'template')

const skipDirs = new Set([
  '.git',
  '.wrangler',
  '.wrangler-dry',
  '.wrangler-dry-staging',
  'coverage',
  'dist',
  'node_modules',
])

const skipRootDirs = new Set([
  'cli',
  '개발일지',
  '프롬프트',
])

const skipFiles = new Set([
  'memory.md',
  'NEXT_SESSION_HANDOFF.md',
  'pnpm-lock.yaml',
  'worker/pnpm-lock.yaml',
  'worker/test/cli-replacement.test.ts',
])

function shouldSkip(relPath, entry) {
  const normalized = relPath.split(path.sep).join('/')
  const parts = normalized.split('/')
  if (parts.length === 1 && entry.isDirectory() && skipRootDirs.has(parts[0])) return true
  if (entry.isDirectory() && (normalized === 'docs/개발일지' || normalized === 'docs/프롬프트')) return true
  if (parts.some((part) => skipDirs.has(part))) return true
  if (normalized.startsWith('worker/public/')) return true
  if (skipFiles.has(normalized)) return true
  return false
}

function copyDirectory(source, target, base = '') {
  fs.mkdirSync(target, { recursive: true })
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue
    const relPath = path.join(base, entry.name)
    if (shouldSkip(relPath, entry)) continue

    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)
    if (entry.isDirectory()) copyDirectory(sourcePath, targetPath, relPath)
    else {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true })
      fs.copyFileSync(sourcePath, targetPath)
    }
  }
}

fs.rmSync(templateRoot, { recursive: true, force: true })
copyDirectory(projectRoot, templateRoot)

console.log(`prepared scaffold template at ${templateRoot}`)
