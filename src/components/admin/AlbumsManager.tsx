"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/admin";
import type { Album } from "@/lib/data";

export default function AlbumsManager() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    const { data } = await sb
      .from("albums")
      .select("*, photos:album_photos(*)")
      .order("created_at", { ascending: false });
    setAlbums((data as Album[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createAlbum(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    setMsg(null);
    const { error } = await sb
      .from("albums")
      .insert({ title: title.trim(), description: description.trim() || null });
    if (error) return setMsg(error.message);
    setTitle("");
    setDescription("");
    load();
  }

  async function addPhotos(album: Album, list: FileList | null) {
    const sb = getSupabase();
    if (!sb || !list || list.length === 0) return;
    setBusy(album.id);
    setMsg(null);
    try {
      for (const file of Array.from(list)) {
        const url = await uploadImage(file, "galeria");
        const { error } = await sb.from("album_photos").insert({ album_id: album.id, image_url: url });
        if (error) throw error;
      }
    } catch (err: any) {
      setMsg(err?.message ?? "Erro ao enviar fotos.");
    }
    setBusy(null);
    load();
  }

  async function removePhoto(id: string) {
    const sb = getSupabase();
    if (!sb) return;
    await sb.from("album_photos").delete().eq("id", id);
    load();
  }

  async function removeAlbum(a: Album) {
    if (!window.confirm(`Apagar o álbum "${a.title}" e todas as fotos dele?`)) return;
    const sb = getSupabase();
    if (!sb) return;
    await sb.from("albums").delete().eq("id", a.id);
    load();
  }

  return (
    <div>
      <form onSubmit={createAlbum} className="card space-y-4">
        <h3 className="font-bold">Novo álbum</h3>
        <div>
          <label className="label" htmlFor="al-title">Título *</label>
          <input id="al-title" className="input" required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="al-desc">Descrição</label>
          <input id="al-desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <button className="btn-primary btn-sm">Criar álbum</button>
      </form>

      {msg && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {msg}
        </p>
      )}

      <div className="mt-10 space-y-10">
        {albums.length === 0 && <p className="text-sm text-muted">Nenhum álbum criado ainda.</p>}
        {albums.map((a) => (
          <div key={a.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">{a.title}</h3>
                {a.description && <p className="text-xs text-muted">{a.description}</p>}
              </div>
              <button className="btn-ghost btn-sm hover:!border-red-400 hover:!text-red-400" onClick={() => removeAlbum(a)}>
                Apagar álbum
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
              {a.photos.map((p) => (
                <div key={p.id} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt="" className="aspect-square w-full rounded-lg object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(p.id)}
                    aria-label="Remover foto"
                    className="absolute right-1 top-1 hidden h-6 w-6 items-center justify-center rounded-full bg-black/70 text-xs group-hover:flex"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <label className="mt-4 inline-block">
              <span className="btn-ghost btn-sm cursor-pointer">
                {busy === a.id ? "Enviando…" : "Adicionar fotos"}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                disabled={busy === a.id}
                onChange={(e) => {
                  addPhotos(a, e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
