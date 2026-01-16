#!/usr/bin/env node

import initSqlJs from 'sql.js'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const dbPath = join(__dirname, '..', 'data', 'memory.db')
const schemaPath = join(__dirname, '..', 'data', 'schema.sql')

const dataDir = dirname(dbPath)
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true })
}

if (existsSync(dbPath)) {
  console.log('Database already exists:', dbPath)
  process.exit(0)
}

try {
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  
  const schema = readFileSync(schemaPath, 'utf-8')
  db.exec(schema)
  
  const dbExport = db.export()
  const buffer = Buffer.from(dbExport)
  writeFileSync(dbPath, buffer)
  
  console.log('Database initialized:', dbPath)
  
  db.close()
} catch (error) {
  console.error('Database initialization failed:', error)
  process.exit(1)
}
