import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const parse = new Function('$input', readFileSync(new URL('./parse-and-validate.js', import.meta.url), 'utf8'));
const base = { category: 'website', priority: 'unknown', summary: 'Нужен сайт' };
const run = (lead) => parse({ all: () => [{ json: { answer: JSON.stringify(lead) } }] })[0];

test('missing optional fields become null', () => {
  const result = run(base);
  for (const key of ['client_name', 'contact', 'deadline', 'budget']) assert.equal(result.json[key], null);
  assert.deepEqual(result.pairedItem, { item: 0 });
});

test('null and blank optional strings are accepted without inventing data', () => {
  const result = run({ ...base, client_name: null, contact: '  ', deadline: '', budget: null });
  for (const key of ['client_name', 'contact', 'deadline', 'budget']) assert.equal(result.json[key], null);
});

test('provided contact details and zero budget are preserved', () => {
  const result = run({ ...base, client_name: ' Алексей ', contact: 'alexey@example.com', deadline: 'месяц', budget: 0 });
  assert.equal(result.json.client_name, 'Алексей');
  assert.equal(result.json.contact, 'alexey@example.com');
  assert.equal(result.json.deadline, 'месяц');
  assert.equal(result.json.budget, 0);
});

test('invalid types and missing core analysis fields are rejected', () => {
  for (const fields of [{ client_name: 42 }, { contact: {} }, { deadline: [] }, { budget: '120000' }, { budget: -1 }, { category: null }, { priority: 'invalid' }, { summary: '' }]) {
    assert.throws(() => run({ ...base, ...fields }));
  }
  assert.throws(() => run(null));
  assert.throws(() => parse({ all: () => [{ json: { answer: 'not json' } }] }));
});
