"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container-page section flex flex-col items-center text-center">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Algo deu errado</h1>
      <p className="mt-3 max-w-md text-muted">
        Não foi possível carregar esta página agora. Tente de novo em instantes.
      </p>
      <button onClick={reset} className="btn-primary mt-8">
        Tentar novamente
      </button>
    </section>
  );
}
