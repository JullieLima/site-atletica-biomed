"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/admin";

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "money" | "datetime" | "image" | "url";
  required?: boolean;
  placeholder?: string;
};

type Row = Record<string, any>;

type Props = {
  table: string;
  fields: Field[];
  orderBy: string;
  ascending?: boolean;
  itemTitle: (r: Row) => string;
  itemSub?: (r: Row) => string;
  emptyText: string;
  newLabel: string;
};

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** CRUD genérico: lista, cria, edita e apaga linhas de uma tabela. */
export default function ResourceManager({
  table,
  fields,
  orderBy,
  ascending = false,
  itemTitle,
  itemSub,
  emptyText,
  newLabel,
}: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [editing, setEditing] = useState<Row | null>(null);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    const { data } = await sb.from(table).select("*").order(orderBy, { ascending });
    setRows((data as Row[]) ?? []);
  }, [table, orderBy, ascending]);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    setEditing(null);
    setValues({});
    setFiles({});
    setMsg(null);
    setOpen(true);
  }

  function startEdit(r: Row) {
    const v: Record<string, string> = {};
    for (const f of fields) {
      const raw = r[f.name];
      if (raw == null) continue;
      if (f.type === "money") v[f.name] = (raw / 100).toFixed(2).replace(".", ",");
      else if (f.type === "datetime") v[f.name] = toLocalInput(raw);
      else v[f.name] = String(raw);
    }
    setEditing(r);
    setValues(v);
    setFiles({});
    setMsg(null);
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    setSaving(true);
    setMsg(null);
    try {
      const payload: Row = {};
      for (const f of fields) {
        const v = (values[f.name] ?? "").trim();
        if (f.type === "image") {
          const file = files[f.name];
          if (file) payload[f.name] = await uploadImage(file, table);
          else if (editing?.[f.name]) payload[f.name] = editing[f.name];
          else payload[f.name] = null;
        } else if (f.type === "money") {
          const n = parseFloat(v.replace(/\./g, "").replace(",", "."));
          payload[f.name] = Number.isFinite(n) ? Math.round(n * 100) : 0;
        } else if (f.type === "datetime") {
          payload[f.name] = v ? new Date(v).toISOString() : null;
        } else {
          payload[f.name] = v === "" ? null : v;
        }
      }
      const { error } = editing
        ? await sb.from(table).update(payload).eq("id", editing.id)
        : await sb.from(table).insert(payload);
      if (error) throw error;
      setOpen(false);
      await load();
    } catch (err: any) {
      setMsg(err?.message ?? "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(r: Row) {
    if (!window.confirm(`Apagar "${itemTitle(r)}"?`)) return;
    const sb = getSupabase();
    if (!sb) return;
    const { error } = await sb.from(table).delete().eq("id", r.id);
    if (error) setMsg(error.message);
    await load();
  }

  return (
    <div>
      <button onClick={startNew} className="btn-primary btn-sm">
        {newLabel}
      </button>

      {open && (
        <form onSubmit={save} className="card mt-6 space-y-4">
          <h3 className="font-bold">{editing ? "Editar" : "Novo"}</h3>
          {fields.map((f) => (
            <div key={f.name}>
              <label className="label" htmlFor={`${table}-${f.name}`}>
                {f.label}
                {f.required ? " *" : ""}
              </label>
              {f.type === "textarea" ? (
                <textarea
                  id={`${table}-${f.name}`}
                  rows={5}
                  className="input"
                  required={f.required}
                  value={values[f.name] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                />
              ) : f.type === "image" ? (
                <div className="space-y-2">
                  {editing?.[f.name] && !files[f.name] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={editing[f.name]} alt="" className="h-20 rounded-lg object-cover" />
                  )}
                  <input
                    id={`${table}-${f.name}`}
                    type="file"
                    accept="image/*"
                    className="text-sm text-muted"
                    onChange={(e) => setFiles((s) => ({ ...s, [f.name]: e.target.files?.[0] ?? null }))}
                  />
                </div>
              ) : (
                <input
                  id={`${table}-${f.name}`}
                  className="input"
                  type={f.type === "datetime" ? "datetime-local" : f.type === "url" ? "url" : "text"}
                  inputMode={f.type === "money" ? "decimal" : undefined}
                  placeholder={f.type === "money" ? "0,00" : f.placeholder}
                  required={f.required}
                  value={values[f.name] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                />
              )}
            </div>
          ))}
          {msg && (
            <p role="alert" className="text-sm text-red-400">
              {msg}
            </p>
          )}
          <div className="flex gap-3">
            <button className="btn-primary btn-sm" disabled={saving}>
              {saving ? "Salvando…" : "Salvar"}
            </button>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setOpen(false)}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      {!open && msg && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {msg}
        </p>
      )}

      <ul className="mt-8 divide-y divide-line">
        {rows.length === 0 && <li className="py-6 text-sm text-muted">{emptyText}</li>}
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate font-medium">{itemTitle(r)}</p>
              {itemSub && <p className="truncate text-xs text-muted">{itemSub(r)}</p>}
            </div>
            <div className="flex flex-wrap gap-2 sm:shrink-0">
              <button className="btn-ghost btn-sm" onClick={() => startEdit(r)}>
                Editar
              </button>
              <button className="btn-ghost btn-sm hover:!border-red-400 hover:!text-red-400" onClick={() => remove(r)}>
                Apagar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
