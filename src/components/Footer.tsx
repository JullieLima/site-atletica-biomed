import Link from "next/link";
import { footerExplore, footerMembers, site, whatsappLink } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-12 bg-surface">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 sm:py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-12">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-biomedicina-uniube.png" alt={site.name} className="h-28 w-auto sm:h-32" />
          <p className="mt-5 max-w-xs text-sm text-muted">
            Esporte, integração e pertencimento para a comunidade de Biomedicina da {site.university}.
          </p>
        </div>

        <div>
          <h3 className="eyebrow">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            {footerExplore.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">Associados</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            {footerMembers.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">Fale com a gente</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>{site.city}</li>
            <li>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="transition hover:text-ink">
                {site.instagramHandle}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="break-all transition hover:text-ink">
                {site.email}
              </a>
            </li>
            {site.phones.map((p) => (
              <li key={p.digits}>
                <a
                  href={whatsappLink("Olá! Vim pelo site da A.A.A.B.U.", p.digits)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-ink"
                >
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-page pb-8 text-xs text-muted/70">
        © {new Date().getFullYear()} {site.fullName} · Desde {site.founded}
      </div>
    </footer>
  );
}
