import { readFileSync } from 'fs'
import { join } from 'path'
import { getDatabase, saveDatabase } from './db-config'

export async function initializeDatabaseSchema(): Promise<void> {
  const db = await getDatabase()
  const schemaPath = join(process.cwd(), 'data', 'schema.sql')
  const schema = readFileSync(schemaPath, 'utf-8')
  
  db.exec(schema)
  await saveDatabase(db)
}

export async function isDatabaseInitialized(): Promise<boolean> {
  const db = await getDatabase()
  const result = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='schema_version'")
  return result.length > 0 && result[0].values.length > 0
}
