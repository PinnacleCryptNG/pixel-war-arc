import type { AomiWidgetProps } from '@aomi-labs/widget';

function readEnv(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Guest mode is the default. Set the optional Vite variables only to point at
 * another Aomi deployment, another public agent, or a private agent key.
 */
export function aomiWidgetProps(): Pick<AomiWidgetProps, 'baseUrl' | 'agent' | 'clientOptions'> {
  const baseUrl = readEnv(import.meta.env.VITE_AOMI_BASE_URL);
  const agent = readEnv(import.meta.env.VITE_AOMI_AGENT);
  const apiKey = readEnv(import.meta.env.VITE_AOMI_API_KEY);

  return {
    ...(baseUrl ? { baseUrl } : {}),
    ...(agent ? { agent } : {}),
    ...(apiKey ? { clientOptions: { apiKey } } : {}),
  };
}
