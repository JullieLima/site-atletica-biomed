import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page section flex flex-col items-center text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/emblema-roxo-claro.png" alt="" className="h-28 w-auto opacity-60" />
      <p className="eyebrow mt-8">Erro 404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Página não encontrada</h1>
      <p className="mt-3 max-w-md text-muted">O endereço pode ter mudado ou não existe mais.</p>
      <Link href="/" className="btn-primary mt-8">
        Voltar ao início
      </Link>
    </section>
  );
}
