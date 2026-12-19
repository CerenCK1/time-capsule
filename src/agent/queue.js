import { createLlm } from './gemini.js';

// Placeholder: C5 runs the analyses here. Nothing is analyzed yet.
export function createQueue({ db, config, llm = createLlm({ apiKey: config.geminiApiKey, model: config.geminiModel }) }) {
  return {
    llmReady: Boolean(llm),
    enqueue(analysisId) {},
    resume() {},
  };
}
