import { createClient, SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

const createMissingConfigHandler = (message: string): any => {
  const handler: ProxyHandler<any> = {
    get: () => new Proxy(() => {}, handler),
    apply: () => {
      throw new Error(message);
    }
  };
  return new Proxy(() => {}, handler);
};

/**
 * Lazy-initialized Supabase client to prevent crashes when environment variables are missing.
 */
export const supabase = new Proxy({} as SupabaseClient, {
  get(target, prop, receiver) {
    const url = process.env.VITE_SUPABASE_URL;
    const key = process.env.VITE_SUPABASE_ANON_KEY;

    if (!url || !url.startsWith('http') || !key) {
      const msg = 'Supabase configuration is missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the Secrets panel.';
      return createMissingConfigHandler(msg)[prop];
    }

    if (!client) {
      client = createClient(url, key);
    }
    
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  }
});

export const isSupabaseConfigured = () => {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  return !!(url && url.startsWith('http') && key);
};
