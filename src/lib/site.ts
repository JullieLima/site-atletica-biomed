// Informações gerais do site.
// Identidade visual: A.A.A.B.U. (Sene Design).

export const site = {
  name: "Biomedicina UNIUBE",
  shortName: "A.A.A.B.U.",
  fullName: "Associação Atlética Acadêmica de Biomedicina UNIUBE",
  tagline: "Atlética UNIUBE",
  university: "Universidade de Uberaba",
  city: "Uberaba, MG",
  founded: 2023,
  email: "aaabiomeduniube@gmail.com",
  instagram: "https://www.instagram.com/atleticabiomeduniube/",
  instagramHandle: "@atleticabiomeduniube",
  phones: [
    { label: "(34) 9 3618-1676", digits: "5534936181676" },
    { label: "(34) 9 3618-0005", digits: "5534936180005" },
  ],
  // WhatsApp usado para concluir pagamentos
  whatsapp: "5534936181676",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Portal oficial da A.A.A.B.U., a Atlética de Biomedicina da UNIUBE Uberaba: esportes, eventos, benefícios e comunidade.",
  hero: {
    eyebrow: "Biomedicina - UNIUBE Uberaba",
    titleStart: "Inteligência dentro",
    titleHighlight: "e fora da quadra.",
    subtitle: "Esporte, torcida e encontros para quem vive Biomedicina.",
  },
  about: {
    title: "Conheça a A.A.A.B.U.",
    text: "A Associação Atlética Acadêmica de Biomedicina representa os estudantes da UNIUBE Uberaba dentro e fora das quadras. Organizamos equipes, treinos e eventos para quem quer competir, torcer ou encontrar sua turma.",
  },
};

export const whatsappLink = (text: string, number: string = site.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const navLinks = [
  { href: "/modalidades", label: "Modalidades" },
  { href: "/planos", label: "Planos e benefícios" },
  { href: "/eventos", label: "Eventos" },
  { href: "/loja", label: "Loja" },
  { href: "/sobre", label: "Sobre" },
];

export const footerExplore = [
  { href: "/sobre", label: "Sobre" },
  { href: "/eventos", label: "Eventos" },
  { href: "/modalidades", label: "Modalidades" },
  { href: "/noticias", label: "Notícias" },
  { href: "/galeria", label: "Galeria" },
  { href: "/loja", label: "Loja" },
];

export const footerMembers = [
  { href: "/planos", label: "Planos e benefícios" },
  { href: "/area-do-associado", label: "Área do associado" },
  { href: "/cadastro", label: "Associe-se" },
  { href: "/termos", label: "Termos e privacidade" },
];
