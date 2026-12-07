import estilos from './vitrine.css?raw'
import recursos from './recursos.css?raw'

function RecursoVisual({ nome, icone, itens }: { nome: string; icone: string; itens: string[] }) {
  return <div className="recurso-visual">
    <span className="recurso-icone"><svg aria-hidden="true"><use href={'/assets/icones-polider.svg#' + icone} /></svg></span>
    <div><strong>{nome}</strong><ul>{itens.map(item => <li key={item}>{item}</li>)}</ul></div>
  </div>
}

export function Vitrine() {
  return <div className="vitrine"><style>{estilos + recursos}</style>
    <header className="vitrine-header">
      <a href={"#inicio"} aria-label={"Políder início"}>
        <img className="logo" src="/assets/polider.svg" alt="Políder" />
      </a>
      <nav aria-label={"Menu principal"}>
        <a href={"#solucao"}>
          {"A solução"}
        </a>
        <a href={"#telas"}>
          {"Recursos"}
        </a>
        <a href={"#planos"}>
          {"Planos"}
        </a>
        <a className={"btn"} href={"/sistema/"}>
          {"Acessar o sistema"}
        </a>
      </nav>
    </header>
    <main>
      <div className={"wrap"}>
        <section className={"hero"} id={"inicio"}>
          <div>
            <div className={"eyebrow"}>
              {"Pessoas no centro. Gestão com direção."}
            </div>
            <h1>
              {"Mais proximidade."}
              <br />
              {"Mais organização."}
              <br />
              <em>
                {"Mais liderança."}
              </em>
            </h1>
            <p className={"lead"}>
              {"Conecte pessoas, organize demandas e acompanhe cada etapa do trabalho da sua equipe em uma visão integrada."}
            </p>
            <div className={"actions"}>
              <a className={"btn green"} href={"/sistema/entrar"}>
                {"Acessar meu gabinete "}
                <span>
                  {"↗"}
                </span>
              </a>
              <a className={"btn light"} href={"#solucao"}>
                {"Explore a solução ↓"}
              </a>
            </div>
            <div className={"note"}>
              <span className={"dot"}>
              </span>
              {" Visão e gestão para liderar melhor."}
            </div>
          </div>
          <div className="recurso-hero">
            <RecursoVisual nome="Visão geral" icone="grid" itens={['Pendências do gabinete', 'Agenda', 'Movimentações recentes']} />
            <RecursoVisual nome="Pessoas e Flags" icone="users" itens={['Cadastro', 'Contatos', 'Histórico']} />
            <RecursoVisual nome="Etiquetas" icone="tag" itens={['Protocolos', 'Responsáveis', 'Acompanhamento']} />
          </div>
        </section>
        <div className={"strip"}>
          <span>
            <b>
              {"◎"}
            </b>
            {" Cadastro centrado na pessoa"}
          </span>
          <span>
            <b>
              {"↗"}
            </b>
            {" Quatro fluxos de acompanhamento"}
          </span>
          <span>
            <b>
              {"◷"}
            </b>
            {" Histórico das movimentações"}
          </span>
          <span>
            <b>
              {"◈"}
            </b>
            {" Espaços de trabalho independentes"}
          </span>
        </div>
        <section className={"content"} id={"solucao"}>
          <div className={"sectionhead"}>
            <div>
              <div className={"eyebrow"}>
                {"Uma gestão conectada"}
              </div>
              <h2>
                {"Do primeiro contato"}
                <br />
                {"ao próximo passo."}
              </h2>
            </div>
            <p>
              {"Cada demanda tem seu caminho. O Políder organiza quatro naturezas de acompanhamento, com etapas próprias e uma pessoa como referência."}
            </p>
          </div>
          <div className={"flows"}>
            <article className={"flow"}>
              <span className={"num"}>
                {"01 / ACOLHER"}
              </span>
              <h3>
                {"Atendimentos"}
              </h3>
              <p>
                {"Registre o contato, identifique a pessoa e acompanhe a realização do atendimento."}
              </p>
              <footer>
                {"Recebido → Em atendimento → Atendido"}
              </footer>
            </article>
            <article className={"flow"}>
              <span className={"num"}>
                {"02 / ENCAMINHAR"}
              </span>
              <h3>
                {"Solicitações"}
              </h3>
              <p>
                {"Organize necessidades, responsáveis e prazos, com registro da resposta e do resultado."}
              </p>
              <footer>
                {"Recebida → Em análise → Solucionada"}
              </footer>
            </article>
            <article className={"flow"}>
              <span className={"num"}>
                {"03 / ORGANIZAR"}
              </span>
              <h3>
                {"Agendamentos"}
              </h3>
              <p>
                {"Acompanhe compromissos, confirmações e realização, preservando o histórico ao reagendar."}
              </p>
              <footer>
                {"Solicitado → Agendado → Realizado"}
              </footer>
            </article>
            <article className={"flow"}>
              <span className={"num"}>
                {"04 / CONECTAR"}
              </span>
              <h3>
                {"Eventos"}
              </h3>
              <p>
                {"Reúna participações em um mesmo evento e acompanhe confirmação e presença separadamente."}
              </p>
              <footer>
                {"Inscrito → Confirmado → Presente"}
              </footer>
            </article>
          </div>
        </section>
      </div>
      <div className={"wrap"}>
        <section className={"content"} id={"telas"}>
          <div className={"sectionhead"}>
            <div>
              <div className={"eyebrow"}>
                {"Por dentro do sistema"}
              </div>
              <h2>
                {"Recursos do gabinete"}
              </h2>
            </div>
            <p>
              {"Acompanhe pessoas, demandas, compromissos e participações em um só lugar."}
            </p>
          </div>
          <div className={"showcase-nav"} aria-label={"Telas do sistema"}>
            <a href={"#vitrine-painel"}>
              {"Visão geral"}
            </a>
            <a href={"#vitrine-pessoas"}>
              {"Pessoas e Flags"}
            </a>
            <a href={"#vitrine-etiquetas"}>
              {"Etiquetas e fila"}
            </a>
            <a href={"#vitrine-eventos"}>
              {"Agenda e eventos"}
            </a>
          </div>
          <article className={"showcase-screen"} id={"vitrine-painel"}>
            <div className={"showcase-copy"}>
              <span className={"eyebrow"}>
                {"Visão geral"}
              </span>
              <h3>
                {"As prioridades do gabinete, em uma tela"}
              </h3>
              <p>
                {"Acompanhe pendências, prazos, agenda e movimentações. Cadastre uma pessoa ou crie uma etiqueta pelos atalhos do painel."}
              </p>
            </div>
            <RecursoVisual nome="Seu trabalho em perspectiva" icone="grid" itens={['Indicadores por período', 'Prioridades do gabinete', 'Agenda da semana']} />
          </article>
          <article className={"showcase-screen"} id={"vitrine-pessoas"}>
            <div className={"showcase-copy"}>
              <span className={"eyebrow"}>
                {"Pessoas e Flags"}
              </span>
              <h3>
                {"Encontre a pessoa e veja o que já foi feito"}
              </h3>
              <p>
                {"Consulte cadastros, contatos e acompanhamentos. Organize grupos com Flags de nomes e cores personalizados."}
              </p>
            </div>
            <RecursoVisual nome="Cadastro e acompanhamento" icone="users" itens={['Contatos e endereço', 'Lideranças vinculadas', 'Flags personalizadas']} />
          </article>
          <article className={"showcase-screen"} id={"vitrine-etiquetas"}>
            <div className={"showcase-copy"}>
              <span className={"eyebrow"}>
                {"Etiquetas e fila"}
              </span>
              <h3>
                {"Da chegada ao próximo passo"}
              </h3>
              <p>
                {"Cada etiqueta recebe um protocolo. O histórico reúne as movimentações e as observações gerais da equipe."}
              </p>
            </div>
            <RecursoVisual nome="Fila e protocolos" icone="tag" itens={['Chegada e vez atual', 'Prazos de resposta', 'Histórico das movimentações']} />
          </article>
          <article className={"showcase-screen"} id={"vitrine-eventos"}>
            <div className={"showcase-copy"}>
              <span className={"eyebrow"}>
                {"Agenda e eventos"}
              </span>
              <h3>
                {"Do compromisso à presença"}
              </h3>
              <p>
                {"Consulte a agenda e cadastre eventos com atividades de escolha única ou múltipla. Veja os totais de inscritos, confirmados e presentes, além do ranking por atividade."}
              </p>
            </div>
            <RecursoVisual nome="Agenda e eventos" icone="calendar" itens={['Compromissos', 'Inscrições e confirmações', 'Controle de presença']} />
          </article>
        </section>
        <section className={"content"} id={"planos"}>
          <div className={"sectionhead"}>
            <div>
              <div className={"eyebrow"}>
                {"Recursos por plano"}
              </div>
              <h2>
                {"Escolha o plano certo para seu gabinete"}
              </h2>
            </div>
            <p>
              {"Comece organizando as demandas do gabinete e amplie os recursos conforme a rotina da equipe."}
            </p>
          </div>
          <div className={"showcase-plans"}>
            <article className={"plan-card"}>
              <h3>
                {"Básico"}
              </h3>
              <p className={"plan-description"}>
                {"Organize os cadastros e compromissos do gabinete."}
              </p>
              <ul className={"plan-features"}>
                <li>
                  {"Cadastro de pessoas"}
                </li>
                <li>
                  {"Agendamentos e agenda"}
                </li>
                <li>
                  {"Solicitações e histórico de acompanhamento"}
                </li>
                <li>
                  {"Protocolo nas etiquetas"}
                </li>
              </ul>
              <div className={"plan-price"}>
                <span>
                  {"Investimento"}
                </span>
                <strong>
                  {"Sob consulta"}
                </strong>
              </div>
            </article>
            <article className={"plan-card plan-highlight"}>
              <span className={"plan-badge"}>
                {"Para atendimento presencial"}
              </span>
              <h3>
                {"Plus"}
              </h3>
              <p className={"plan-description"}>
                {"Organize o atendimento presencial do início ao fim."}
              </p>
              <ul className={"plan-features"}>
                <li>
                  {"Tudo do Básico"}
                </li>
                <li>
                  {"Cadastro e vínculo de lideranças"}
                </li>
                <li>
                  {"Etiquetas de atendimento"}
                </li>
                <li>
                  {"Fila diária e painel de chamada"}
                </li>
              </ul>
              <div className={"plan-price"}>
                <span>
                  {"Investimento"}
                </span>
                <strong>
                  {"Sob consulta"}
                </strong>
              </div>
            </article>
            <article className={"plan-card"}>
              <h3>
                {"Pro"}
              </h3>
              <p className={"plan-description"}>
                {"Gerencie eventos e acompanhe as participações."}
              </p>
              <ul className={"plan-features"}>
                <li>
                  {"Tudo do Plus"}
                </li>
                <li>
                  {"Cadastro de eventos e atividades"}
                </li>
                <li>
                  {"Inscrição, confirmação e controle de presença"}
                </li>
                <li>
                  {"Indicadores por evento e atividade"}
                </li>
              </ul>
              <div className={"plan-price"}>
                <span>
                  {"Investimento"}
                </span>
                <strong>
                  {"Sob consulta"}
                </strong>
              </div>
            </article>
          </div>
          <div className={"actions"}>
            <a className={"btn green"} href={"/sistema/entrar"}>
              {"Acessar o gabinete"}
            </a>
          </div>
        </section>
      </div>
        <div className={"wrap"}>
          <section className={"content people"} id={"gestao"}>
            <div className={"timeline"}>
              <div className={"eyebrow"}>
                {"Histórico da pessoa"}
              </div>
              <div className={"entry"}>
                <b>
                  {"Contato recebido"}
                </b>
                <small>
                  {"A equipe registra o atendimento e o vincula à pessoa."}
                </small>
              </div>
              <div className={"entry"}>
                <b>
                  {"Solicitação em acompanhamento"}
                </b>
                <small>
                  {"Uma necessidade dá origem a um registro próprio."}
                </small>
              </div>
              <div className={"entry"}>
                <b>
                  {"Próximo compromisso organizado"}
                </b>
                <small>
                  {"Um agendamento se conecta ao percurso da pessoa."}
                </small>
              </div>
              <div className={"entry"}>
                <b>
                  {"História preservada"}
                </b>
                <small>
                  {"Responsáveis, datas e mudanças registrados."}
                </small>
              </div>
            </div>
            <div>
              <div className={"eyebrow"}>
                {"Contexto para agir melhor"}
              </div>
              <h2>
                {"O trabalho evolui."}
                <br />
                {"O histórico acompanha."}
              </h2>
              <p>
                {"Atendimentos podem originar solicitações e novos agendamentos. Cada registro mantém seu próprio acompanhamento, sem perder a relação com a pessoa."}
              </p>
              <div className={"points"}>
                <span>
                  {"Responsáveis e autoria das movimentações"}
                </span>
                <span>
                  {"Dados separados por espaço de trabalho"}
                </span>
              </div>
            </div>
          </section>
          <section className={"faq"} id={"duvidas"}>
            <div className={"eyebrow"}>
              {"Entenda o Políder"}
            </div>
            <h2>
              {"Clareza em cada detalhe."}
            </h2>
            <details>
              <summary>
                {"O que são as etiquetas no Políder?"}
              </summary>
              <p>
                {"São registros operacionais de acompanhamento com identificador próprio, vinculados a uma pessoa. Cada registro tem uma natureza: atendimento, solicitação, agendamento ou participação em evento."}
              </p>
            </details>
            <details>
              <summary>
                {"Uma pessoa pode ter vários acompanhamentos?"}
              </summary>
              <p>
                {"Sim. A mesma pessoa pode ter vários registros, cada um com suas etapas e histórico. Registros relacionados também podem manter um vínculo de origem."}
              </p>
            </details>
            <details>
              <summary>
                {"Confirmar participação significa registrar presença?"}
              </summary>
              <p>
                {"Não. A confirmação indica a intenção de participar. A presença é registrada em uma etapa separada de check-in, validada pela equipe."}
              </p>
            </details>
            <details>
              <summary>
                {"Como a equipe se organiza?"}
              </summary>
              <p>
                {"O modelo prevê os papéis de líder, coordenador e assessor. A atuação de cada integrante depende das permissões do espaço de trabalho e dos recursos contratados."}
              </p>
            </details>
            <details>
              <summary>
                {"Os cadastros são compartilhados entre organizações?"}
              </summary>
              <p>
                {"O modelo prevê espaços independentes. Pessoas, registros e históricos pertencem ao seu próprio ambiente, com acesso sujeito à identidade e às permissões dos usuários."}
              </p>
            </details>
          </section>
          <section className={"cta"}>
            <div>
              <h2>
                {"Liderar começa por acompanhar."}
              </h2>
              <p>
                {"Conheça os fluxos que conectam pessoas, equipe e trabalho."}
              </p>
            </div>
            <a className={"btn green"} href={"/sistema/entrar"}>
              {"Acessar o gabinete"}
            </a>
          </section>
          <footer className={"bottom"}>
            <img src={"/assets/polider.svg"} alt={"Políder"} />
            <span>
              {"Visão e gestão para liderar melhor."}
            </span>
            <a href={"#inicio"}>
              {"Voltar ao início ↑"}
            </a>
          </footer>
        </div>
      </main>
  </div>
}
