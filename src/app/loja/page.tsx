import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { EmptyState, Grid, PageHero, ProductCard } from "@/components/ui";

export const revalidate = 60;
export const metadata: Metadata = { title: "Loja" };

export default async function LojaPage() {
  const items = await getProducts();
  return (
    <>
      <PageHero title="Produtos oficiais" subtitle="Produtos oficiais da A.A.A.B.U." />
      <section className="container-page section">
        {items.length === 0 ? (
          <EmptyState text="Sem produtos no momento." />
        ) : (
          <Grid>
            {items.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </Grid>
        )}
      </section>
    </>
  );
}
