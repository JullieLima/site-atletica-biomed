# Guia de deploy (Supabase + GitHub + Netlify)

Ordem recomendada. Cada passo termina com uma checagem.

## 1. Supabase

1. supabase.com → **New project** (região *South America (São Paulo)*). Guarde a senha do banco.
2. **SQL Editor → New query**: cole todo o `supabase/schema.sql` e clique em **Run**. Pode rodar de novo quando o arquivo for atualizado (é seguro).
   - ✔ Checagem: **Table Editor** mostra `plans` com 4 linhas e `modalities` com Vôlei feminino.
3. Pegue as chaves: botão **Connect** (topo) ou **Settings → API Keys**.
   - **URL**: `https://SEU-PROJECT-ID.supabase.co`
   - **Publishable key** (`sb_publishable_...`): é a chave pública. Em projetos antigos pode ser a *anon public*.
   - Nunca use a **secret key** / *service_role* no site.
4. **Authentication → Providers → Email**: decida se *Confirm email* fica ligado.
   - Ligado: mais seguro; o associado confirma o e-mail antes do 1º login.
   - Desligado: entra logo após o cadastro.

> **Importante (projetos criados a partir de maio/2026):** o Supabase não libera tabelas novas para o site sozinho. O `schema.sql` já traz os `GRANT` necessários. Se uma página sempre mostrar dados vazios ou o painel negar acesso, rode o `schema.sql` de novo.

## 2. Testar no computador

```bash
npm install
cp .env.example .env.local     # no Windows: copy .env.example .env.local
# preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev                    # http://localhost:3000
```

1. Crie sua conta em `/cadastro`.
2. No SQL Editor, rode o **item 1** de `supabase/make-admin.sql` (trocando o e-mail).
3. Saia e entre de novo em `/login`: administradores caem em `/admin`; os demais, na área do associado.
   - ✔ Checagem: a aba **Associados** do painel lista a sua conta.

## 3. GitHub

1. github.com → **New repository** (privado, **sem** README/.gitignore/licença).
2. No terminal, na pasta do projeto:

```bash
git init
git add .
git commit -m "site da atletica"
git branch -M main
git remote add origin URL_DO_REPOSITORIO
git push -u origin main
```

   - ✔ Checagem: o `.env.local` **não** aparece no GitHub (o `.gitignore` bloqueia).

## 4. Netlify

1. netlify.com → **Add new project → Import an existing project → GitHub** → escolha o repositório.
2. O build (`npm run build`) vem do `netlify.toml`; não precisa mudar nada.
3. Antes do deploy, em **Environment variables**, cadastre:

| Nome | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable key |
| `NEXT_PUBLIC_SITE_URL` | endereço final do site (ex.: `https://atletica-biomed.netlify.app`, sem barra no final) |

   Se ainda não souber o endereço, deixe `NEXT_PUBLIC_SITE_URL` para depois (passo 5).
4. **Deploy**. Variáveis só valem em deploys feitos **depois** de cadastradas: ao mudar uma, use **Deploys → Trigger deploy**.
   - ✔ Checagem: o deploy termina em **Published** e o site abre.

## 5. Ligar o Supabase ao endereço do site

**Authentication → URL Configuration**:

- **Site URL**: o endereço do Netlify (ou do domínio próprio).
- **Redirect URLs**: adicione `https://SEU-ENDERECO/**` e `http://localhost:3000/**`.

Isso vale para o link de confirmação de cadastro **e** para o link de recuperar senha (`/redefinir-senha`). Sem isso, os links dos e-mails apontam para o lugar errado.

## 6. E-mails (confirmação e recuperar senha)

O envio padrão do Supabase é só para testes e tem limite muito baixo (poucos e-mails por hora). Para uso real, configure um SMTP próprio em **Authentication → Emails → SMTP Settings** (por exemplo Resend, Brevo ou uma conta Gmail com senha de app). Sem isso, a recuperação de senha pode parar de enviar e-mails quando várias pessoas pedirem.

## 7. Domínio próprio (opcional)

Netlify → **Domain management → Add a domain** e siga os registros DNS indicados. Depois troque o endereço em `NEXT_PUBLIC_SITE_URL` e nas URLs do passo 5 e faça um novo deploy.

## 8. Checklist final (no site publicado)

- [ ] Site abre no celular e no computador; menu, logo e páginas corretos
- [ ] `/cadastro` cria conta e abre o WhatsApp com a mensagem pronta
- [ ] `/admin` → Associados → **Confirmar pagamento** libera a carteirinha da conta de teste
- [ ] **Tornar admin** / **Remover admin** funcionam (não dá para remover o próprio acesso)
- [ ] **Esqueci minha senha** envia o e-mail e `/redefinir-senha` grava a nova senha
- [ ] Evento com data futura aparece na home e em Eventos
- [ ] Envio de foto em **Álbuns** funciona
- [ ] `/admin` com uma conta comum mostra "Acesso restrito"

## Problemas comuns

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| `/admin` diz "Acesso restrito" mesmo sendo admin | Falta perfil/`is_admin`, ou faltam os GRANTs | Rodar `supabase/make-admin.sql` (item 1) e o `schema.sql` de novo |
| Área do associado só mostra "Olá!" | O site não consegue ler `profiles` | Rodar o `schema.sql` de novo (bloco "Permissões da API") |
| "A função do banco ainda não existe" ao tornar admin | `schema.sql` desatualizado no Supabase | Rodar o `schema.sql` atualizado |
| Link do e-mail abre `localhost` ou erro | URLs do passo 5 erradas | Corrigir Site URL e Redirect URLs |
| E-mail de recuperação não chega | Limite do envio padrão ou spam | Configurar SMTP (passo 6) e olhar o spam |
| Variável nova "não pega" no Netlify | Falta novo deploy | **Trigger deploy** |
