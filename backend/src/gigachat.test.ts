import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AnalysisError, GigaChatAnalyzer, parseModelAnswer } from './gigachat.js';

const validAnalysis = {
  category: 'заявка', priority: 'medium', summary: 'Запрос на установку',
  intent: 'Установить кондиционер',
};

test('rejects malformed or incomplete model output', () => {
  assert.throws(() => parseModelAnswer('не JSON'), AnalysisError);
  assert.throws(() => parseModelAnswer('{"category":"заявка"}'), AnalysisError);
  assert.throws(() => parseModelAnswer(JSON.stringify({ ...validAnalysis, priority: 'urgent' })), AnalysisError);
});

test('authenticates and requests structured output', async () => {
  const requests: { url: string; init: RequestInit }[] = [];
  const fakeFetch: typeof fetch = async (input, init = {}) => {
    requests.push({ url: String(input), init });
    if (requests.length === 1) {
      return new Response(JSON.stringify({ access_token: 'token', expires_at: Math.floor(Date.now() / 1000) + 1800 }));
    }
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(validAnalysis) } }] }));
  };
  const analyzer = new GigaChatAnalyzer(
    { authKey: 'key', scope: 'GIGACHAT_API_PERS', model: 'GigaChat-2' },
    fakeFetch,
  );

  const result = await analyzer.analyze('Хочу установить кондиционер');
  assert.equal(result.category, validAnalysis.category);
  assert.match(result.suggestedReply, /уточните детали/);
  assert.equal(result.suggestedReply.includes('гарантия'), false);
  assert.match(requests[0].url, /\/api\/v2\/oauth$/);
  assert.equal((requests[1].init.headers as Record<string, string>).Authorization, 'Bearer token');
  const body = JSON.parse(String(requests[1].init.body));
  assert.equal(body.response_format.type, 'json_schema');
  assert.equal(body.response_format.schema.properties.suggestedReply, undefined);
  assert.equal(body.messages[1].content, 'Хочу установить кондиционер');
});

test('reports a malformed completion as an analysis error', async () => {
  let calls = 0;
  const fakeFetch: typeof fetch = async () => {
    calls += 1;
    return calls === 1
      ? new Response(JSON.stringify({ access_token: 'token', expires_at: Math.floor(Date.now() / 1000) + 1800 }))
      : new Response('not valid HTTP JSON');
  };
  const analyzer = new GigaChatAnalyzer(
    { authKey: 'key', scope: 'GIGACHAT_API_PERS', model: 'GigaChat-2' },
    fakeFetch,
  );

  await assert.rejects(analyzer.analyze('Вопрос'), AnalysisError);
});
