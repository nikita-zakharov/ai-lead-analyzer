import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { leadAnalysisSchema, type LeadAnalysis, type LeadAnalyzer } from './leads.js';

const AUTH_URL = 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth';
const CHAT_URL = 'https://api.giga.chat/v1/chat/completions';

const responseSchema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: ['заявка', 'вопрос', 'жалоба', 'спам'] },
    priority: { type: 'string', enum: ['low', 'medium', 'high'] },
    summary: { type: 'string' },
    intent: { type: 'string' },
  },
  required: ['category', 'priority', 'summary', 'intent'],
  additionalProperties: false,
};

const systemPrompt = `Ты анализируешь входящие обращения клиентов.
Верни категорию (заявка, вопрос, жалоба или спам), приоритет (low, medium или high),
краткое содержание и намерение клиента. Оценивай только информацию в обращении.
Не выдумывай цены, сроки, наличие услуг или другие сведения о компании.`;

const modelAnalysisSchema = leadAnalysisSchema.omit({ suggestedReply: true });

const safeReplies: Record<LeadAnalysis['category'], string> = {
  заявка: 'Здравствуйте! Спасибо за обращение. Пожалуйста, уточните детали вашего запроса, чтобы мы могли ответить точнее.',
  вопрос: 'Здравствуйте! Спасибо за вопрос. Пожалуйста, уточните детали, которые помогут нам ответить точнее.',
  жалоба: 'Здравствуйте! Сожалеем, что возникла такая ситуация. Пожалуйста, уточните детали, чтобы мы могли разобраться.',
  спам: 'Ответ не требуется.',
};

const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_at: z.number(),
});

const completionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1),
});

export class AnalysisError extends Error {}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new AnalysisError('GigaChat returned invalid HTTP JSON');
  }
}

export function parseModelAnswer(content: string): LeadAnalysis {
  let value: unknown;
  try {
    value = JSON.parse(content);
  } catch {
    throw new AnalysisError('GigaChat returned invalid JSON');
  }

  const parsed = modelAnalysisSchema.safeParse(value);
  if (!parsed.success) {
    throw new AnalysisError('GigaChat returned an invalid analysis');
  }
  return { ...parsed.data, suggestedReply: safeReplies[parsed.data.category] };
}

export class GigaChatAnalyzer implements LeadAnalyzer {
  private token?: { value: string; expiresAt: number };

  constructor(
    private readonly config: { authKey: string; scope: string; model: string },
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  private async accessToken(): Promise<string> {
    if (this.token && Date.now() < this.token.expiresAt - 60_000) {
      return this.token.value;
    }

    let response: Response;
    try {
      response = await this.fetchFn(AUTH_URL, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${this.config.authKey}`,
          RqUID: randomUUID(),
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ scope: this.config.scope }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new AnalysisError('GigaChat authorization request failed');
    }
    if (!response.ok) {
      throw new AnalysisError(`GigaChat authorization failed: ${response.status}`);
    }

    const token = tokenSchema.safeParse(await readJson(response));
    if (!token.success) {
      throw new AnalysisError('GigaChat returned an invalid access token');
    }
    this.token = { value: token.data.access_token, expiresAt: token.data.expires_at * 1000 };
    return this.token.value;
  }

  async analyze(text: string): Promise<LeadAnalysis> {
    const token = await this.accessToken();
    let response: Response;
    try {
      response = await this.fetchFn(CHAT_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text },
          ],
          response_format: { type: 'json_schema', schema: responseSchema, strict: true },
        }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch {
      throw new AnalysisError('GigaChat completion request failed');
    }
    if (!response.ok) {
      throw new AnalysisError(`GigaChat completion failed: ${response.status}`);
    }

    const completion = completionSchema.safeParse(await readJson(response));
    if (!completion.success) {
      throw new AnalysisError('GigaChat returned an invalid completion');
    }
    return parseModelAnswer(completion.data.choices[0].message.content);
  }
}
