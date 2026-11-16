import pg from 'pg';
import type { Lead, LeadAnalysis, LeadStore } from './leads.js';

const { Pool } = pg;

export function createLeadStore(connectionString: string): { store: LeadStore; close: () => Promise<void>; check: () => Promise<void> } {
  const pool = new Pool({ connectionString });

  return {
    store: {
      async create(text: string, analysis: LeadAnalysis): Promise<Lead> {
        const result = await pool.query<Lead>(
          `INSERT INTO leads
            (original_text, category, priority, summary, intent, suggested_reply)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
          [text, analysis.category, analysis.priority, analysis.summary,
            analysis.intent, analysis.suggestedReply],
        );
        return result.rows[0];
      },
      async list(): Promise<Lead[]> {
        const result = await pool.query<Lead>(
          'SELECT * FROM leads ORDER BY created_at DESC, id DESC LIMIT 20',
        );
        return result.rows;
      },
    },
    close: () => pool.end(),
    check: async () => { await pool.query('SELECT 1 FROM leads LIMIT 1'); },
  };
}
