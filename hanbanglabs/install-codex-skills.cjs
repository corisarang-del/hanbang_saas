#!/usr/bin/env node
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const root = __dirname
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf-8'))
const force = process.argv.includes('--force')
const codexHome = process.env.CODEX_HOME || path.join(os.homedir(), '.codex')
const targetRoot = path.join(codexHome, 'skills')

fs.mkdirSync(targetRoot, { recursive: true })

const copied = []
for (const skill of manifest.coreSkills) {
  const source = path.join(root, 'skills', skill)
  const target = path.join(targetRoot, skill)
  if (!fs.existsSync(source)) {
    console.warn(`skip missing skill: ${skill}`)
    continue
  }
  if (fs.existsSync(target) && !force) {
    console.warn(`skip existing skill: ${skill} (use --force to overwrite)`)
    continue
  }
  fs.rmSync(target, { recursive: true, force: true })
  copyDirectory(source, target)
  copied.push(skill)
}

console.log(`installed ${copied.length} HanBanglabs core skills to ${targetRoot}`)

function copyDirectory(source, target) {
  fs.mkdirSync(target, { recursive: true })
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue
    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)
    if (entry.isDirectory()) copyDirectory(sourcePath, targetPath)
    else fs.copyFileSync(sourcePath, targetPath)
  }
}
