import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const migrationsDir = path.resolve(__dirname, '../migrations')

/** 실제 마이그레이션을 모두 적용한 메모리 DB */
export function createMigratedDb() {
  const sqlite = new DatabaseSync(':memory:')
  for (const file of fs.readdirSync(migrationsDir).sort()) {
    sqlite.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf8'))
  }
  return sqlite
}

export function d1(sqlite: DatabaseSync) {
  return {
    prepare(query: string) {
      let values: never[] = []
      return {
        bind(...args: never[]) { values = args; return this },
        async first() { return sqlite.prepare(query).get(...values) ?? null },
        async all() { return { results: sqlite.prepare(query).all(...values) } },
        async run() { return sqlite.prepare(query).run(...values) },
      }
    },
  }
}
