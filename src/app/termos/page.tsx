import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Termos e privacidade" };

const updated = "8 de dezembro de 2026";

const toc = [
  ["quem-somos", "1. Quem somos"],
  ["dados", "2. Dados que coletamos"],
  ["finalidades", "3. Para que usamos seus dados"],
  ["bases", "4. Bases legais"],
  ["compartilhamento", "5. Com quem compartilhamos"],
  ["pagamentos", "6. Pagamentos"],
  ["retencao", "7. Por quanto tempo guardamos"],
  ["direitos", "8. Seus direitos"],
  ["seguranca", "9. Segurança"],
  ["cookies", "10. Cookies"],
  ["menores", "11. Menores de 18 anos"],
  ["termos", "12. Termos de uso"],
  ["alteracoes", "13. Alterações e contato"],
] as const;

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-muted">{children}</div>
    </section>
  );
}

const TocList = () => (
  <ul className="space-y-2 text-sm text-muted">
    {toc.map(([id, label]) => (
      <li key={id}>
        <a href={`#${id}`} className="transition hover:text-ink">
          {label}
        </a>
      </li>
    ))}
  </ul>
);

const List = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1.5 pl-5">
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
);

export default function TermosPage() {
  return (
    <>
      <PageHero
        title="Termos e privacidade"
        subtitle={`Política de privacidade (Lei nº 13.709/2018 - LGPD) e termos de uso. Última atualização: ${updated}.`}
      />

      <div className="container-page section grid gap-12 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="Índice" className="lg:sticky lg:top-24 lg:self-start">
          {/* Celular e tablet: índice recolhido */}
          <details className="rounded-xl bg-surface px-4 py-3 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold">Índice da página</summary>
            <div className="mt-3">
              <TocList />
            </div>
          </details>
          {/* Computador: índice fixo ao lado */}
          <div className="hidden lg:block">
            <p className="eyebrow mb-3">Nesta página</p>
            <TocList />
          </div>
        </nav>

        <div className="max-w-3xl space-y-12">
          <Section id="quem-somos" title="1. Quem somos">
            <p>
              Este site é mantido pela {site.fullName} ({site.shortName}), entidade estudantil de {site.city}.
              Para a LGPD, a A.A.A.B.U. é a <strong className="text-ink">controladora</strong> dos dados pessoais
              tratados aqui, ou seja, quem decide como e por que eles são usados.
            </p>
            <p>
              Contato para assuntos de privacidade (encarregado de dados):{" "}
              <a className="text-brand hover:underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              .
            </p>
          </Section>

          <Section id="dados" title="2. Dados que coletamos">
            <p>Coletamos apenas o necessário para a associação e para o funcionamento do site:</p>
            <List
              items={[
                "Cadastro: nome completo, e-mail, telefone/WhatsApp, RA e período do curso.",
                "Associação: plano escolhido, forma de pagamento escolhida (Pix ou cartão), situação do cadastro (pendente, ativo ou inativo), número de sócio e data de validade.",
                "Acesso: e-mail e senha (a senha é armazenada de forma criptografada pelo provedor de autenticação; nós não a vemos).",
                "Consentimento: data e hora em que você aceitou esta política.",
                "Contatos por WhatsApp: as informações que você mesmo enviar na conversa com a atlética.",
                "Dados técnicos de navegação: endereço IP e informações do dispositivo, tratados pelos provedores de hospedagem para manter o site seguro e funcionando.",
              ]}
            />
            <p>Não coletamos dados sensíveis (como saúde, religião ou opinião política) e não armazenamos número de cartão.</p>
          </Section>

          <Section id="finalidades" title="3. Para que usamos seus dados">
            <List
              items={[
                "Criar e manter sua conta e sua área do associado.",
                "Registrar seu plano, confirmar seu pagamento e liberar a carteirinha digital.",
                "Entrar em contato sobre sua associação, renovações e pagamentos.",
                "Controlar o acesso a treinos, eventos e benefícios exclusivos de associados.",
                "Cumprir obrigações legais e proteger a atlética em caso de dúvida ou disputa.",
                "Manter a segurança do site e prevenir fraudes.",
              ]}
            />
            <p>Não vendemos seus dados e não os usamos para publicidade de terceiros.</p>
          </Section>

          <Section id="bases" title="4. Bases legais">
            <p>Tratamos seus dados com fundamento no art. 7º da LGPD, conforme o caso:</p>
            <List
              items={[
                "Consentimento (inciso I): para o cadastro e para o contato pelos canais que você informou. Você pode retirá-lo a qualquer momento.",
                "Execução de contrato ou de procedimentos preliminares (inciso V): para prestar os serviços do plano que você escolheu.",
                "Cumprimento de obrigação legal ou regulatória (inciso II): quando a lei exigir a guarda de algum registro.",
                "Legítimo interesse (inciso IX): para a segurança do site e a prevenção de fraudes, sempre respeitando seus direitos.",
              ]}
            />
          </Section>

          <Section id="compartilhamento" title="5. Com quem compartilhamos">
            <p>
              Seus dados ficam restritos à diretoria autorizada da A.A.A.B.U. Para o site funcionar, usamos
              prestadores de serviço (operadores) que tratam dados em nosso nome:
            </p>
            <List
              items={[
                "Supabase: banco de dados e autenticação.",
                "Netlify: hospedagem do site.",
                "WhatsApp (Meta): conversa para concluir o pagamento, iniciada por você.",
              ]}
            />
            <p>
              Alguns desses prestadores podem armazenar dados em servidores fora do Brasil. Nesses casos, a
              transferência segue as hipóteses do art. 33 da LGPD. Também podemos compartilhar dados quando uma
              autoridade competente exigir, nos termos da lei.
            </p>
            <p>
              A carteirinha digital é pessoal. Empresas parceiras apenas verificam a carteirinha apresentada por
              você; elas não recebem sua base de dados.
            </p>
          </Section>

          <Section id="pagamentos" title="6. Pagamentos">
            <p>
              Ao se cadastrar, você escolhe o plano e a forma de pagamento (Pix ou link para cartão) e é
              direcionado ao WhatsApp da atlética para concluir a transação. O site não processa pagamentos e não
              armazena dados de cartão. Seu acesso à área do associado só é liberado depois que um administrador
              confirmar o pagamento.
            </p>
          </Section>

          <Section id="retencao" title="7. Por quanto tempo guardamos">
            <p>
              Guardamos seus dados enquanto sua conta existir e, depois disso, pelo tempo necessário para cumprir
              obrigações legais e resolver eventuais questões sobre pagamentos. Quando não forem mais necessários,
              serão eliminados ou anonimizados. Você pode pedir a exclusão da conta a qualquer momento.
            </p>
          </Section>

          <Section id="direitos" title="8. Seus direitos">
            <p>Conforme o art. 18 da LGPD, você pode pedir, a qualquer momento:</p>
            <List
              items={[
                "Confirmação de que tratamos seus dados e acesso a eles.",
                "Correção de dados incompletos, inexatos ou desatualizados.",
                "Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade.",
                "Portabilidade dos dados, mediante requisição.",
                "Eliminação dos dados tratados com base no seu consentimento.",
                "Informação sobre com quem compartilhamos seus dados.",
                "Informação sobre a possibilidade de não consentir e suas consequências.",
                "Revogação do consentimento.",
                "Reclamação perante a Autoridade Nacional de Proteção de Dados (ANPD).",
              ]}
            />
            <p>
              Para exercer qualquer direito, escreva para{" "}
              <a className="text-brand hover:underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              . Responderemos em prazo razoável, podendo pedir uma confirmação da sua identidade.
            </p>
          </Section>

          <Section id="seguranca" title="9. Segurança">
            <p>
              Adotamos medidas técnicas e administrativas para proteger seus dados: conexão criptografada (HTTPS),
              controle de acesso por conta individual, regras de segurança no banco de dados para que cada
              associado veja apenas o próprio cadastro e acesso às informações cadastrais restrito aos
              administradores. Nenhum sistema é totalmente imune a falhas; se houver incidente que possa causar
              risco relevante, comunicaremos você e a ANPD conforme a lei.
            </p>
          </Section>

          <Section id="cookies" title="10. Cookies">
            <p>
              Usamos apenas armazenamento essencial do navegador para manter você conectado na área do associado.
              Não usamos cookies de publicidade. Se, no futuro, adotarmos ferramentas de estatística, esta página
              será atualizada.
            </p>
          </Section>

          <Section id="menores" title="11. Menores de 18 anos">
            <p>
              Se você tem menos de 18 anos, o tratamento dos seus dados depende de consentimento específico de um
              dos pais ou responsável legal (art. 14 da LGPD). Nesse caso, fale com a atlética pelo WhatsApp antes
              de concluir a associação.
            </p>
          </Section>

          <Section id="termos" title="12. Termos de uso">
            <List
              items={[
                "A associação é pessoal e intransferível, assim como a carteirinha digital.",
                "As informações do cadastro devem ser verdadeiras e atualizadas.",
                "A carteirinha e os benefícios valem durante o período do plano pago e confirmado. Após o vencimento, o acesso fica inativo até a renovação.",
                "Preços, planos e benefícios podem ser alterados pela diretoria, sem efeito sobre períodos já pagos.",
                "O uso indevido do site, de contas de terceiros ou da carteirinha pode levar à suspensão do acesso.",
                "Descontos em empresas parceiras dependem da apresentação da carteirinha e das regras de cada parceiro.",
              ]}
            />
          </Section>

          <Section id="alteracoes" title="13. Alterações e contato">
            <p>
              Podemos atualizar este texto para refletir mudanças no site ou na lei. A data no topo da página
              indica a versão mais recente. Em caso de dúvida:
            </p>
            <p>
              E-mail:{" "}
              <a className="text-brand hover:underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              <br />
              Instagram:{" "}
              <a className="text-brand hover:underline" href={site.instagram} target="_blank" rel="noopener noreferrer">
                {site.instagramHandle}
              </a>
              <br />
              Telefones: {site.phones.map((p) => p.label).join(" / ")}
            </p>
          </Section>
        </div>
      </div>
    </>
  );
}
