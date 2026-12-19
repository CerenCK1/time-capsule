import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const TIMEOUT_MS = 30_000;

// backupKeys: used in order when the key in use fails, for example when its quota is full.
// connect: tests replace it with a fake client.
export function createLlm({
  apiKey, backupKeys = [], model = 'gemini-helium', connect = (key) => new GoogleGenAI({ apiKey: key }),
} = {}) {
  const keys = [...new Set([apiKey, ...backupKeys].map((key) => key?.trim()).filter(Boolean))];
  if (!keys.length) return null;

  const clients = keys.map(connect);
  let current = 0; // stays on the last key that worked

  async function send(body) {
    const start = current;
    for (let tried = 0; ; tried++) {
      const index = (start + tried) % clients.length;
      const last = tried === clients.length - 1;
      try {
        // Waiting and retrying is only useful when there is no other key left.
        const response = await clients[index].interactions.create(body, { timeout: TIMEOUT_MS, maxRetries: last ? 2 : 0 });
        current = index;
        return response;
      } catch (error) {
        if (last) throw error;
        // Only the status: the message could contain request details.
        console.warn(`Gemini anahtarı ${index + 1}/${clients.length} yanıt vermedi (${error.status ?? 'bağlantı'}), sıradaki deneniyor.`);
      }
    }
  }

  async function agentTurn({ system, history, tools }) {
    const response = await send({
      model,
      store: false,
      system_instruction: system,
      input: history,
      tools,
      generation_config: { thinking_level: 'low', tool_choice: 'any' },
    });
    return response.steps;
  }

  async function structured({ system, input, schema, thinking = 'medium' }) {
    const validator = z.fromJSONSchema(schema);
    const response = await send({
      model,
      store: false,
      system_instruction: system,
      input,
      response_format: { type: 'text', mime_type: 'application/json', schema },
      generation_config: { thinking_level: thinking },
    });
    return validator.parse(JSON.parse(response.output_text));
  }

  return { agentTurn, structured };
}
