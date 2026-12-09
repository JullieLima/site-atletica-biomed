import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/area-do-associado", "/recuperar-senha", "/redefinir-senha"],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
