import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Sobre" };

const values = [
  {
    title: "Espírito esportivo",
    text: "Garra, respeito e responsabilidade em cada treino e em cada competição.",
  },
  {
    title: "Integração",
    text: "Aproximamos os estudantes de Biomedicina da UNIUBE, de todos os períodos, dentro e fora da quadra.",
  },
  {
    title: "Transparência",
    text: "Uma gestão próxima, organizada e aberta ao diálogo com quem faz parte do curso.",
  },
  {
    title: "Paixão pelo manto",
    text: "Orgulho de vestir as cores do curso e de representar a Biomedicina dentro e fora da universidade.",
  },
];

const fox = [
  {
    title: "Um animal que quase ninguém usa",
    text: "No circuito universitário da região, nenhuma outra atlética tem a raposa. Ela nos diferencia nos mesmos eventos.",
  },
  {
    title: "Conversa com o curso",
    text: "Biomedicina é investigação: observar o sinal, isolar a causa, chegar ao diagnóstico. A raposa é o animal da inteligência e da leitura fina.",
  },
  {
    title: "Funciona em qualquer tamanho",
    text: "Focinho alongado, orelhas triangulares e olhar de canto mantêm o contorno legível, do bordado à foto de perfil.",
  },
  {
    title: "Cresce junto com a atlética",
    text: "Aceita nome, apelido, grito e novas versões para bateria, esporte e recepção de calouros.",
  },
];

export default function SobrePage() {
  return (
    <>
      {/* INTRODUÇÃO */}
      <section className="relative overflow-hidden">
        <div className="container-page grid items-center gap-12 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="eyebrow">Sobre a atlética · desde {site.founded}</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Representatividade, esporte e integração
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              A Associação Atlética Acadêmica de Biomedicina da UNIUBE reúne estudantes que acreditam que a
              universidade também se constrói nos encontros, nos treinos, nas arquibancadas e nas amizades.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              Fundada em {site.founded}, organizamos modalidades esportivas, eventos, ações de integração e
              benefícios para associados, com o compromisso de fortalecer a identidade da Biomedicina e abrir
              espaço para que mais pessoas participem.
            </p>
            <Link href="/cadastro" className="btn-primary mt-8">
              Quero fazer parte
            </Link>
          </div>
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/emblema.png" alt="Emblema da A.A.A.B.U." className="h-72 w-auto sm:h-96" />
          </div>
        </div>
      </section>

      {/* MISSÃO E VISÃO */}
      <section className="container-page section pt-8">
        <p className="eyebrow">Nossa atuação</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card">
            <h2 className="text-xl font-bold">Missão</h2>
            <p className="mt-3 text-muted">
              Promover esporte, pertencimento e oportunidades para a comunidade de Biomedicina da UNIUBE.
            </p>
          </div>
          <div className="card">
            <h2 className="text-xl font-bold">Visão</h2>
            <p className="mt-3 text-muted">
              Ser uma atlética presente, inclusiva e reconhecida dentro da UNIUBE e no circuito universitário.
            </p>
          </div>
        </div>
      </section>

      {/* VALORES */}
      <section className="container-page section pt-0">
        <p className="eyebrow">O que nos move</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Valores que vestimos</h2>
        <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {values.map((v) => (
            <div key={v.title} className="border-l-2 border-brand pl-5">
              <h3 className="font-bold">{v.title}</h3>
              <p className="mt-2 text-sm text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* A RAPOSA */}
      <section className="container-page section pt-0">
        <div className="relative overflow-hidden rounded-3xl bg-surface px-8 py-14 sm:px-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/emblema-verde.png"
            alt=""
            aria-hidden
            className="pointer-events-none absolute -right-8 top-1/2 hidden h-[120%] -translate-y-1/2 opacity-10 md:block"
          />
          <div className="relative max-w-2xl">
            <p className="eyebrow">Nosso mascote</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Por que uma raposa?</h2>
            <p className="mt-3 text-muted">A escolha não foi só estética. Foi estratégica.</p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              {fox.map((f) => (
                <div key={f.title}>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-brand">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted">{f.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-sm font-medium">
              Não é só uma raposa com um microscópio. É uma raposa em posição de disputa segurando o instrumento
              do curso.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
