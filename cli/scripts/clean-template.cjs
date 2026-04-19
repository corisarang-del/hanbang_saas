#!/usr/bin/env node

const fs = require('node:fs')
const path = require('node:path')

const templateRoot = path.resolve(__dirname, '..', 'template')

fs.rmSync(templateRoot, { recursive: true, force: true })
console.log(`cleaned scaffold template at ${templateRoot}`)
