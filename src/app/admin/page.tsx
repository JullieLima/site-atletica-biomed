"use client";

import Link from "next/link";
import { useState } from "react";
import { useAdminGuard } from "@/lib/admin";
import ResourceManager from "@/components/admin/ResourceManager";
import MembersManager from "@/components/admin/MembersManager";
import AlbumsManager from "@/components/admin/AlbumsManager";
import { formatDateTime, formatPrice } from "@/lib/data";

const tabs = [
  { id: "associados", label: "Associados" },
  { id: "eventos", label: "Eventos" },
  { id: "produtos", label: "Produtos" },
  { id: "noticias", label: "Notícias" },
  { id: "albuns", label: "Álbuns" },
  { id: "modalidades", label: "Modalidades" },
] as const;

type Tab = (typeof tabs)[number]["id"];

export default function AdminPage() {
  const guard = useAdminGuard();
  const [tab, setTab] = useState<Tab>("associados");

  if (guard === "loading") return <p className="container-page section text-muted">Carregando…</p>;

  if (guard !== "ok") {
    return (
      <section className="container-page section">
        <div className="card mx-auto max-w-md text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Acesso restrito</h1>
          <p className="mt-3 text-muted">
            {guard === "anon" ? "Entre com uma conta de administrador." : "Esta área é só para administradores."}
          </p>
          <Link href={guard === "anon" ? "/login" : "/"} className="btn-primary mt-6">
            {guard === "anon" ? "Entrar" : "Voltar ao site"}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page section">
      <p className="eyebrow">Painel administrativo</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Gerenciar a atlética</h1>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`btn btn-sm ${tab === t.id ? "bg-brand text-brand-ink" : "border border-line text-muted hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-10">
        {tab === "associados" && <MembersManager />}

        {tab === "eventos" && (
          <ResourceManager
            table="events"
            orderBy="starts_at"
            ascending={false}
            newLabel="Novo evento"
            emptyText="Nenhum evento cadastrado. Eventos futuros aparecem na página inicial e na aba Eventos."
            itemTitle={(r) => r.title}
            itemSub={(r) => formatDateTime(r.starts_at) + (r.location ? ` · ${r.location}` : "")}
            fields={[
              { name: "title", label: "Título", type: "text", required: true },
              { name: "starts_at", label: "Data e hora", type: "datetime", required: true },
              { name: "location", label: "Local", type: "text" },
              { name: "description", label: "Descrição", type: "textarea" },
              { name: "image_url", label: "Imagem", type: "image" },
              { name: "ticket_url", label: "Link de ingresso (opcional)", type: "url" },
            ]}
          />
        )}

        {tab === "produtos" && (
          <ResourceManager
            table="products"
            orderBy="created_at"
            newLabel="Novo produto"
            emptyText="Nenhum produto cadastrado. Produtos aparecem na página inicial e na aba Produtos."
            itemTitle={(r) => r.name}
            itemSub={(r) => formatPrice(r.price_cents)}
            fields={[
              { name: "name", label: "Nome", type: "text", required: true },
              { name: "price_cents", label: "Preço (R$)", type: "money", required: true },
              { name: "description", label: "Descrição", type: "textarea" },
              { name: "image_url", label: "Imagem", type: "image" },
              { name: "buy_url", label: "Link de compra (opcional)", type: "url" },
            ]}
          />
        )}

        {tab === "noticias" && (
          <ResourceManager
            table="news"
            orderBy="published_at"
            newLabel="Novo post"
            emptyText="Nenhuma notícia publicada."
            itemTitle={(r) => r.title}
            itemSub={(r) => new Date(r.published_at).toLocaleDateString("pt-BR")}
            fields={[
              { name: "title", label: "Título", type: "text", required: true },
              { name: "summary", label: "Resumo (aparece no card)", type: "text" },
              { name: "body", label: "Texto completo", type: "textarea" },
              { name: "image_url", label: "Imagem de capa", type: "image" },
            ]}
          />
        )}

        {tab === "albuns" && <AlbumsManager />}

        {tab === "modalidades" && (
          <ResourceManager
            table="modalities"
            orderBy="sort_order"
            ascending
            newLabel="Nova modalidade"
            emptyText="Nenhuma modalidade cadastrada."
            itemTitle={(r) => r.name}
            itemSub={(r) => r.schedule ?? ""}
            fields={[
              { name: "name", label: "Nome", type: "text", required: true },
              { name: "description", label: "Descrição", type: "textarea" },
              { name: "schedule", label: "Horário de treino", type: "text", placeholder: "Ter e Qui · 20h" },
              { name: "image_url", label: "Imagem", type: "image" },
            ]}
          />
        )}
      </div>
    </section>
  );
}
