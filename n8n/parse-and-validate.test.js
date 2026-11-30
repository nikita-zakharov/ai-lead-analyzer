const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { expect, test } = require('@jest/globals');

const parse = new Function('$input', readFileSync(join(__dirname, 'parse-and-validate.js'), 'utf8'));
const base = { category: 'website', priority: 'unknown', summary: 'Нужен сайт' };
const run = (lead) => parse({ all: () => [{ json: { answer: JSON.stringify(lead) } }] })[0];

test('missing optional fields become null', () => {
  const result = run(base);
  for (const key of ['client_name', 'contact', 'deadline', 'budget']) expect(result.json[key]).toBeNull();
  expect(result.pairedItem).toEqual({ item: 0 });
});

test('null and blank optional strings are accepted without inventing data', () => {
  const result = run({ ...base, client_name: null, contact: '  ', deadline: '', budget: null });
  for (const key of ['client_name', 'contact', 'deadline', 'budget']) expect(result.json[key]).toBeNull();
});

test('provided contact details and zero budget are preserved', () => {
  const result = run({ ...base, client_name: ' Алексей ', contact: 'alexey@example.com', deadline: 'месяц', budget: 0 });
  expect(result.json.client_name).toBe('Алексей');
  expect(result.json.contact).toBe('alexey@example.com');
  expect(result.json.deadline).toBe('месяц');
  expect(result.json.budget).toBe(0);
});

test('invalid types and missing core analysis fields are rejected', () => {
  for (const fields of [{ client_name: 42 }, { contact: {} }, { deadline: [] }, { budget: '120000' }, { budget: -1 }, { category: null }, { priority: 'invalid' }, { summary: '' }]) {
    expect(() => run({ ...base, ...fields })).toThrow();
  }
  expect(() => run(null)).toThrow();
  expect(() => parse({ all: () => [{ json: { answer: 'not json' } }] })).toThrow();
});
