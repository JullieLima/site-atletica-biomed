"use client";

import Link from "next/link";
import { useState } from "react";
import { navLinks, site } from "@/lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name} - início`} onClick={() => setOpen(false)}>
          {/* Assinatura tipográfica: somente "Biomedicina Uniube" */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/assinatura-biomedicina-uniube.png"
            alt={site.name}
            className="h-10 w-auto"
          />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Principal">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-muted transition hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link href="/login" className="text-sm text-muted transition hover:text-ink">
            Entrar
          </Link>
          <Link href="/cadastro" className="btn-primary btn-sm">
            Associe-se
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 lg:hidden"
          aria-label="Abrir menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="block h-0.5 w-6 bg-ink" />
          <span className="mt-1.5 block h-0.5 w-6 bg-ink" />
          <span className="mt-1.5 block h-0.5 w-6 bg-ink" />
        </button>
      </div>

      {open && (
        <nav className="container-page flex flex-col gap-1 pb-5 lg:hidden" aria-label="Menu móvel">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-3 text-sm text-ink"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-3 flex gap-3">
            <Link href="/login" onClick={() => setOpen(false)} className="btn-ghost flex-1">
              Entrar
            </Link>
            <Link href="/cadastro" onClick={() => setOpen(false)} className="btn-primary flex-1">
              Associe-se
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
