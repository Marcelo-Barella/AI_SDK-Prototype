import { getDatabase, saveDatabase } from './db-config'

export interface PruningPolicy {
  maxEntries: number
  maxAgeDays: number
  keepTopN: number
}

export const DEFAULT_PRUNING_POLICY: PruningPolicy = {
  maxEntries: 1000,
  maxAgeDays: 30,
  keepTopN: 100,
}

export class MemoryPruner {
  constructor(private policy: PruningPolicy = DEFAULT_PRUNING_POLICY) {}

  async prune(): Promise<number> {
    const db = await getDatabase()
    const cutoffDate = Math.floor(Date.now() / 1000) - (this.policy.maxAgeDays * 24 * 60 * 60)

    db.run(`
      DELETE FROM enhancements
      WHERE id NOT IN (
        SELECT id FROM enhancements
        ORDER BY access_count DESC, last_accessed DESC
        LIMIT ?
      )
      AND created_at < ?
    `, [this.policy.keepTopN, cutoffDate])

    await saveDatabase(db)
    return 0
  }

  async enforceLimit(): Promise<number> {
    const db = await getDatabase()
    const countQuery = db.exec('SELECT COUNT(*) as count FROM enhancements')
    const entriesCount = countQuery[0]?.values[0]?.[0] as number || 0
    
    if (entriesCount <= this.policy.maxEntries) return 0

    const entriesToRemove = entriesCount - this.policy.maxEntries
    
    db.run(`
      DELETE FROM enhancements
      WHERE id IN (
        SELECT id FROM enhancements
        ORDER BY access_count ASC, last_accessed ASC
        LIMIT ?
      )
    `, [entriesToRemove])

    await saveDatabase(db)
    return entriesToRemove
  }

  async getStats(): Promise<{
    totalEntries: number
    oldestEntry: number
    newestEntry: number
    avgAccessCount: number
  }> {
    const db = await getDatabase()
    const statsQuery = db.exec(`
      SELECT 
        COUNT(*) as totalEntries,
        MIN(created_at) as oldestEntry,
        MAX(created_at) as newestEntry,
        AVG(access_count) as avgAccessCount
      FROM enhancements
    `)

    if (statsQuery.length === 0 || statsQuery[0].values.length === 0) {
      return { totalEntries: 0, oldestEntry: 0, newestEntry: 0, avgAccessCount: 0 }
    }

    const row = statsQuery[0].values[0]
    return {
      totalEntries: row[0] as number,
      oldestEntry: row[1] as number,
      newestEntry: row[2] as number,
      avgAccessCount: row[3] as number,
    }
  }
}

export const memoryPruner = new MemoryPruner()
