"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    const sb = getSupabase();
    if (!sb) {
      setError("A redefinição de senha ainda não está disponível.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await sb.auth.updateUser({ password });

      if (updateError) {
        setError("O link pode ter expirado ou ser inválido. Solicite uma nova redefinição de senha.");
        return;
      }

      setUpdated(true);
    } catch {
      setError("Não foi possível conectar ao serviço. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (updated) {
    return (
      <section className="container-page section flex justify-center">
        <div className="card w-full max-w-md space-y-5 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Senha atualizada</h1>
          <p className="text-sm text-muted">Sua senha foi redefinida com sucesso. Você já pode entrar com a nova senha.</p>
          <button className="btn-primary w-full" onClick={() => router.push("/login")}>
            Ir para o login
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page section flex justify-center">
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-5">
        <h1 className="text-2xl font-extrabold tracking-tight">Redefinir senha</h1>
        <p className="text-sm text-muted">Crie uma nova senha para sua conta.</p>
        <div>
          <label className="label" htmlFor="nova-senha">Nova senha</label>
          <input
            id="nova-senha"
            className="input"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="confirmar-senha">Confirme a nova senha</label>
          <input
            id="confirmar-senha"
            className="input"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Salvando…" : "Salvar nova senha"}
        </button>
        <p className="text-center text-sm text-muted">
          <Link href="/login" className="text-brand hover:underline">Voltar ao login</Link>
        </p>
      </form>
    </section>
  );
}
