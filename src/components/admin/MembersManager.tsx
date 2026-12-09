"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { getPlans, type Plan } from "@/lib/data";
import { whatsappLink } from "@/lib/site";

type Member = {
  id: string;
  email: string | null;
  nome: string | null;
  telefone: string | null;
  ra: string | null;
  periodo: string | null;
  plano_slug: string | null;
  forma_pagamento: string | null;
  status: "pendente" | "ativo" | "inativo";
  ativo_ate: string | null;
  numero_socio: number | null;
  is_admin: boolean;
  created_at: string;
};

const filters = ["todos", "pendente", "ativo", "inativo"] as const;
const badge: Record<Member["status"], string> = {
  pendente: "bg-accent/20 text-accent",
  ativo: "bg-brand/20 text-brand",
  inativo: "bg-white/10 text-muted",
};

const waDigits = (tel: string | null) => {
  const d = (tel ?? "").replace(/\D/g, "");
  return d.startsWith("55") ? d : `55${d}`;
};

export default function MembersManager() {
  const [members, setMembers] = useState<Member[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof filters)[number]>("pendente");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    const [{ data, error }, { data: userData, error: userError }] = await Promise.all([
      sb.from("profiles").select("*").order("created_at", { ascending: false }),
      sb.auth.getUser(),
    ]);
    if (error || userError) {
      setMsg(error?.message ?? userError?.message ?? "Não foi possível carregar os associados.");
      return;
    }
    setCurrentUserId(userData.user?.id ?? null);
    setMembers((data as Member[]) ?? []);
  }, []);

  useEffect(() => {
    load();
    getPlans().then(setPlans);
  }, [load]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return members.filter(
      (m) =>
        (filter === "todos" || m.status === filter) &&
        (!term ||
          [m.nome, m.email, m.ra, m.telefone].some((v) => (v ?? "").toLowerCase().includes(term)))
    );
  }, [members, filter, q]);

  async function rpc(fn: "admin_activate_member" | "admin_deactivate_member", id: string) {
    const sb = getSupabase();
    if (!sb) return;
    setMsg(null);
    const { error } = await sb.rpc(fn, { member: id });
    if (error) setMsg(error.message);
    load();
  }

  async function toggleAdmin(member: Member) {
    const makeAdmin = !member.is_admin;
    const action = makeAdmin ? "tornar administrador" : "remover o acesso administrativo de";
    if (!window.confirm(`Deseja ${action} ${member.nome ?? member.email ?? "este associado"}?`)) return;

    const sb = getSupabase();
    if (!sb) return;
    setMsg(null);
    setBusyId(member.id);
    try {
      const { error } = await sb.rpc("admin_set_member_admin", {
        p_member: member.id,
        p_make_admin: makeAdmin,
      });
      if (error) {
        setMsg(error.message);
        return;
      }
      await load();
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Não foi possível atualizar o acesso administrativo.");
    } finally {
      setBusyId(null);
    }
  }

  const planName = (slug: string | null) => plans.find((p) => p.slug === slug)?.name ?? "-";

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn btn-sm capitalize ${filter === f ? "bg-brand text-brand-ink" : "border border-line text-muted hover:text-ink"}`}
            >
              {f} ({f === "todos" ? members.length : members.filter((m) => m.status === f).length})
            </button>
          ))}
        </div>
        <input
          className="input w-full min-w-0 sm:w-auto sm:min-w-[14rem] sm:flex-1"
          placeholder="Buscar nome, e-mail, RA…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {msg && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {msg}
        </p>
      )}

      <ul className="mt-6 divide-y divide-line">
        {shown.length === 0 && <li className="py-6 text-sm text-muted">Nenhum associado nesta lista.</li>}
        {shown.map((m) => (
          <li key={m.id} className="py-5">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
              <div className="min-w-0">
                <p className="font-semibold">
                  {m.nome ?? "(sem nome)"}{" "}
                  <span className={`ml-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge[m.status]}`}>
                    {m.status}
                  </span>
                  {m.is_admin && <span className="ml-2 text-xs text-muted">admin</span>}
                </p>
                <p className="mt-1 break-all text-xs text-muted">
                  {m.email} · {m.telefone ?? "sem telefone"} · RA {m.ra ?? "-"} · {m.periodo ?? "-"}º período
                </p>
                <p className="mt-1 text-xs text-muted">
                  {planName(m.plano_slug)} · pagamento: {m.forma_pagamento === "cartao" ? "cartão" : m.forma_pagamento ?? "-"}
                  {m.ativo_ate && ` · válido até ${new Date(m.ativo_ate + "T12:00:00").toLocaleDateString("pt-BR")}`}
                </p>
              </div>
              <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
                {m.telefone && (
                  <a
                    className="btn-ghost btn-sm"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={whatsappLink(`Olá, ${m.nome ?? ""}! Aqui é da A.A.A.B.U.`, waDigits(m.telefone))}
                  >
                    WhatsApp
                  </a>
                )}
                <button className="btn-primary btn-sm" onClick={() => rpc("admin_activate_member", m.id)}>
                  {m.status === "ativo" ? "Renovar plano" : "Confirmar pagamento"}
                </button>
                {m.status === "ativo" && (
                  <button className="btn-ghost btn-sm" onClick={() => rpc("admin_deactivate_member", m.id)}>
                    Desativar
                  </button>
                )}
                {m.id !== currentUserId && (
                  <button
                    className="btn-ghost btn-sm"
                    onClick={() => toggleAdmin(m)}
                    disabled={busyId === m.id}
                  >
                    {busyId === m.id ? "Salvando…" : m.is_admin ? "Remover admin" : "Tornar admin"}
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
