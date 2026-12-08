import Link from "next/link";
import type { EventItem, Modality, NewsItem, Plan, Product } from "@/lib/data";
import { cycleLabel, formatDate, formatDateTime, formatPrice } from "@/lib/data";

/** Título de seção. O link vira um botão pequeno (btn-sm). */
export function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="btn-ghost btn-sm">
          {linkLabel ?? "Ver tudo"}
        </Link>
      )}
    </div>
  );
}

export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="container-page pb-4 pt-14 sm:pt-20">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      {subtitle && <p className="mt-4 max-w-2xl text-lg text-muted">{subtitle}</p>}
    </section>
  );
}

/** Estado vazio, com o contorno do emblema como marca d'água. */
export function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line py-14 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/emblema-roxo-claro.png" alt="" className="h-20 w-auto opacity-30" />
      <p className="text-muted">{text}</p>
    </div>
  );
}

export const Grid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
);

function Thumb({ src, alt }: { src: string | null; alt: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
  ) : (
    <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-violet-deep/40" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/emblema-roxo-claro.png" alt="" className="h-2/3 w-auto opacity-40" />
    </div>
  );
}

export function ModalityCard({ m }: { m: Modality }) {
  return (
    <article className="card">
      <Thumb src={m.image_url} alt={m.name} />
      <h3 className="mt-5 text-lg font-bold">{m.name}</h3>
      {m.description && <p className="mt-1 text-sm text-muted">{m.description}</p>}
      {m.schedule && <p className="mt-3 text-xs font-medium text-brand">{m.schedule}</p>}
    </article>
  );
}

export function PlanCard({ p }: { p: Plan }) {
  const isAthlete = p.slug.startsWith("atleta");
  return (
    <article className="card flex flex-col">
      <p className="eyebrow">{cycleLabel(p.months)}</p>
      <h3 className="mt-3 text-lg font-extrabold uppercase leading-snug tracking-tight">{p.name}</h3>
      <p className="mt-4 text-4xl font-extrabold tracking-tight">{formatPrice(p.price_cents)}</p>
      <ul className="mt-6 flex-1 space-y-3 text-sm text-muted">
        {p.benefits.map((b) => (
          <li key={b} className="flex gap-3">
            <span className="mt-0.5 text-brand" aria-hidden>
              ✓
            </span>
            <span>{b}</span>
          </li>
        ))}
      </ul>
      <Link
        href={`/cadastro?plano=${p.slug}`}
        className={`mt-8 ${isAthlete ? "btn-primary" : "btn-ghost"}`}
      >
        Quero este plano
      </Link>
    </article>
  );
}

export function EventCard({ e }: { e: EventItem }) {
  return (
    <article className="card">
      <Thumb src={e.image_url} alt={e.title} />
      <p className="eyebrow mt-5">{formatDateTime(e.starts_at)}</p>
      <h3 className="mt-1 text-lg font-bold">{e.title}</h3>
      {e.location && <p className="text-sm text-muted">{e.location}</p>}
      {e.description && <p className="mt-2 text-sm text-muted">{e.description}</p>}
      {e.ticket_url && (
        <a href={e.ticket_url} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm mt-5">
          Garantir ingresso
        </a>
      )}
    </article>
  );
}

export function ProductCard({ p }: { p: Product }) {
  return (
    <article className="card">
      <Thumb src={p.image_url} alt={p.name} />
      <h3 className="mt-5 text-lg font-bold">{p.name}</h3>
      {p.description && <p className="mt-1 text-sm text-muted">{p.description}</p>}
      <p className="mt-2 font-semibold text-brand">{formatPrice(p.price_cents)}</p>
      {p.buy_url && (
        <a href={p.buy_url} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm mt-4">
          Comprar
        </a>
      )}
    </article>
  );
}

export function NewsCard({ n }: { n: NewsItem }) {
  return (
    <Link href={`/noticias/${n.id}`} className="card block transition hover:bg-surface/70">
      <Thumb src={n.image_url} alt={n.title} />
      <p className="mt-5 text-xs text-muted">{formatDate(n.published_at)}</p>
      <h3 className="mt-1 text-lg font-bold">{n.title}</h3>
      {n.summary && <p className="mt-2 text-sm text-muted">{n.summary}</p>}
    </Link>
  );
}
