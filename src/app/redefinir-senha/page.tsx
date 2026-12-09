"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Phase = "checking" | "ready" | "invalid" | "done";

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // O link do e-mail traz uma sessão temporária de recuperação na URL.
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setPhase("invalid");
      return;
    }
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session)) setPhase("ready");
    });
    // Se o evento já passou antes da página carregar, a sessão já existe.
    sb.auth.getSession().then(({ data }) => {
      if (data.session) setPhase("ready");
    });
    // Sem sessão depois de alguns segundos: link inválido ou expirado.
    const t = setTimeout(() => setPhase((p) => (p === "checking" ? "invalid" : p)), 4000);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) return setError("A senha precisa ter pelo menos 6 caracteres.");
    if (password !== confirm) return setError("As senhas não são iguais.");
    const sb = getSupabase();
    if (!sb) return;
    setLoading(true);
    const { error: err } = await sb.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      return setError(
        /different|same/i.test(err.message)
          ? "Escolha uma senha diferente da anterior."
          : "Não foi possível alterar a senha. Peça um novo link e tente de novo."
      );
    }
    setPhase("done");
    setTimeout(() => router.push("/area-do-associado"), 2000);
  }

  return (
    <section className="container-page section flex justify-center">
      {phase === "checking" && <p className="text-muted">Verificando o link…</p>}

      {phase === "invalid" && (
        <div className="card w-full max-w-md text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Link inválido ou expirado</h1>
          <p className="mt-3 text-muted">Peça um novo link de recuperação para continuar.</p>
          <Link href="/recuperar-senha" className="btn-primary mt-6">
            Pedir novo link
          </Link>
        </div>
      )}

      {phase === "done" && (
        <div className="card w-full max-w-md text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Senha alterada!</h1>
          <p className="mt-3 text-muted">Estamos te levando para a sua área.</p>
        </div>
      )}

      {phase === "ready" && (
        <form onSubmit={onSubmit} className="card w-full max-w-md space-y-5">
          <h1 className="text-2xl font-extrabold tracking-tight">Criar nova senha</h1>
          <div>
            <label className="label" htmlFor="nova">Nova senha (mínimo 6 caracteres)</label>
            <input
              id="nova"
              className="input"
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="label" htmlFor="confirmar">Repita a nova senha</label>
            <input
              id="confirmar"
              className="input"
              type="password"
              minLength={6}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "Salvando…" : "Salvar nova senha"}
          </button>
        </form>
      )}
    </section>
  );
}
