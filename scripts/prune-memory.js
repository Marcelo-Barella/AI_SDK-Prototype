#!/usr/bin/env node

import { memoryPruner } from '../server/utils/memoryPruner.js'

async function main() {
  console.log('🧹 Starting memory pruning...')
  
  const statsBefore = await memoryPruner.getStats()
  console.log('📊 Before:', statsBefore)
  
  const pruned = await memoryPruner.prune()
  const limited = await memoryPruner.enforceLimit()
  
  const statsAfter = await memoryPruner.getStats()
  console.log('📊 After:', statsAfter)
  
  console.log(`✅ Total removed: ${pruned + limited} entries`)
}

main().catch(console.error)
