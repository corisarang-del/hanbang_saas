#!/usr/bin/env node

const fs = require('node:fs')
const path = require('node:path')

const root = process.cwd()
const packagePath = path.join(root, 'package.json')
const briefPath = path.join(root, 'docs', 'planning', '00-project-brief.md')

function readProjectName() {
  try {
    const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf-8'))
    return pkg.name || path.basename(root)
  } catch {
    return path.basename(root)
  }
}

const projectName = readProjectName()
const hasBrief = fs.existsSync(briefPath)

console.log(`# ${projectName} planning start`)
console.log('')
console.log('구현 전 필수 게이트')
console.log('')
console.log('- apps/, worker/, packages/, worker/migrations/ 구현 파일을 아직 수정하지 마.')
console.log('- Socrates 질문, 기획 문서 생성, Doubt 검증이 먼저다.')
console.log('- 기획 없이 바로 구현하려면 사용자가 명시적으로 그렇게 말해야 한다.')
console.log('')
console.log('Codex에 아래 프롬프트를 그대로 입력해.')
console.log('')
console.log('```text')
console.log('hanbanglabs/skills/socrates 흐름으로 이 프로젝트를 기획해줘.')
console.log('')
console.log(`프로젝트는 ${projectName}이고, 한방SaaS 구조를 유지한다.`)
console.log('코드는 아직 구현하지 말고 Socrates 질문을 먼저 진행해줘.')
console.log('답변이 충분히 쌓이면 docs/planning/01-prd.md부터 09-personas.md까지 생성해줘.')
console.log('그 다음 hanbanglabs/skills/doubt 흐름으로 기획 전제, 개인정보, 보안, 비즈니스 리스크를 검증해줘.')
console.log('doubt 검증 이후에는 기존 방식대로 screen-spec으로 specs/domain/resources.yaml과 specs/screens/*.yaml을 만들고, tasks-generator로 TDD 구현 태스크를 만들어줘.')
console.log('')
console.log(`현재 브리프 파일: ${hasBrief ? 'docs/planning/00-project-brief.md' : '아직 없음. 먼저 docs/planning/00-project-brief.md를 만들어줘.'}`)
console.log('```')
console.log('')
console.log('다음 순서')
console.log('')
console.log('1. Socrates 질문 답변')
console.log('2. docs/planning/01-prd.md ~ 09-personas.md 생성')
console.log('3. doubt 검증')
console.log('4. screen-spec 실행')
console.log('5. tasks-generator 실행')
console.log('6. 실패 테스트부터 TDD 구현')
