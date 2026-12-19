import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const REQUEST = { timeout: 30_000, maxRetries: 2 };

export function createLlm({ apiKey, model = 'gemini-helium' } = {}) {
  if (!apiKey?.trim()) return null;

  const client = new GoogleGenAI({ apiKey: apiKey.trim() });

  async function agentTurn({ system, history, tools }) {
    const response = await client.interactions.create({
      model,
      store: false,
      system_instruction: system,
      input: history,
      tools,
      generation_config: { thinking_level: 'low', tool_choice: 'any' },
    }, REQUEST);
    return response.steps;
  }

  async function structured({ system, input, schema, thinking = 'medium' }) {
    const validator = z.fromJSONSchema(schema);
    const response = await client.interactions.create({
      model,
      store: false,
      system_instruction: system,
      input,
      response_format: { type: 'text', mime_type: 'application/json', schema },
      generation_config: { thinking_level: thinking },
    }, REQUEST);
    return validator.parse(JSON.parse(response.output_text));
  }

  return { agentTurn, structured };
}
