const Anthropic = require('@anthropic-ai/sdk');
const config = require('../config');
const logger = require('../utils/logger');

class BaseAgent {
  constructor(name, systemPrompt) {
    this.name = name;
    this.systemPrompt = systemPrompt;
    this.client = new Anthropic({ apiKey: config.anthropic.apiKey });
    this.model = config.anthropic.model;
  }

  async invoke(userMessage, options = {}) {
    const { maxTokens = 4096, temperature = 0.3 } = options;

    logger.info(`[${this.name}] Invoking with message length: ${userMessage.length}`);

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: maxTokens,
      temperature,
      system: this.systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    const text = response.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n');

    logger.debug(`[${this.name}] Response length: ${text.length}`);
    return text;
  }

  async invokeWithJson(userMessage, options = {}) {
    const raw = await this.invoke(userMessage, options);

    // Extract JSON from response (handles markdown code blocks)
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, raw];
    const jsonStr = jsonMatch[1].trim();

    try {
      return JSON.parse(jsonStr);
    } catch (err) {
      logger.error(`[${this.name}] Failed to parse JSON response: ${err.message}`);
      logger.debug(`[${this.name}] Raw response: ${raw}`);
      throw new Error(`Agent ${this.name} returned invalid JSON: ${err.message}`);
    }
  }
}

module.exports = BaseAgent;
