export class ConfigError extends Error {}

export interface AppConfig {
  apiBaseUrl: string;
  apiToken: string;
}

export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const apiBaseUrl = env.VITE_API_BASE_URL || 'http://localhost:3000';
  const apiToken = env.VITE_API_TOKEN ?? '';
  if (!apiToken) {
    throw new ConfigError('VITE_API_TOKEN is not set. Copy .env.example to .env and set it.');
  }
  return { apiBaseUrl, apiToken };
}

export const config = loadConfig(import.meta.env as unknown as Record<string, string | undefined>);
