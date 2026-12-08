"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { getPlans, type Plan } from "@/lib/data";
import { site, whatsappLink } from "@/lib/site";

type Profile = {
  nome: string | null;
  email: string | null;
  ra: string | null;
  periodo: string | null;
  plano_slug: string | null;
  forma_pagamento: string | null;
  status: "pendente" | "ativo" | "inativo";
  ativo_ate: string | null;
  numero_socio: number | null;
  is_admin: boolean;
};

export default function AreaDoAssociadoPage() {
  const [loading, setLoading] = useState(true);
  const [logged, setLogged] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await sb.auth.getUser();
      if (data.user) {
        setLogged(true);
        const { data: p } = await sb.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
        const prof = p as Profile | null;
        setProfile(prof);
        if (prof?.plano_slug) {
          const plans = await getPlans();
          setPlan(plans.find((x) => x.slug === prof.plano_slug) ?? null);
        }
      }
      setLoading(false);
    })();
  }, []);

  async function logout() {
    await getSupabase()?.auth.signOut();
    window.location.href = "/";
  }

  if (loading) return <p className="container-page section text-muted">Carregando…</p>;

  if (!logged) {
    return (
      <section className="container-page section">
        <div className="card mx-auto max-w-md text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Área do associado</h1>
          <p className="mt-3 text-muted">Entre na sua conta para acessar sua carteirinha.</p>
          <Link href="/login" className="btn-primary mt-6">
            Entrar
          </Link>
        </div>
      </section>
    );
  }

  const first = profile?.nome?.split(" ")[0];
  const validade = profile?.ativo_ate
    ? new Date(profile.ativo_ate + "T12:00:00").toLocaleDateString("pt-BR")
    : null;

  return (
    <section className="container-page section">
      <div className="mx-auto max-w-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Área do associado</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Olá{first ? `, ${first}` : ""}!</h1>
          </div>
          <button onClick={logout} className="btn-ghost btn-sm">
            Sair
          </button>
        </div>

        {profile?.is_admin && (
          <Link href="/admin" className="btn-primary btn-sm mt-6">
            Abrir painel administrativo
          </Link>
        )}

        {/* PENDENTE */}
        {profile?.status === "pendente" && (
          <div className="card mt-8">
            <h2 className="text-lg font-bold">Aguardando confirmação do pagamento</h2>
            <p className="mt-2 text-sm text-muted">
              Seu cadastro foi recebido. Assim que um administrador confirmar o pagamento
              {plan ? ` do plano ${plan.name}` : ""}, sua carteirinha digital é liberada aqui.
            </p>
            <a
              className="btn-primary btn-sm mt-5"
              target="_blank"
              rel="noopener noreferrer"
              href={whatsappLink(
                `Olá! Sou ${profile.nome ?? ""} e me cadastrei no site da A.A.A.B.U.${plan ? ` (plano ${plan.name})` : ""}. Gostaria de concluir o pagamento.`
              )}
            >
              Falar com a atlética no WhatsApp
            </a>
          </div>
        )}

        {/* INATIVO */}
        {profile?.status === "inativo" && (
          <div className="card mt-8">
            <h2 className="text-lg font-bold">Associação inativa</h2>
            <p className="mt-2 text-sm text-muted">
              Seu plano venceu ou foi desativado. Fale com a atlética para renovar.
            </p>
            <a
              className="btn-primary btn-sm mt-5"
              target="_blank"
              rel="noopener noreferrer"
              href={whatsappLink(`Olá! Sou ${profile.nome ?? ""} e gostaria de renovar minha associação à A.A.A.B.U.`)}
            >
              Renovar pelo WhatsApp
            </a>
          </div>
        )}

        {/* ATIVO: carteirinha digital */}
        {profile?.status === "ativo" && (
          <>
            <div className="relative mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-violet to-violet-deep p-7 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/emblema-verde.png"
                alt=""
                aria-hidden
                className="pointer-events-none absolute -right-6 -top-4 h-[120%] opacity-20"
              />
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/assinatura-biomedicina-uniube.png" alt={site.name} className="h-10 w-auto" />
                <p className="mt-8 text-xs uppercase tracking-[0.18em] text-white/70">Carteirinha de sócio</p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight">{profile.nome}</p>
                <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-white/60">Nº de sócio</dt>
                    <dd className="font-semibold">{String(profile.numero_socio ?? 0).padStart(4, "0")}</dd>
                  </div>
                  <div>
                    <dt className="text-white/60">Válida até</dt>
                    <dd className="font-semibold">{validade ?? "-"}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-white/60">Plano</dt>
                    <dd className="font-semibold">{plan?.name ?? "-"}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted">
              Apresente a carteirinha nas empresas parceiras para obter os descontos.
            </p>
          </>
        )}

        {profile && (
          <dl className="mt-10 grid grid-cols-2 gap-5 text-sm">
            <div>
              <dt className="text-muted">E-mail</dt>
              <dd className="break-all">{profile.email ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-muted">RA / Período</dt>
              <dd>
                {profile.ra ?? "-"} · {profile.periodo ?? "-"}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}
