import test from 'node:test';
import assert from 'node:assert/strict';

import { getAvailableProviders } from '../providers/index.js';
import {
  MINIMAX_ENDPOINTS,
  MiniMaxProvider
} from '../providers/minimax-provider.js';

test('registers MiniMax with both supported models', () => {
  const provider = new MiniMaxProvider({ apiKey: 'test-key' });

  assert.ok(getAvailableProviders().includes('minimax'));
  assert.deepEqual(provider.getAvailableModels().map(model => model.id), [
    'MiniMax-M3',
    'MiniMax-M2.7'
  ]);
  assert.equal(provider.getModel(), 'MiniMax-M3');
});

test('keeps OpenAI and Anthropic endpoints for both regions', () => {
  assert.deepEqual(MINIMAX_ENDPOINTS, {
    global_en: {
      openaiBaseUrl: 'https://api.minimax.io/v1',
      anthropicBaseUrl: 'https://api.minimax.io/anthropic/v1'
    },
    cn_zh: {
      openaiBaseUrl: 'https://api.minimaxi.com/v1',
      anthropicBaseUrl: 'https://api.minimaxi.com/anthropic/v1'
    }
  });

  const provider = new MiniMaxProvider({ apiKey: 'test-key', region: 'cn_zh' });
  assert.equal(provider.sdkEnv.ANTHROPIC_BASE_URL, MINIMAX_ENDPOINTS.cn_zh.anthropicBaseUrl);
});

test('rejects unknown regions', () => {
  assert.throws(
    () => new MiniMaxProvider({ apiKey: 'test-key', region: 'unknown' }),
    /Unknown MiniMax region/
  );
});
