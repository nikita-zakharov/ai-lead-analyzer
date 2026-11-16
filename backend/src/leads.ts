import { z } from 'zod';

export const createLeadSchema = z.object({
  text: z.string().trim().min(1).max(10_000),
});

export const leadAnalysisSchema = z.strictObject({
  category: z.enum(['заявка', 'вопрос', 'жалоба', 'спам']),
  priority: z.enum(['low', 'medium', 'high']),
  summary: z.string().trim().min(1).max(1000),
  intent: z.string().trim().min(1).max(1000),
  suggestedReply: z.string().trim().min(1).max(2000),
});

export type LeadAnalysis = z.infer<typeof leadAnalysisSchema>;

export interface LeadAnalyzer {
  analyze(text: string): Promise<LeadAnalysis>;
}

export type Lead = {
  id: string;
  original_text: string;
  category: LeadAnalysis['category'] | null;
  priority: LeadAnalysis['priority'] | null;
  summary: string | null;
  intent: string | null;
  suggested_reply: string | null;
  created_at: Date;
};

export interface LeadStore {
  create(text: string, analysis: LeadAnalysis): Promise<Lead>;
  list(): Promise<Lead[]>;
}
