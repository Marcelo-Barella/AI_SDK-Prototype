#!/usr/bin/env node

import { initializeDatabaseSchema, isDatabaseInitialized } from '../server/utils/db-init.js'

async function main() {
  console.log('🚀 Initializing database...')
  
  if (await isDatabaseInitialized()) {
    console.log('⚠️  Database already initialized')
    process.exit(0)
  }
  
  try {
    await initializeDatabaseSchema()
    console.log('✅ Database initialization complete')
  } catch (err) {
    console.error('❌ Database initialization failed:', err)
    process.exit(1)
  }
}

main()
