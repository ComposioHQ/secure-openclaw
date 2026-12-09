import test from 'node:test';
import assert from 'node:assert/strict';
import config from '../config.js';
import { OpencodeProvider } from '../providers/opencode-provider.js';

test('offers verified current MiniMax gateway presets with a valid configured default', () => {
  const provider = new OpencodeProvider(config.agent.opencode);
  const models = provider.getAvailableModels();
  assert.deepEqual(models.filter(model => model.id.includes('minimax')).map(model => model.id), [
    'opencode/minimax-m3.1-flash-free',
    'opencode/minimax-m3'
  ]);
  assert.ok(models.some(model => model.id === provider.getModel()));
  assert.equal(provider.getModel(), 'opencode/gpt-5-nano');
});

test('preserves explicit saved and custom gateway model configuration', () => {
  const provider = new OpencodeProvider({ model: 'opencode/minimax-m2.1-free' });
  assert.equal(provider.getModel(), 'opencode/minimax-m2.1-free');
  provider.setModel('custom/model');
  assert.equal(provider.getModel(), 'custom/model');
});
