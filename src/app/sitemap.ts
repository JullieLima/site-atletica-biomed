import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const paths = [
  "",
  "/sobre",
  "/modalidades",
  "/planos",
  "/eventos",
  "/loja",
  "/noticias",
  "/galeria",
  "/cadastro",
  "/login",
  "/termos",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({
    url: `${site.url}${p}`,
    lastModified: new Date(),
    changeFrequency: (p === "" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: p === "" ? 1 : 0.6,
  }));
}
