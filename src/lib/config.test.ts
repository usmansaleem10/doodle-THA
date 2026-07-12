import { describe, it, expect } from 'vitest';
import { loadConfig, ConfigError } from './config';

describe('loadConfig', () => {
  it('reads base url and token from env', () => {
    const loaded = loadConfig({ VITE_API_BASE_URL: 'http://x:3000', VITE_API_TOKEN: 't' });
    expect(loaded).toEqual({ apiBaseUrl: 'http://x:3000', apiToken: 't' });
  });

  it('defaults the base url when not provided', () => {
    const loaded = loadConfig({ VITE_API_TOKEN: 't' });
    expect(loaded.apiBaseUrl).toBe('http://localhost:3000');
  });

  it('throws a ConfigError when the token is missing', () => {
    expect(() => loadConfig({ VITE_API_TOKEN: '' })).toThrow(ConfigError);
    expect(() => loadConfig({ VITE_API_TOKEN: '' })).toThrow(/VITE_API_TOKEN/);
  });
});
