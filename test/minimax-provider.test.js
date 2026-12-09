import test from 'node:test';
import assert from 'node:assert/strict';

import { getAvailableProviders } from '../providers/index.js';
import {
  MINIMAX_ENDPOINTS,
  MiniMaxProvider
} from '../providers/minimax-provider.js';

test('registers MiniMax with the current model choices', () => {
  const provider = new MiniMaxProvider({ apiKey: 'test-key' });

  assert.ok(getAvailableProviders().includes('minimax'));
  assert.deepEqual(provider.getAvailableModels().map(model => model.id), [
    'MiniMax-M3.1-Flash',
    'MiniMax-M3',
    'MiniMax-M4'
  ]);
  assert.equal(provider.getModel(), 'MiniMax-M3.1-Flash');
});

test('keeps OpenAI and Anthropic endpoints for both regions', () => {
  assert.deepEqual(MINIMAX_ENDPOINTS, {
    global_en: {
      openaiBaseUrl: 'https://api.minimax.io/v1',
      anthropicBaseUrl: 'https://api.minimax.io/anthropic'
    },
    cn_zh: {
      openaiBaseUrl: 'https://api.minimaxi.com/v1',
      anthropicBaseUrl: 'https://api.minimaxi.com/anthropic'
    }
  });

  const provider = new MiniMaxProvider({ apiKey: 'test-key', region: 'cn_zh' });
  assert.equal(provider.sdkEnv.ANTHROPIC_BASE_URL, MINIMAX_ENDPOINTS.cn_zh.anthropicBaseUrl);
});

test('preserves configured and legacy models while updating SDK defaults', () => {
  for (const model of ['MiniMax-M4', 'MiniMax-M3', 'MiniMax-M2.7', 'custom-model']) {
    const provider = new MiniMaxProvider({ apiKey: 'test-key', model });
    assert.equal(provider.getModel(), model);
    assert.equal(provider.sdkEnv.ANTHROPIC_MODEL, model);
    provider.setModel('MiniMax-M3.1-Flash');
    assert.equal(provider.getModel(), 'MiniMax-M3.1-Flash');
    assert.equal(provider.sdkEnv.ANTHROPIC_DEFAULT_OPUS_MODEL, 'MiniMax-M3.1-Flash');
    assert.equal(provider.sdkEnv.ANTHROPIC_DEFAULT_SONNET_MODEL, 'MiniMax-M3.1-Flash');
    assert.equal(provider.sdkEnv.ANTHROPIC_DEFAULT_HAIKU_MODEL, 'MiniMax-M3');
  }
});

test('rejects unknown regions', () => {
  assert.throws(
    () => new MiniMaxProvider({ apiKey: 'test-key', region: 'unknown' }),
    /Unknown MiniMax region/
  );
});
