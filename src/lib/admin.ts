"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "./supabase";

export type AdminState = "loading" | "anon" | "denied" | "ok";

/** Confere se a pessoa logada é administradora (a segurança real está nas regras do banco). */
export function useAdminGuard(): AdminState {
  const [state, setState] = useState<AdminState>("loading");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setState("denied");
      return;
    }
    (async () => {
      const { data } = await sb.auth.getUser();
      if (!data.user) return setState("anon");
      const { data: p } = await sb.from("profiles").select("is_admin").eq("id", data.user.id).maybeSingle();
      setState(p?.is_admin ? "ok" : "denied");
    })();
  }, []);

  return state;
}

/** Envia uma imagem para o bucket público "media" e devolve a URL. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase não configurado");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from("media").upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw error;
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}
