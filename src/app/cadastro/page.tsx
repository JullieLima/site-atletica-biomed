"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { formatPrice, getPlans, cycleLabel, type Plan } from "@/lib/data";
import { whatsappLink } from "@/lib/site";

type Pay = "pix" | "cartao";
const payLabel: Record<Pay, string> = { pix: "Pix", cartao: "Link para cartão" };

function CadastroForm() {
  const params = useSearchParams();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [form, setForm] = useState({ nome: "", email: "", telefone: "", ra: "", periodo: "", password: "" });
  const [planSlug, setPlanSlug] = useState(params.get("plano") ?? "");
  const [pay, setPay] = useState<Pay | "">("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [waUrl, setWaUrl] = useState<string | null>(null);

  useEffect(() => {
    getPlans().then(setPlans);
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const plan = plans.find((p) => p.slug === planSlug);
    if (!plan) return setError("Escolha um plano.");
    if (!pay) return setError("Escolha a forma de pagamento.");
    if (!consent) return setError("É preciso aceitar os termos e a política de privacidade.");

    const sb = getSupabase();
    if (!sb) return setError("O cadastro ainda não está disponível. Tente novamente mais tarde.");

    setLoading(true);
    const { data, error: err } = await sb.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: {
          nome: form.nome.trim(),
          telefone: form.telefone.trim(),
          ra: form.ra.trim(),
          periodo: form.periodo.trim(),
          plano_slug: plan.slug,
          forma_pagamento: pay,
          consentimento: "true",
        },
        emailRedirectTo: `${window.location.origin}/area-do-associado`,
      },
    });
    setLoading(false);

    if (err) {
      console.error("Erro no cadastro:", err.message);
      const m = err.message;
      setError(
        /already registered|already been registered|user_already_exists/i.test(m)
          ? "Este e-mail já tem cadastro. Use a opção Entrar."
          : /password/i.test(m)
          ? "A senha não foi aceita. Use pelo menos 6 caracteres."
          : /rate limit|too many|seconds/i.test(m)
          ? "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo."
          : /sending|smtp|confirmation email/i.test(m)
          ? "Não foi possível enviar o e-mail de confirmação, então o cadastro não foi criado. Fale com a atlética pelo WhatsApp."
          : `Não foi possível concluir o cadastro. (${m})`
      );
      return;
    }
    // E-mail que já existe: o Supabase devolve um usuário sem identidades, sem erro
    if (!data.user || data.user.identities?.length === 0) {
      setError("Este e-mail já tem cadastro. Use a opção Entrar.");
      return;
    }

    const msg =
      `Olá! Acabei de me cadastrar no site da A.A.A.B.U.\n` +
      `Nome: ${form.nome.trim()}\n` +
      `Plano: ${plan.name} (${formatPrice(plan.price_cents)})\n` +
      `Forma de pagamento: ${payLabel[pay]}\n` +
      `Gostaria de concluir o pagamento.`;
    const url = whatsappLink(msg);
    setWaUrl(url);
    setTimeout(() => {
      window.location.href = url;
    }, 2500);
  }

  if (waUrl) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">Cadastro enviado!</h1>
        <p className="mt-3 text-muted">
          Estamos abrindo o WhatsApp da atlética para você concluir o pagamento. Assim que um administrador
          confirmar, sua carteirinha e a área do associado são liberadas.
        </p>
        <a href={waUrl} className="btn-primary mt-6">
          Abrir WhatsApp agora
        </a>
        <p className="mt-5 text-xs text-muted">
          Se pedirmos confirmação por e-mail, confira também a caixa de spam.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-2xl space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Associe-se</h1>
        <p className="mt-2 text-muted">Preencha seus dados, escolha o plano e a forma de pagamento.</p>
      </div>

      <fieldset className="space-y-4">
        <legend className="eyebrow mb-2">1. Seus dados</legend>
        <div>
          <label className="label" htmlFor="nome">Nome completo</label>
          <input id="nome" className="input" required value={form.nome} onChange={set("nome")} autoComplete="name" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="email">E-mail</label>
            <input id="email" type="email" className="input" required value={form.email} onChange={set("email")} autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="tel">Telefone (WhatsApp)</label>
            <input id="tel" type="tel" className="input" required placeholder="(34) 9 0000-0000" value={form.telefone} onChange={set("telefone")} autoComplete="tel" />
          </div>
          <div>
            <label className="label" htmlFor="ra">RA</label>
            <input id="ra" className="input" required value={form.ra} onChange={set("ra")} />
          </div>
          <div>
            <label className="label" htmlFor="periodo">Período</label>
            <input id="periodo" className="input" required placeholder="Ex.: 3º" value={form.periodo} onChange={set("periodo")} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="senha">Senha de acesso (mínimo 6 caracteres)</label>
          <input id="senha" type="password" minLength={6} className="input" required value={form.password} onChange={set("password")} autoComplete="new-password" />
        </div>
      </fieldset>

      <fieldset>
        <legend className="eyebrow mb-4">2. Plano</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {plans.map((p) => (
            <label
              key={p.slug}
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                planSlug === p.slug ? "border-brand bg-brand/10" : "border-line hover:border-muted"
              }`}
            >
              <input
                type="radio"
                name="plano"
                value={p.slug}
                checked={planSlug === p.slug}
                onChange={() => setPlanSlug(p.slug)}
                className="sr-only"
              />
              <span className="block text-sm font-bold uppercase leading-snug">{p.name}</span>
              <span className="mt-1 block text-xl font-extrabold">{formatPrice(p.price_cents)}</span>
              <span className="text-xs text-muted">{cycleLabel(p.months)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="eyebrow mb-4">3. Forma de pagamento</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["pix", "cartao"] as Pay[]).map((k) => (
            <label
              key={k}
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                pay === k ? "border-brand bg-brand/10" : "border-line hover:border-muted"
              }`}
            >
              <input type="radio" name="pagamento" value={k} checked={pay === k} onChange={() => setPay(k)} className="sr-only" />
              <span className="block font-bold">{payLabel[k]}</span>
              <span className="text-xs text-muted">
                {k === "pix" ? "Você recebe a chave pelo WhatsApp." : "Você recebe o link de pagamento pelo WhatsApp."}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          O pagamento é concluído no WhatsApp da atlética. A área do associado só é liberada depois da confirmação
          por um administrador.
        </p>
      </fieldset>

      <div className="space-y-5">
        <label className="flex items-start gap-3 text-sm text-muted">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#40B93C]" />
          <span>
            Li e aceito os{" "}
            <Link href="/termos" target="_blank" className="text-brand hover:underline">
              termos e a política de privacidade
            </Link>{" "}
            e autorizo o uso dos meus dados para a associação.
          </span>
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button className="btn-primary w-full sm:w-auto" disabled={loading}>
          {loading ? "Enviando…" : "Concluir cadastro e ir para o WhatsApp"}
        </button>
        <p className="text-sm text-muted">
          Já tem conta?{" "}
          <Link href="/login" className="text-brand hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </form>
  );
}

export default function CadastroPage() {
  return (
    <section className="container-page section">
      <Suspense fallback={<p className="text-muted">Carregando…</p>}>
        <CadastroForm />
      </Suspense>
    </section>
  );
}
