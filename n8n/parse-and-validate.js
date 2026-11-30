// Paste into the n8n Code node "Parse and validate JSON" (Run Once for All Items).
return $input.all().map((item, index) => {
  const lead = JSON.parse(item.json.answer.trim());

  if (!lead || typeof lead !== 'object' || Array.isArray(lead)) {
    throw new Error('Ответ модели должен быть JSON-объектом');
  }
  if (!['website', 'support', 'other'].includes(lead.category)) {
    throw new Error('Недопустимая категория заявки');
  }
  if (!['high', 'medium', 'unknown'].includes(lead.priority)) {
    throw new Error('Недопустимый приоритет заявки');
  }
  if (typeof lead.summary !== 'string' || !lead.summary.trim()) {
    throw new Error('Отсутствует краткое описание заявки');
  }

  for (const field of ['client_name', 'contact', 'deadline']) {
    lead[field] ??= null;
    if (lead[field] !== null && typeof lead[field] !== 'string') {
      throw new Error(`Поле ${field} должно быть строкой или null`);
    }
    if (typeof lead[field] === 'string') lead[field] = lead[field].trim() || null;
  }

  lead.budget ??= null;
  if (lead.budget !== null && (typeof lead.budget !== 'number' || !Number.isFinite(lead.budget) || lead.budget < 0)) {
    throw new Error('Бюджет должен быть неотрицательным числом или null');
  }

  return {
    json: {
      created_at: new Date().toISOString(),
      category: lead.category,
      priority: lead.priority,
      summary: lead.summary,
      client_name: lead.client_name,
      contact: lead.contact,
      budget: lead.budget,
      deadline: lead.deadline,
    },
    pairedItem: { item: index },
  };
});
