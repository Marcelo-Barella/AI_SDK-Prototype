import { getDatabase, saveDatabase } from './db-config'
import type { Database } from 'sql.js'

export interface Enhancement {
  id?: string
  originalCode: string
  enhancedCode: string
  enhancementType: 'performance' | 'accessibility' | 'quality'
  explanation: string
  impact: 'high' | 'medium' | 'low'
  complexity: 'simple' | 'moderate' | 'complex'
  componentName?: string
  componentPath?: string
  metadata?: string
}

export interface EnhancementRecord extends Enhancement {
  id: string
  createdAt: number
  lastAccessed: number
  accessCount: number
}

export class MemoryStore {
  private db: Database

  private initialized = false

  async init() {
    if (!this.initialized) {
      this.db = await getDatabase()
      this.initialized = true
    }
  }

  async storeEnhancement(enhancement: Enhancement): Promise<string> {
    await this.init()
    
    const id = `enhancement-${Date.now()}-${Math.random().toString(36).substring(7)}`
    
    this.db.run(`
      INSERT INTO enhancements (
        id,
        original_code,
        enhanced_code,
        enhancement_type,
        explanation,
        impact,
        complexity,
        component_name,
        component_path,
        metadata
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      enhancement.originalCode,
      enhancement.enhancedCode,
      enhancement.enhancementType,
      enhancement.explanation,
      enhancement.impact,
      enhancement.complexity,
      enhancement.componentName || null,
      enhancement.componentPath || null,
      enhancement.metadata || null
    ])

    await saveDatabase(this.db)
    return id
  }

  async getEnhancements(filters: {
    componentName?: string
    enhancementType?: string
    limit?: number
  }): Promise<EnhancementRecord[]> {
    await this.init()
    
    let query = 'SELECT * FROM enhancements WHERE 1=1'
    const params: any[] = []

    if (filters.componentName) {
      query += ' AND component_name LIKE ?'
      params.push(`%${filters.componentName}%`)
    }

    if (filters.enhancementType) {
      query += ' AND enhancement_type = ?'
      params.push(filters.enhancementType)
    }

    query += ' ORDER BY last_accessed DESC, access_count DESC'

    if (filters.limit) {
      query += ' LIMIT ?'
      params.push(filters.limit)
    }

    const result = this.db.exec(query)
    if (result.length === 0) return []
    
    const columns = result[0].columns
    return result[0].values.map(row => {
      const record: any = {}
      columns.forEach((col, index) => {
        record[col] = row[index]
      })
      return record as EnhancementRecord
    })
  }

  async updateAccessCount(id: string): Promise<void> {
    await this.init()
    
    this.db.run(`
      UPDATE enhancements
      SET last_accessed = strftime('%s', 'now'),
          access_count = access_count + 1
      WHERE id = ?
    `, [id])

    await saveDatabase(this.db)
  }

  async updatePreference(key: string, value: any): Promise<void> {
    await this.init()
    
    this.db.run(`
      INSERT OR REPLACE INTO user_preferences (preference_key, preference_value, updated_at)
      VALUES (?, ?, strftime('%s', 'now'))
    `, [key, JSON.stringify(value)])

    await saveDatabase(this.db)
  }

  async getPreference(key: string): Promise<any | null> {
    await this.init()
    
    const result = this.db.exec(`
      SELECT preference_value FROM user_preferences WHERE preference_key = ?
    `, [key])
    
    if (result.length === 0 || result[0].values.length === 0) return null
    
    const value = result[0].values[0][0]
    return value ? JSON.parse(value as string) : null
  }
}

export const memoryStore = new MemoryStore()
