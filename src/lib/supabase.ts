import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Aceita o nome novo (publishable key) e o antigo (anon key) da chave pública.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

/** Retorna o cliente do Supabase, ou null se as variáveis de ambiente não existirem. */
export function getSupabase(): SupabaseClient | null {
  if (!url || !key) return null;
  if (!client) client = createClient(url, key);
  return client;
}
