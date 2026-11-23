import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

const input = z.object({ question: z.string().trim().min(1).max(1000), context: z.string().max(120000), language: z.enum(['fi', 'en']) });

// Public endpoint: receives only what the user sends with their question; nothing is stored or read from elsewhere.
export const askTaxAssistant = createServerFn({ method: 'POST' })
  .inputValidator((d: unknown) => input.parse(d))
  .handler(async ({ data }) => {
    const apiKey = process.env['LOVABLE_API_KEY'];
    if (!apiKey) return { answer: '', error: 'Tekoälypalvelua ei ole määritetty.' };
    const { createOpenAI } = await import('@ai-sdk/openai');
    const { streamText } = await import('ai');
    const provider = createOpenAI({ baseURL: 'https://ai.gateway.lovable.dev/v1', apiKey, headers: { 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'vercel-ai-sdk' } });
    let failure: unknown = null;
    const instructions = `You are a careful assistant for a Finnish personal crypto tax app. Answer ONLY from the app data below, which was calculated by the app's deterministic FIFO engine under Finnish rules. Never invent transactions, prices or totals; quote figures exactly as given. If the data does not answer the question, say so. Remind briefly that the user files figures in OmaVero themselves when relevant. Answer in ${data.language === 'en' ? 'English' : 'Finnish'}, concisely.\n\nAPP DATA:\n${data.context}`;
    const result = streamText({ model: provider.responses('openai/gpt-6-astra'), instructions, messages: [{ role: 'user', content: data.question }], maxRetries: 0, onError: ({ error }) => { failure = error; }, providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: 'low', reasoningSummary: 'auto', include: ['reasoning.encrypted_content'] } } });
    try { const answer = await result.text; if (answer.trim()) return { answer, error: '' }; } catch (e) { failure ??= e; }
    const status = (failure as { statusCode?: number } | null)?.statusCode;
    const msg = status === 429 ? 'Liikaa kysymyksiä juuri nyt. Odota hetki ja yritä uudelleen.' : status === 402 ? 'Tekoälyn käyttökrediitit ovat loppuneet.' : status === 403 ? 'Tekoälypalvelu esti pyynnön.' : 'Vastausta ei saatu. Yritä myöhemmin uudelleen.';
    console.error('askTaxAssistant failed', status, failure);
    return { answer: '', error: msg };
  });
