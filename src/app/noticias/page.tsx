import type { Metadata } from "next";
import { getNews } from "@/lib/data";
import { EmptyState, Grid, NewsCard, PageHero } from "@/components/ui";

export const revalidate = 60;
export const metadata: Metadata = { title: "Notícias" };

export default async function NoticiasPage() {
  const items = await getNews();
  return (
    <>
      <PageHero title="Notícias" subtitle="Novidades e comunicados da atlética." />
      <section className="container-page section">
        {items.length === 0 ? (
          <EmptyState text="Ainda não há notícias publicadas." />
        ) : (
          <Grid>
            {items.map((n) => (
              <NewsCard key={n.id} n={n} />
            ))}
          </Grid>
        )}
      </section>
    </>
  );
}
