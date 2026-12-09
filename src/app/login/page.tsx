"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const sb = getSupabase();
    if (!sb) return setError("O login ainda não está disponível.");
    setLoading(true);
    const { data, error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (err || !data.user) {
      setLoading(false);
      return setError("E-mail ou senha incorretos.");
    }
    // Administradores vão direto para o painel; os demais, para a área do associado
    const { data: prof } = await sb.from("profiles").select("is_admin").eq("id", data.user.id).maybeSingle();
    setLoading(false);
    router.push(prof?.is_admin ? "/admin" : "/area-do-associado");
  }

  return (
    <section className="container-page section flex justify-center">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-5">
        <h1 className="text-2xl font-extrabold tracking-tight">Entrar</h1>
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <input id="email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label !mb-0" htmlFor="senha">Senha</label>
            <Link href="/recuperar-senha" className="text-xs text-brand hover:underline">
              Esqueci minha senha
            </Link>
          </div>
          <input id="senha" className="input mt-1.5" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Entrando…" : "Entrar"}
        </button>
        <p className="text-center text-sm text-muted">
          Ainda não é associado?{" "}
          <Link href="/cadastro" className="text-brand hover:underline">
            Associe-se
          </Link>
        </p>
      </form>
    </section>
  );
}
