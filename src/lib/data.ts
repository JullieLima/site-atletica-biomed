import { getSupabase } from "./supabase";

export type Modality = {
  id: string;
  name: string;
  description: string | null;
  schedule: string | null;
  image_url: string | null;
};

export type Plan = {
  id: string;
  slug: string;
  name: string;
  price_cents: number;
  months: number;
  benefits: string[];
};

export type EventItem = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  location: string | null;
  image_url: string | null;
  ticket_url: string | null;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price_cents: number;
  image_url: string | null;
  buy_url: string | null;
};

export type NewsItem = {
  id: string;
  title: string;
  summary: string | null;
  body: string | null;
  published_at: string;
  image_url: string | null;
};

export type Photo = { id: string; album_id: string; image_url: string };

export type Album = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
  photos: Photo[];
};

// Reserva: usada só se o Supabase ainda não estiver configurado ou se a tabela estiver vazia.
const fallbackModalities: Modality[] = [
  { id: "volei-feminino", name: "Vôlei feminino", description: "Equipe feminina de vôlei da A.A.A.B.U.", schedule: null, image_url: null },
];

const socioBenefits = (semestral: boolean) => [
  "Recebe uma carteirinha digital de sócio da A.A.A.B.U.",
  semestral
    ? "Preços especiais no plano, nos produtos e eventos da A.A.A.B.U."
    : "Preços especiais nos produtos e eventos da A.A.A.B.U.",
  "Descontos nas empresas parceiras mediante apresentação da carteirinha.",
];
const atletaBenefits = (semestral: boolean) => [
  "Garante o acesso livre aos treinos de todas as modalidades da A.A.A.B.U.",
  semestral
    ? "Preços especiais no plano, nos produtos e eventos da A.A.A.B.U."
    : "Preços especiais nos produtos e eventos da A.A.A.B.U.",
  "Descontos nas empresas parceiras mediante apresentação da carteirinha.",
];

const fallbackPlans: Plan[] = [
  { id: "1", slug: "socio-mensal", name: "Sócio A.A.A.B.U. Mensal", price_cents: 2000, months: 1, benefits: socioBenefits(false) },
  { id: "2", slug: "socio-semestral", name: "Sócio A.A.A.B.U. Semestral", price_cents: 9000, months: 6, benefits: socioBenefits(true) },
  { id: "3", slug: "atleta-mensal", name: "Atleta A.A.A.B.U. Mensal", price_cents: 5000, months: 1, benefits: atletaBenefits(false) },
  { id: "4", slug: "atleta-semestral", name: "Atleta A.A.A.B.U. Semestral", price_cents: 27000, months: 6, benefits: atletaBenefits(true) },
];

async function load<T>(
  table: string,
  orderBy: string,
  fallback: T[],
  ascending = true
): Promise<T[]> {
  const sb = getSupabase();
  if (!sb) return fallback;
  const { data, error } = await sb.from(table).select("*").order(orderBy, { ascending });
  if (error || !data || data.length === 0) return fallback;
  return data as T[];
}

export const getModalities = () => load<Modality>("modalities", "sort_order", fallbackModalities);
export const getPlans = () => load<Plan>("plans", "sort_order", fallbackPlans);
export const getProducts = () => load<Product>("products", "sort_order", []);
export const getNews = () => load<NewsItem>("news", "published_at", [], false);

export async function getEvents(): Promise<EventItem[]> {
  const sb = getSupabase();
  if (!sb) return [];
  // Só eventos de hoje em diante
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const { data, error } = await sb
    .from("events")
    .select("*")
    .gte("starts_at", startOfToday.toISOString())
    .order("starts_at", { ascending: true });
  if (error || !data) return [];
  return data as EventItem[];
}

export async function getNewsItem(id: string): Promise<NewsItem | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.from("news").select("*").eq("id", id).maybeSingle();
  return (data as NewsItem) ?? null;
}

export async function getAlbums(): Promise<Album[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("albums")
    .select("*, photos:album_photos(*)")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data as Album[];
}

export const formatPrice = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const cycleLabel = (months: number) =>
  months === 1 ? "A cada 1 mês" : `A cada ${months} meses`;
