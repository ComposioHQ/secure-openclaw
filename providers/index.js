import { ClaudeProvider } from './claude-provider.js';
import { MiniMaxProvider } from './minimax-provider.js';
import { OpencodeProvider } from './opencode-provider.js';

// Provider registry
const providers = {
  claude: ClaudeProvider,
  minimax: MiniMaxProvider,
  opencode: OpencodeProvider
};

// Provider instance cache
const providerInstances = new Map();

/**
 * Get a provider instance by name
 * Instances are cached and reused
 *
 * @param {string} providerName - 'claude', 'minimax', or 'opencode'
 * @param {Object} [config] - Provider configuration
 * @returns {BaseProvider} Provider instance
 */
export function getProvider(providerName, config = {}) {
  const name = providerName?.toLowerCase() || 'claude';

  if (!providers[name]) {
    throw new Error(`Unknown provider: ${name}. Available providers: ${Object.keys(providers).join(', ')}`);
  }

  // Check cache
  const cacheKey = `${name}:${JSON.stringify(config)}`;
  if (providerInstances.has(cacheKey)) {
    return providerInstances.get(cacheKey);
  }

  // Create new instance
  const ProviderClass = providers[name];
  const instance = new ProviderClass(config);
  providerInstances.set(cacheKey, instance);

  return instance;
}

/**
 * Get list of available provider names
 * @returns {string[]}
 */
export function getAvailableProviders() {
  return Object.keys(providers);
}

/**
 * Clear provider instance cache
 */
export async function clearProviderCache() {
  for (const instance of providerInstances.values()) {
    if (instance.cleanup) {
      await instance.cleanup();
    }
  }
  providerInstances.clear();
}

export { ClaudeProvider } from './claude-provider.js';
export { MiniMaxProvider } from './minimax-provider.js';
export { OpencodeProvider } from './opencode-provider.js';
export { BaseProvider } from './base-provider.js';
