# A.A.A.B.U. — Atlética Biomedicina UNIUBE · Site

Next.js 15 (App Router) + Tailwind CSS 3 + Supabase, publicado no Netlify.

## Estrutura

```
src/
  app/
    page.tsx                 home
    sobre, modalidades, planos, eventos, loja, noticias (+ [id]), galeria, termos
    cadastro, login, area-do-associado
    admin/                   painel administrativo (só admins)
    globals.css              cores (variáveis CSS)  ← identidade visual
  components/
    Header.tsx, Footer.tsx, ui.tsx
    admin/                   MembersManager, ResourceManager, AlbumsManager
  lib/
    site.ts                  nome, contatos, WhatsApp, textos e menu  ← edite aqui
    data.ts                  leitura do Supabase
    supabase.ts, admin.ts
supabase/schema.sql          tabelas, segurança (RLS), funções, storage e dados iniciais
public/brand/                logos e emblemas (versões leves para o site)
brand-originals/             PNGs originais 4000×4000 (não vão para o site)
```

## 1. Rodar no VSCode

Requisitos: Node 20+.

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do Supabase
npm run dev                  # http://localhost:3000
```

Sem o Supabase configurado o site abre, mas cadastro, login e painel não funcionam.

## 2. Supabase

1. Crie um projeto em supabase.com.
2. **SQL Editor** → cole todo o `supabase/schema.sql` → Run. Ele cria tabelas, regras de segurança, o bucket de fotos `media`, os 4 planos e a modalidade Vôlei feminino. Pode rodar de novo sem problema.
3. **Project Settings → API**: copie `Project URL` e `anon public key` para o `.env.local`.
4. **Authentication → URL Configuration**: em *Site URL* coloque `https://aaabiomeduniube.netlify.app` e adicione `http://localhost:3000`, `http://localhost:3000/redefinir-senha` e `https://aaabiomeduniube.netlify.app/redefinir-senha` em *Redirect URLs*. Inclua também o domínio próprio, se houver.
5. **Authentication → Providers → Email**: se quiser que o associado entre logo após o cadastro, desligue *Confirm email*. Ligado, a pessoa precisa confirmar o e-mail antes do primeiro login (mais seguro).
6. Para recuperação de senha, configure um provedor SMTP em **Authentication → SMTP Settings**. O serviço de e-mail padrão do Supabase tem restrições de envio e pode não entregar mensagens para todos os endereços. Verifique também o limite de envio e a caixa de spam.
7. Crie a sua conta pelo site (`/cadastro`) e rode no SQL Editor, trocando o e-mail:

```sql
update public.profiles set is_admin = true, status = 'ativo'
where email = 'seu@email.com';
```

Repita para cada pessoa da diretoria que será administradora.
Depois que houver um administrador inicial, a diretoria pode conceder ou remover acesso administrativo na aba **Associados** do painel. Para aplicar essa função ao banco já existente, rode novamente `supabase/schema.sql` no SQL Editor.

## 3. Como o associado entra (fluxo)

1. Em **Associe-se** a pessoa preenche os dados, escolhe o plano e a forma de pagamento (Pix ou link para cartão) e aceita os termos (LGPD).
2. O site cria a conta com status **pendente** e abre o WhatsApp da atlética (**(34) 9 3618-1676**) com a mensagem pronta.
3. A diretoria conclui o pagamento na conversa.
4. Em `/admin` → **Associados**, o admin clica em **Confirmar pagamento**. O status vira **ativo**, a validade é calculada pelo plano (1 ou 6 meses) e a **carteirinha digital** aparece na área do associado.
5. Para renovar, o admin clica em **Renovar plano** (soma o período à validade). **Desativar** bloqueia a carteirinha.

Privacidade: cada associado só enxerga o próprio cadastro; os dados cadastrais de todos só são acessíveis por admins. Essa regra está no banco (RLS), não só na tela.

## 4. Painel administrativo (`/admin`)

| Aba | O que faz |
| --- | --- |
| Associados | filtra por pendente/ativo/inativo, busca, WhatsApp, confirma pagamento, renova, desativa |
| Eventos | cria/edita/apaga; só eventos futuros aparecem na home e em Eventos |
| Produtos | nome, preço, descrição, foto, link de compra; aparecem na home e em Produtos |
| Notícias | posts com título, resumo, texto e capa; aparecem em Notícias |
| Álbuns | cria álbuns e envia várias fotos de uma vez; aparecem em Galeria |
| Modalidades | edita as modalidades (hoje só Vôlei feminino) |

Enquanto não houver eventos, produtos, notícias ou álbuns, as páginas mostram "sem ... no momento". As mudanças aparecem no site em até 1 minuto.

## 5. Netlify

1. Suba o projeto para um repositório no GitHub.
2. Netlify → *Add new site* → *Import from Git*.
3. Build: `npm run build` (já está no `netlify.toml`). O Next.js é detectado automaticamente.
4. **Site configuration → Environment variables**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `NEXT_PUBLIC_SITE_URL` (a URL final do site).
5. Deploy. Domínio próprio em *Domain management*.

## Identidade visual

- Paleta oficial em `src/app/globals.css`: preto `#151314`, verde `#40B93C`, roxo `#4A3B91`, apoio roxo profundo `#2A2454`, terracota `#C15C26`, prata `#BBBDBB`.
- Variações de logo usadas: assinatura "Biomedicina Uniube" (cabeçalho), logo completa (rodapé), emblema colorido (hero e Sobre), contornos verde/roxo (marcas d'água e imagens vazias).
- Fonte: Inter (Google Fonts), até a fonte oficial ser definida.

## Pendências

- [ ] Revisão jurídica do texto de Termos e privacidade (`src/app/termos/page.tsx`)
- [ ] Fonte oficial da marca, se houver
- [ ] Horário de treino do vôlei feminino (aba Modalidades do admin)
- [ ] Confirmar o @ do Instagram e os dois números de telefone em `src/lib/site.ts`
