import type { Metadata } from "next";
import { getPlans } from "@/lib/data";
import { PageHero, PlanCard } from "@/components/ui";

export const revalidate = 60;
export const metadata: Metadata = { title: "Planos e benefícios" };

export default async function PlanosPage() {
  const plans = await getPlans();
  return (
    <>
      <PageHero title="Planos e benefícios" subtitle="Escolha como você quer participar da A.A.A.B.U." />
      <section className="container-page section">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((p) => (
            <PlanCard key={p.id} p={p} />
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-sm text-muted">
          O pagamento é concluído pelo WhatsApp da atlética (Pix ou link para cartão). Depois que a diretoria
          confirmar, sua carteirinha digital e a área do associado são liberadas.
        </p>
      </section>
    </>
  );
}
