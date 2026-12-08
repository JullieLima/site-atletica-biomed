import type { Metadata } from "next";
import { getModalities } from "@/lib/data";
import { Grid, ModalityCard, PageHero } from "@/components/ui";

export const revalidate = 60;
export const metadata: Metadata = { title: "Modalidades" };

export default async function ModalidadesPage() {
  const items = await getModalities();
  return (
    <>
      <PageHero title="Modalidades" subtitle="Conheça as equipes, os horários de treino e como participar." />
      <section className="container-page section">
        <Grid>
          {items.map((m) => (
            <ModalityCard key={m.id} m={m} />
          ))}
        </Grid>
      </section>
    </>
  );
}
