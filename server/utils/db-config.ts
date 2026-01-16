import initSqlJs, { Database } from 'sql.js'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'

export interface DatabaseConfig {
  path: string
}

export const dbConfig: DatabaseConfig = {
  path: process.env.DB_PATH || join(process.cwd(), 'data', 'memory.db'),
}

export async function initializeDatabase(): Promise<Database> {
  const SQL = await initSqlJs()
  
  let db: Database
  if (existsSync(dbConfig.path)) {
    const buffer = readFileSync(dbConfig.path)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }
  
  db.exec('PRAGMA foreign_keys = ON')
  db.exec('PRAGMA synchronous = NORMAL')
  
  return db
}

let dbInstance: Database | null = null

export async function getDatabase(): Promise<Database> {
  if (!dbInstance) {
    dbInstance = await initializeDatabase()
  }
  return dbInstance
}

export async function saveDatabase(db: Database): Promise<void> {
  const exportedBytes = db.export()
  const buffer = Buffer.from(exportedBytes)
  writeFileSync(dbConfig.path, buffer)
}

export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    await saveDatabase(dbInstance)
    dbInstance.close()
    dbInstance = null
  }
}
