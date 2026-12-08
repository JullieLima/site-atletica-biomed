import type { Metadata } from "next";
import { getEvents } from "@/lib/data";
import { EmptyState, EventCard, Grid, PageHero } from "@/components/ui";

export const revalidate = 60;
export const metadata: Metadata = { title: "Eventos" };

export default async function EventosPage() {
  const items = await getEvents();
  return (
    <>
      <PageHero title="Eventos" subtitle="Agenda de festas, campeonatos e encontros." />
      <section className="container-page section">
        {items.length === 0 ? (
          <EmptyState text="Sem eventos no momento." />
        ) : (
          <Grid>
            {items.map((e) => (
              <EventCard key={e.id} e={e} />
            ))}
          </Grid>
        )}
      </section>
    </>
  );
}
