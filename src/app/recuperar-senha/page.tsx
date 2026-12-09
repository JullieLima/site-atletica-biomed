"use client";

import Link from "next/link";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const sb = getSupabase();
    if (!sb) return setError("A recuperação de senha ainda não está disponível.");
    setLoading(true);
    const { error: err } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    setLoading(false);
    if (err) {
      console.error("Falha ao enviar o e-mail de recuperação:", err.message);
      return setError(
        /rate limit|too many|seconds/i.test(err.message)
          ? "Muitos pedidos seguidos. Aguarde alguns minutos e tente de novo."
          : "Não foi possível enviar o e-mail agora. Tente de novo mais tarde ou fale com a atlética pelo WhatsApp."
      );
    }
    // E-mail sem cadastro também cai aqui (o Supabase não avisa): resposta neutra
    setSent(true);
  }

  if (sent) {
    return (
      <section className="container-page section flex justify-center">
        <div className="card w-full max-w-md text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Confira seu e-mail</h1>
          <p className="mt-3 text-muted">
            Se <strong className="text-ink">{email}</strong> tiver cadastro, enviamos um link para criar uma nova
            senha. Olhe também a caixa de spam.
          </p>
          <Link href="/login" className="btn-ghost btn-sm mt-6">
            Voltar ao login
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page section flex justify-center">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Recuperar senha</h1>
          <p className="mt-2 text-sm text-muted">
            Informe o e-mail do cadastro e enviaremos um link para criar uma nova senha.
          </p>
        </div>
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <input
            id="email"
            className="input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Enviando…" : "Enviar link"}
        </button>
        <p className="text-center text-sm text-muted">
          <Link href="/login" className="text-brand hover:underline">
            Voltar ao login
          </Link>
        </p>
      </form>
    </section>
  );
}