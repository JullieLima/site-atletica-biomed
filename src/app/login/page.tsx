"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const emailInput = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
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

  async function onForgotPassword() {
    setError(null);
    setMessage(null);
    if (!emailInput.current?.reportValidity()) return;

    const sb = getSupabase();
    if (!sb) return setError("A recuperação de senha ainda não está disponível.");

    setResetLoading(true);
    try {
      const { error: resetError } = await sb.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      });

      if (resetError) {
        const reason = resetError.message.toLowerCase();
        if (reason.includes("unexpected token '<'") || reason.includes('unexpected token "<"')) {
          setError("A API do Supabase respondeu uma página HTML em vez de JSON. Confira se NEXT_PUBLIC_SUPABASE_URL contém a Project URL correta (não a URL do site) e, no Netlify, publique novamente após corrigir as variáveis de ambiente.");
        } else if (reason.includes("redirect")) {
          setError("A URL de redefinição não está autorizada no Supabase. Adicione a URL desta página em Authentication → URL Configuration → Redirect URLs.");
        } else if (reason.includes("rate limit") || reason.includes("too many requests")) {
          setError("O limite de envio de e-mails do Supabase foi atingido. Aguarde e tente novamente.");
        } else {
          setError(`O Supabase não aceitou o pedido de redefinição: ${resetError.message}`);
        }
        return;
      }

      setMessage("Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha. Confira também a caixa de spam.");
    } catch {
      setError("Não foi possível conectar ao serviço. Tente novamente.");
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <section className="container-page section flex justify-center">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-5">
        <h1 className="text-2xl font-extrabold tracking-tight">Entrar</h1>
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <input ref={emailInput} id="email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="senha">Senha</label>
          <input id="senha" className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        <div className="-mt-2 text-right">
          <button
            type="button"
            className="text-sm text-brand hover:underline disabled:opacity-60"
            onClick={onForgotPassword}
            disabled={loading || resetLoading}
          >
            {resetLoading ? "Enviando link…" : "Esqueceu a senha?"}
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        {message && (
          <div role="status" className="space-y-2 text-sm">
            <p className="text-brand">{message}</p>
            <p className="text-muted">
              Se o e-mail não chegar, o administrador deve verificar o SMTP e os limites de envio em Authentication no Supabase.
            </p>
          </div>
        )}
        <button className="btn-primary w-full" disabled={loading || resetLoading}>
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
