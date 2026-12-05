import 'server-only';

export type AiStatus = {
  available: boolean;
  provider: string;
  model: string;
  models: string[];
  message: string;
};

const provider = () => (process.env.AI_PROVIDER ?? 'ollama').toLowerCase();
const baseUrl = () => (process.env.AI_BASE_URL ?? 'https://ahmed-essam-portfolio-tau.vercel.app').replace(/\/$/, '');
const model = () => process.env.AI_MODEL ?? 'llama3.2';
const timeoutMs = () => Number(process.env.AI_TIMEOUT_MS ?? 120000);

export class AiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

export async function getAiStatus(): Promise<AiStatus> {
  const p = provider();
  if (p === 'disabled') {
    return { available: false, provider: 'disabled', model: model(), models: [], message: 'AI is disabled in configuration (AI_PROVIDER=disabled).' };
  }
  try {
    if (p === 'openai-compatible') {
      const res = await fetch(`${baseUrl()}/v1/models`, { signal: AbortSignal.timeout(4000), cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { data?: Array<{ id: string }> };
      const models = (json.data ?? []).map((m) => m.id);
      return { available: true, provider: p, model: model(), models, message: `Connected to a local OpenAI-compatible server with ${models.length} model(s).` };
    }
    const res = await fetch(`${baseUrl()}/api/tags`, { signal: AbortSignal.timeout(4000), cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { models?: Array<{ name: string }> };
    const models = (json.models ?? []).map((m) => m.name);
    return {
      available: true,
      provider: 'ollama',
      model: model(),
      models,
      message: models.length ? `Ollama is running with ${models.length} model(s).` : 'Ollama is running but no model is downloaded yet.',
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'unknown error';
    return {
      available: false,
      provider: p,
      model: model(),
      models: [],
      message:
        `No local AI model is reachable at ${baseUrl()} (${detail}). ` +
        'Install Ollama for free from https://ollama.com, run `ollama pull ' + model() + '`, then reload. ' +
        'AI tools stay disabled until a model answers - CAREERX never fakes AI output.',
    };
  }
}

export type AiMessage = { role: 'system' | 'user' | 'assistant'; content: string };

export async function aiChat(messages: AiMessage[], options?: { temperature?: number }): Promise<{ text: string; model: string }> {
  const p = provider();
  if (p === 'disabled') throw new AiUnavailableError('AI is disabled in configuration.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs());
  try {
    if (p === 'openai-compatible') {
      const res = await fetch(`${baseUrl()}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: model(), messages, temperature: options?.temperature ?? 0.4, stream: false }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Local AI server returned HTTP ${res.status}`);
      const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
      const text = json.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error('Local AI server returned an empty answer.');
      return { text, model: model() };
    }
    const res = await fetch(`${baseUrl()}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model(),
        messages,
        stream: false,
        options: { temperature: options?.temperature ?? 0.4 },
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Ollama returned HTTP ${res.status}${body ? `: ${body.slice(0, 200)}` : ''}`);
    }
    const json = (await res.json()) as { message?: { content?: string } };
    const text = json.message?.content?.trim();
    if (!text) throw new Error('Ollama returned an empty answer.');
    return { text, model: model() };
  } catch (error) {
    if (error instanceof AiUnavailableError) throw error;
    const message = error instanceof Error ? error.message : 'Unknown AI error';
    throw new AiUnavailableError(
      message.includes('aborted')
        ? 'The local model took too long to answer. Try a smaller model or raise AI_TIMEOUT_MS.'
        : `Local AI request failed: ${message}`,
    );
  } finally {
    clearTimeout(timer);
  }
}
