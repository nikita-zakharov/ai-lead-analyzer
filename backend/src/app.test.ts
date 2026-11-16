import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildApp } from './app.js';
import { AnalysisError } from './gigachat.js';
import type { Lead, LeadStore } from './leads.js';

test('validates, stores, and lists leads', async () => {
  const leads: Lead[] = [];
  const store: LeadStore = {
    async create(text, analysis) {
      const lead: Lead = {
        id: String(leads.length + 1), original_text: text,
        category: analysis.category, priority: analysis.priority,
        summary: analysis.summary, intent: analysis.intent,
        suggested_reply: analysis.suggestedReply, created_at: new Date(),
      };
      leads.push(lead);
      return lead;
    },
    async list() { return leads; },
  };
  const analyzer = {
    async analyze() {
      return {
        category: 'заявка' as const, priority: 'medium' as const,
        summary: 'Запрос на установку', intent: 'Установить кондиционер',
        suggestedReply: 'Уточните адрес установки.',
      };
    },
  };
  const app = buildApp(store, analyzer);

  try {
    const invalid = await app.inject({ method: 'POST', url: '/api/leads', payload: { text: '  ' } });
    assert.equal(invalid.statusCode, 400);

    const created = await app.inject({ method: 'POST', url: '/api/leads', payload: { text: '  Хочу установить кондиционер  ' } });
    assert.equal(created.statusCode, 201);
    assert.equal(created.json().original_text, 'Хочу установить кондиционер');
    assert.equal(created.json().category, 'заявка');

    const listed = await app.inject({ method: 'GET', url: '/api/leads' });
    assert.equal(listed.statusCode, 200);
    assert.equal(listed.json().length, 1);
  } finally {
    await app.close();
  }
});

test('does not save a lead when analysis fails', async () => {
  let saved = false;
  const app = buildApp(
    {
      async create() { saved = true; throw new Error('should not be called'); },
      async list() { return []; },
    },
    { async analyze() { throw new AnalysisError('upstream failed'); } },
  );

  try {
    const response = await app.inject({ method: 'POST', url: '/api/leads', payload: { text: 'Вопрос' } });
    assert.equal(response.statusCode, 502);
    assert.equal(saved, false);
  } finally {
    await app.close();
  }
});
