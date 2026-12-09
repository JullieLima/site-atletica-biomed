import Link from "next/link";
import { site } from "@/lib/site";
import { getEvents, getModalities, getPlans, getProducts } from "@/lib/data";
import {
  EmptyState,
  EventCard,
  Grid,
  ModalityCard,
  PlanCard,
  ProductCard,
  SectionHeading,
} from "@/components/ui";

export const revalidate = 60;

export default async function HomePage() {
  const [modalities, plans, events, products] = await Promise.all([
    getModalities(),
    getPlans(),
    getEvents(),
    getProducts(),
  ]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_78%_35%,rgb(var(--violet-deep)/0.7),transparent)]" />
        <div className="container-page grid items-center gap-10 py-14 sm:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eyebrow">{site.hero.eyebrow}</p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              {site.hero.titleStart}{" "}
              <span className="text-brand">{site.hero.titleHighlight}</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted">{site.hero.subtitle}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/cadastro" className="btn-primary">
                Associe-se
              </Link>
              <Link href="/modalidades" className="btn-ghost">
                Ver modalidades
              </Link>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/emblema.png"
              alt="Emblema da A.A.A.B.U.: raposa segurando um microscópio"
              className="h-72 w-auto drop-shadow-[0_20px_60px_rgb(var(--violet)/0.45)] sm:h-[26rem]"
            />
          </div>
        </div>
      </section>

      {/* SOBRE */}
      <section className="container-page section">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{site.about.title}</h2>
            <Link href="/sobre" className="btn-ghost btn-sm mt-6">
              Sobre a atlética
            </Link>
          </div>
          <p className="text-lg leading-relaxed text-muted">{site.about.text}</p>
        </div>
      </section>

      {/* MODALIDADES */}
      <section className="container-page section pt-0">
        <SectionHeading title="Modalidades esportivas" href="/modalidades" linkLabel="Ver modalidades" />
        <Grid>
          {modalities.slice(0, 3).map((m) => (
            <ModalityCard key={m.id} m={m} />
          ))}
        </Grid>
      </section>

      {/* PLANOS */}
      <section className="container-page section pt-0">
        <SectionHeading title="Planos e benefícios" href="/planos" linkLabel="Comparar planos" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <PlanCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      {/* EVENTOS */}
      <section className="container-page section pt-0">
        <SectionHeading title="Próximos eventos" href="/eventos" linkLabel="Abrir agenda" />
        {events.length === 0 ? (
          <EmptyState text="Sem eventos no momento." />
        ) : (
          <Grid>
            {events.slice(0, 3).map((e) => (
              <EventCard key={e.id} e={e} />
            ))}
          </Grid>
        )}
      </section>

      {/* PRODUTOS */}
      <section className="container-page section pt-0">
        <SectionHeading title="Produtos oficiais" href="/loja" linkLabel="Visitar a loja" />
        {products.length === 0 ? (
          <EmptyState text="Sem produtos no momento." />
        ) : (
          <Grid>
            {products.slice(0, 3).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </Grid>
        )}
      </section>

      {/* CTA */}
      <section className="container-page pb-8">
        <div className="relative overflow-hidden rounded-3xl bg-violet-deep px-8 py-14 text-center sm:py-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/emblema-roxo-claro.png"
            alt=""
            aria-hidden
            className="pointer-events-none absolute -right-10 top-1/2 h-[140%] -translate-y-1/2 opacity-20"
          />
          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Faça parte da A.A.A.B.U.</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Confira os planos e escolha como você quer participar.
            </p>
            <Link href="/planos" className="btn-primary mt-8">
              Comparar planos
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
