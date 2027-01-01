// Copies the live database to <folder>/YYYY-MM-DD.db and removes copies older than 14 days.
// Usage: node backup.mjs /data/motorcosmo.db /data/backup
import { mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const [file, folder] = process.argv.slice(2)
if (!file || !folder) throw new Error('Usage: node backup.mjs <database> <folder>')
const day = (ago) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10)

mkdirSync(folder, { recursive: true, mode: 0o700 })
const target = join(folder, `${day(0)}.db`)
rmSync(target, { force: true })
const db = new DatabaseSync(file)
db.prepare('VACUUM INTO ?').run(target)
db.close()
for (const f of readdirSync(folder)) if (/^\d{4}-\d\d-\d\d\.db$/.test(f) && f.slice(0, 10) < day(14)) rmSync(join(folder, f))
console.log(`Saved ${target}`)
