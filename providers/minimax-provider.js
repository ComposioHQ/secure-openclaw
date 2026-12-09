import { ClaudeProvider } from './claude-provider.js';

export const MINIMAX_ENDPOINTS = Object.freeze({
  global_en: Object.freeze({
    openaiBaseUrl: 'https://api.minimax.io/v1',
    anthropicBaseUrl: 'https://api.minimax.io/anthropic'
  }),
  cn_zh: Object.freeze({
    openaiBaseUrl: 'https://api.minimaxi.com/v1',
    anthropicBaseUrl: 'https://api.minimaxi.com/anthropic'
  })
});

export const MINIMAX_MODELS = Object.freeze([
  Object.freeze({ id: 'MiniMax-M3.1-Flash', label: 'MiniMax M3.1 Flash' }),
  Object.freeze({ id: 'MiniMax-M3', label: 'MiniMax M3' }),
  Object.freeze({ id: 'MiniMax-M4', label: 'MiniMax M4' })
]);

/**
 * MiniMax provider using the Anthropic-compatible Agent SDK transport.
 */
export class MiniMaxProvider extends ClaudeProvider {
  constructor(config = {}) {
    const region = config.region || process.env.MINIMAX_REGION || 'global_en';
    const endpoint = MINIMAX_ENDPOINTS[region];

    if (!endpoint) {
      throw new Error(`Unknown MiniMax region: ${region}. Available regions: ${Object.keys(MINIMAX_ENDPOINTS).join(', ')}`);
    }

    const apiKey = config.apiKey || process.env.MINIMAX_API_KEY || '';
    const model = config.model || process.env.MINIMAX_MODEL || MINIMAX_MODELS[0].id;
    const sdkEnv = {
      ...process.env,
      ...config.sdkEnv,
      ANTHROPIC_API_KEY: undefined,
      ANTHROPIC_AUTH_TOKEN: apiKey,
      ANTHROPIC_BASE_URL: endpoint.anthropicBaseUrl,
      ANTHROPIC_MODEL: model,
      ANTHROPIC_DEFAULT_OPUS_MODEL: MINIMAX_MODELS[0].id,
      ANTHROPIC_DEFAULT_SONNET_MODEL: MINIMAX_MODELS[0].id,
      ANTHROPIC_DEFAULT_HAIKU_MODEL: MINIMAX_MODELS[1].id
    };

    super({ ...config, model, sdkEnv });
    this.apiKey = apiKey;
    this.region = region;
    this.endpoint = endpoint;
  }

  get name() {
    return 'minimax';
  }

  getAvailableModels() {
    return MINIMAX_MODELS.map(model => ({ ...model }));
  }

  async initialize() {
    if (!this.apiKey) {
      throw new Error('MINIMAX_API_KEY is required for the MiniMax provider');
    }
  }

  async *query(params) {
    await this.initialize();
    yield* super.query(params);
  }
}
