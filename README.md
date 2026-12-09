# A.A.A.B.U. — Atlética Biomedicina UNIUBE · Site

Next.js 15 (App Router) + Tailwind CSS 3 + Supabase, publicado no Netlify.

Para publicar, siga o **[DEPLOY.md](./DEPLOY.md)**.

## Rodar localmente

Requisitos: Node 20+.

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do Supabase
npm run dev                  # http://localhost:3000
npm run typecheck            # confere os tipos (TypeScript)
```

## Estrutura

```
src/
  app/
    page.tsx                         home
    sobre/ modalidades/ planos/ eventos/ loja/ noticias/(+[id]) galeria/ termos/
    cadastro/ login/ recuperar-senha/ redefinir-senha/ area-do-associado/
    admin/                           painel administrativo (só admins)
    layout.tsx  globals.css          layout geral e cores (variáveis CSS)
    not-found.tsx error.tsx robots.ts sitemap.ts
  components/
    Header.tsx  Footer.tsx  ui.tsx   cabeçalho, rodapé e cards
    admin/                           MembersManager, ResourceManager, AlbumsManager
  lib/
    site.ts                          nome, contatos, WhatsApp, textos e menu  ← edite aqui
    data.ts                          leitura do Supabase
    supabase.ts  admin.ts            cliente do Supabase e utilidades do painel
supabase/
  schema.sql                         tabelas, segurança (RLS), permissões, funções, storage, dados iniciais
  make-admin.sql                     como criar o primeiro admin e consultas úteis
public/brand/                        logos e emblemas leves para o site
brand-originals/                     PNGs originais 4000×4000 (não vão para o site)
DEPLOY.md                            passo a passo de publicação e solução de problemas
```

## Como o associado entra

1. Em **Associe-se** a pessoa preenche os dados, escolhe plano e forma de pagamento (Pix ou link para cartão) e aceita os termos (LGPD).
2. O site cria a conta com status **pendente** e abre o WhatsApp da atlética com a mensagem pronta.
3. A diretoria conclui o pagamento na conversa.
4. Em `/admin` → **Associados**, o admin clica em **Confirmar pagamento**: o status vira **ativo**, a validade é calculada pelo plano e a **carteirinha digital** é liberada.
5. **Renovar plano** soma o período à validade; **Desativar** bloqueia a carteirinha.

Cada associado só vê o próprio cadastro; os dados de todos só são acessíveis por admins (regra no banco, via RLS).

## Painel administrativo (`/admin`)

| Aba | O que faz |
| --- | --- |
| Associados | filtra e busca, WhatsApp, confirma pagamento, renova, desativa, **torna ou remove admin** |
| Eventos | cria/edita/apaga; só eventos futuros aparecem no site |
| Produtos | nome, preço, descrição, foto e link de compra |
| Notícias | posts com título, resumo, texto e capa |
| Álbuns | cria álbuns e envia várias fotos de uma vez |
| Modalidades | edita as modalidades |

Enquanto não houver eventos, produtos, notícias ou álbuns, as páginas mostram "sem ... no momento". Mudanças aparecem no site em até 1 minuto.

## Identidade visual

- Paleta oficial em `src/app/globals.css`: preto `#151314`, verde `#40B93C`, roxo `#4A3B91`; apoio roxo profundo `#2A2454`, terracota `#C15C26`, prata `#BBBDBB`.
- Logos usadas: assinatura "Biomedicina Uniube" (cabeçalho), logo completa (rodapé), emblema colorido (hero e Sobre), contornos verde/roxo (marcas d'água e imagens vazias).
- Fonte: Inter (Google Fonts), até a fonte oficial ser definida.

## Pendências

- [ ] Revisão jurídica do texto de Termos e privacidade (`src/app/termos/page.tsx`)
- [ ] Fonte oficial da marca, se houver
- [ ] Horário de treino do vôlei feminino (aba Modalidades do admin)
- [ ] Confirmar o @ do Instagram e os telefones em `src/lib/site.ts`
- [ ] Configurar SMTP no Supabase para os e-mails de confirmação e recuperação de senha
