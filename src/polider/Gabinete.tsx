import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useChamada, useTotaisAtalhos } from "../hooks/useGabinete";
import { Dashboard } from "./Dashboard";
import { abas } from "./navegacao";
import type { Aba, Filtro } from "./navegacao";
import { JanelasGabinete } from "./Detalhes";
import { PerfilPessoa } from "./PerfilPessoa";
import { ConfiguracoesConta } from "./ConfiguracoesConta";
import type { ContextoCadastro, Janela } from "./Cadastros";
import { dataTexto, dia, iniciais, papeis, tipos } from "./dados";
import type { Gabinete as Espaco, Membro } from "./dados";
import { Avatar, EstadoConsulta, Icone, Logo } from "./interface";
import { Registros } from "./Registros";
import { PainelMarcacoes } from "./Marcacoes";
import { PainelEvento } from "./PainelEvento";

const MapaPessoas = lazy(() => import("./MapaPessoas"));

const atalhosGabinete = [
  {
    tipo: "cadastroPessoa",
    aba: "pessoas",
    icone: "users",
    titulo: "Nova pessoa",
    resumo: "Cadastre um novo contato no gabinete.",
    acao: "Cadastrar pessoa",
  },
  {
    tipo: "cadastroEtiqueta",
    aba: "etiquetas",
    icone: "tag",
    titulo: "Nova etiqueta",
    resumo: "Registre uma demanda e acompanhe o andamento.",
    acao: "Criar etiqueta",
  },
  {
    tipo: "cadastroMarcacao",
    aba: "marcacoes",
    icone: "activity",
    titulo: "Nova marcação",
    resumo: "Registre um exame ou retorno de avaliação.",
    acao: "Registrar marcação",
  },
  {
    tipo: "aniversarios",
    aba: "dashboard",
    icone: "calendar",
    titulo: "Aniversariantes",
    resumo: "Confira quem faz aniversário hoje.",
    acao: "Ver aniversariantes",
  },
  {
    tipo: "fila",
    aba: "etiquetas",
    icone: "clock",
    titulo: "Fila de espera",
    resumo: "Acompanhe a ordem dos atendimentos de hoje.",
    acao: "Abrir fila de espera",
  },
] as const;

type AtalhoGabinete = (typeof atalhosGabinete)[number];
type TipoAtalho = AtalhoGabinete["tipo"];
type LocalMenuConta = "lateral" | "topo";

function MenuContaGabinete({
  local, membro, aberto, alternar, fechar, gerenciarUsuarios, abrirConfiguracoes, sair,
}: {
  local: LocalMenuConta;
  membro: Membro;
  aberto: boolean;
  alternar: () => void;
  fechar: () => void;
  gerenciarUsuarios?: () => void;
  abrirConfiguracoes: () => void;
  sair: () => void;
}) {
  const id = useId();
  const area = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const noTopo = local === "topo";

  useEffect(() => {
    if (!aberto) return;
    function fecharAoClicarFora(evento: PointerEvent) {
      if (evento.target instanceof Node && !area.current?.contains(evento.target)) fechar();
    }
    document.addEventListener("pointerdown", fecharAoClicarFora);
    return () => document.removeEventListener("pointerdown", fecharAoClicarFora);
  }, [aberto, fechar]);

  return (
    <div
      className={noTopo ? "account-area account-area-topo" : "account-area"}
      ref={area}
      onBlur={(e) => {
        if (aberto && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) fechar();
      }}
      onKeyDown={(e) => {
        if (aberto && e.key === "Escape") {
          e.preventDefault();
          fechar();
          botao.current?.focus();
        }
      }}
    >
      <button
        ref={botao}
        type="button"
        className={noTopo ? "avatar navy top-avatar" : "account"}
        aria-label={`Opções da conta de ${membro.nome}`}
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        onClick={alternar}
      >
        {noTopo ? (membro.fotoUrl ? <img className="avatar-foto" src={membro.fotoUrl} alt="" /> :
          <span aria-hidden="true">{iniciais(membro.nome)}</span>) : (
          <>
            <Avatar nome={membro.nome} escuro fotoUrl={membro.fotoUrl} />
            <span className="account-copy">
              <strong>{membro.nome}</strong>
              <small>{papeis[membro.papel]}</small>
            </span>
          </>
        )}
      </button>
      {aberto && (
        <div className="profile-options" id={id}>
          {gerenciarUsuarios && <button type="button" onClick={gerenciarUsuarios}>Gestão de usuários</button>}
          <button type="button" onClick={abrirConfiguracoes}>Configurações da conta</button>
          <button type="button" onClick={sair}>Sair</button>
        </div>
      )}
    </div>
  );
}

export function Gabinete({
  membro,
  gabinete,
  sair,
}: {
  membro: Membro;
  gabinete: Espaco;
  sair: () => void;
}) {
  const [params, definirParams] = useSearchParams();
  const atalhosRef = useRef<HTMLElement>(null);
  const [janela, abrir] = useState<Janela | null>(null);
  const [toast, definirToast] = useState("");
  const [menu, definirMenu] = useState(false);
  const [compacto, definirCompacto] = useState(
    () => localStorage.getItem("polider.sidebar") === "compacta",
  );
  const [perfil, definirPerfil] = useState<LocalMenuConta | null>(null);
  const fecharPerfil = useCallback(() => definirPerfil(null), []);
  const [escuro, definirEscuro] = useState(
    () => localStorage.getItem("polider.tema") === "escuro",
  );
  const gerir = membro.papel === "LIDER" || membro.papel === "COORDENADOR";
  const plano = gabinete.plano;
  const atendimento = plano.limiteAtendimentosMensais !== 0;
  const consultaTotais = useTotaisAtalhos(atendimento);
  const totalAniversariantes = consultaTotais.data?.totalAniversariantesHoje;
  const totalNaFila = consultaTotais.data?.totalPessoasNaFilaHoje;
  const contadores: Partial<Record<TipoAtalho, { total?: number; resumo: string }>> = {
    aniversarios: {
      total: totalAniversariantes,
      resumo: totalAniversariantes === undefined
        ? consultaTotais.error ? "Contagem indisponível." : "Consultando aniversariantes…"
        : `${totalAniversariantes} ${totalAniversariantes === 1 ? "aniversariante" : "aniversariantes"} hoje.`,
    },
    fila: {
      total: totalNaFila,
      resumo: totalNaFila === undefined
        ? consultaTotais.error ? "Contagem indisponível." : "Consultando a fila…"
        : `${totalNaFila} ${totalNaFila === 1 ? "pessoa aguarda" : "pessoas aguardam"} atendimento hoje.`,
    },
  };
  const agenda = plano.permiteAgenda || plano.permiteEventos;
  const libera = {
    ATENDIMENTO: atendimento,
    SOLICITACAO: true,
    AGENDAMENTO: gerir && plano.permiteAgenda,
    PARTICIPACAO: gerir && plano.permiteEventos,
  };
  const permitidas = tipos.filter((t) => libera[t]);
  const visiveis: Aba[] = [
    "dashboard",
    "pessoas",
    "etiquetas",
    ...(plano.permiteMarcacoes ? ["marcacoes" as const] : []),
    ...(agenda ? ["agenda" as const] : []),
    ...(gerir && plano.permiteLiderancas ? ["lideres" as const] : []),
    ...(gerir && plano.permiteEventos ? ["eventos" as const] : []),
  ];
  const solicitada = params.get("aba") as Aba;
  const aba =
    visiveis.includes(solicitada) || (gerir && solicitada === "equipe")
      ? solicitada
      : "dashboard";
  const eventoId = aba === "eventos" ? params.get("evento") : null;
  const pessoaId = aba === "pessoas" ? params.get("pessoa") : null;
  const emConfiguracoes = params.get("configuracoes") === "conta";
  const filtroPedido = params.get("filtro") as Filtro;
  const filtros: Filtro[] =
    aba === "agenda"
      ? ["all", "today", "upcoming"]
      : [
          "all",
          "pending",
          "late",
          "done",
          ...(atendimento ? ["queue" as const] : []),
        ];
  const filtro = filtros.includes(filtroPedido) ? filtroPedido : "all";

  useEffect(() => {
    document.body.classList.toggle("dark", escuro);
    document.body.classList.toggle("sidebar-collapsed", compacto);
    return () => document.body.classList.remove("dark", "sidebar-collapsed");
  }, [escuro, compacto]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => definirToast(""), 4500);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    document.title = (emConfiguracoes ? "Configurações da conta" : pessoaId ? "Perfil da pessoa" : abas[aba].nome) + " · Políder";
    const etiqueta = atalhosRef.current?.querySelector<HTMLDetailsElement>("details.cadastroEtiqueta");
    if (etiqueta) etiqueta.open = true;
  }, [aba, pessoaId, emConfiguracoes]);

  function navegar(novaAba: Aba, novoFiltro: Filtro = "all") {
    const novos: Record<string, string> = {};
    if (novaAba !== "dashboard") novos.aba = novaAba;
    if (novoFiltro !== "all") novos.filtro = novoFiltro;
    definirParams(novos);
    definirMenu(false);
    fecharPerfil();
    window.scrollTo(0, 0);
  }
  function abrirAtalho({ tipo, aba }: AtalhoGabinete) {
    if (tipo === "fila") {
      navegar(aba, "queue");
      return;
    }
    navegar(aba);
    abrir({ tipo });
  }
  function abrirEvento(id: string) {
    abrir(null);
    if (id !== eventoId) {
      definirParams({ aba: "eventos", evento: id });
      definirMenu(false);
      fecharPerfil();
      window.scrollTo(0, 0);
    }
  }
  const contexto: ContextoCadastro = {
    abrir: destino => {
      if (destino.tipo !== "pessoa") {
        abrir(destino);
        return;
      }
      abrir(null);
      if (destino.id === pessoaId) return;
      definirParams({ aba: "pessoas", pessoa: destino.id });
      definirMenu(false);
      window.scrollTo(0, 0);
    },
    abrirEvento,
    fechar: () => abrir(null),
    aviso: definirToast,
    membro,
    gabinete,
    podeGerir: gerir,
    naturezasDisponiveis: permitidas,
  };
  const opcoesConta = {
    membro,
    fechar: fecharPerfil,
    gerenciarUsuarios: gerir ? () => navegar("equipe") : undefined,
    abrirConfiguracoes: () => {
      fecharPerfil();
      abrir(null);
      definirMenu(false);
      definirParams({ configuracoes: "conta" });
      window.scrollTo(0, 0);
    },
    sair,
  };
  return (
    <>
      <div
        className={"mobile-shade " + (menu ? "visible" : "")}
        onClick={() => definirMenu(false)}
      />
      <aside className={"sidebar " + (menu ? "open" : "")} id="sidebar">
        <Link
          className="logo-link"
          to="/"
          aria-label="Site institucional Políder"
        >
          {gabinete.logoUrl ? <img className="logo-gabinete" src={gabinete.logoUrl} alt={gabinete.nome} /> : <Logo invertida={escuro} />}
          <img className="logo-compact" src={gabinete.logoUrl ?? "/favicon.svg"} alt="" />
        </Link>
        <div className="tenant-name" title={gabinete.nome}>
          {gabinete.nome}
        </div>
        <div className="nav-label">PRINCIPAL</div>
        <nav aria-label="Navegação do sistema">
          {visiveis.map((id) => (
            <button
              className={"nav " + (!emConfiguracoes && aba === id ? "active" : "")}
              key={id}
              title={abas[id].nome}
              aria-label={abas[id].nome}
              aria-current={!emConfiguracoes && aba === id ? "page" : undefined}
              onClick={() => navegar(id)}
            >
              <Icone nome={abas[id].icone} />
              <span className="nav-text">{abas[id].nome}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="team-note">
            <span className="mint-icon">
              <Icone nome="shield" />
            </span>
            <strong>Gestão com propósito.</strong>
            <p>
              Cada pessoa importa.
              <br />
              Cada etapa conta.
            </p>
          </div>
          <MenuContaGabinete {...opcoesConta} local="lateral" aberto={perfil === "lateral"}
            alternar={() => definirPerfil(atual => atual === "lateral" ? null : "lateral")} />
        </div>
      </aside>
      <div className="shell gabinete-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-btn mobile-menu"
              aria-label="Alternar menu lateral"
              aria-controls="sidebar"
              onClick={() => {
                if (matchMedia("(max-width: 760px)").matches)
                  definirMenu(!menu);
                else {
                  localStorage.setItem(
                    "polider.sidebar",
                    compacto ? "expandida" : "compacta",
                  );
                  definirCompacto(!compacto);
                }
              }}
            >
              <Icone nome="menu" />
            </button>
            <span>{gabinete.nome}</span>
            <span className="slash">/</span>
            <strong>{emConfiguracoes ? "Configurações da conta" : abas[aba].nome}</strong>
          </div>
          <div className="top-actions">
            <button
              className="icon-btn"
              title="Alternar tema"
              aria-label="Alternar tema"
              aria-pressed={escuro}
              onClick={() => {
                localStorage.setItem(
                  "polider.tema",
                  escuro ? "claro" : "escuro",
                );
                definirEscuro(!escuro);
              }}
            >
              <Icone nome="sun" />
            </button>
            <button
              className="icon-btn notification"
              aria-label="Ver prioridades"
              onClick={() => {
                if (aba === "dashboard")
                  document
                    .getElementById("prioridades")
                    ?.scrollIntoView({ behavior: "smooth" });
                else navegar("etiquetas", "pending");
              }}
            >
              <Icone nome="bell" />
              <i />
            </button>
            <MenuContaGabinete {...opcoesConta} local="topo" aberto={perfil === "topo"}
              alternar={() => definirPerfil(atual => atual === "topo" ? null : "topo")} />
          </div>
        </header>
        <main>
          {emConfiguracoes ? (
            <ConfiguracoesConta contexto={contexto} />
          ) : pessoaId ? (
            <PerfilPessoa key={pessoaId} id={pessoaId} contexto={contexto} voltar={() => navegar("pessoas")} />
          ) : eventoId ? (
            <PainelEvento key={eventoId} id={eventoId} contexto={contexto} voltar={() => navegar("eventos")} />
          ) : <>
          <div className="page-heading">
            <div>
              <div className="overline">
                {aba === "dashboard"
                  ? "BEM-VINDO AO SEU ESPAÇO"
                  : "SEU TRABALHO ORGANIZADO"}
              </div>
              <h1>
                {aba === "dashboard" ? (
                  <>
                    Olá, {membro.nome.split(" ")[0]}
                    <span className="hello">.</span>
                  </>
                ) : (
                  abas[aba].nome
                )}
              </h1>
              <p>{abas[aba].descricao}</p>
            </div>
            <div className="today">
              <Icone nome="calendar" />
              <span>
                {dataTexto(dia(), {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </span>
            </div>
          </div>
          <section ref={atalhosRef} className="atalhos-gabinete" aria-label="Atalhos do gabinete">
            <div className="atalhos-intro">
              <span>Comece por aqui</span>
              <h2>Proximidade que se transforma em ação.</h2>
              <p>Cadastre uma pessoa ou dê o próximo passo em um acompanhamento.</p>
            </div>
            <div className="atalhos-lista">
              {atalhosGabinete.filter(({ tipo }) =>
                (tipo !== "fila" || atendimento) && (tipo !== "cadastroMarcacao" || plano.permiteMarcacoes)
              ).map(atalho => {
                const { tipo, icone, titulo, resumo, acao } = atalho;
                const contador = contadores[tipo];
                return (
                  <details key={tipo} name="atalhos-gabinete" className={tipo}>
                    <summary>
                      <span className="atalho-texto">
                        <strong>{titulo}</strong>
                        <span aria-hidden="true">|</span>
                        <small>{resumo}</small>
                      </span>
                      <span className="atalho-indicadores">
                        {contador && (
                          <span className="atalho-contador" aria-label={contador.resumo}>{contador.total ?? "—"}</span>
                        )}
                        <span className="atalho-seta"><Icone nome="chevron" /></span>
                      </span>
                    </summary>
                    <div className="atalho-conteudo">
                      {contador && <p className="atalho-total" role="status">{contador.resumo}</p>}
                      <button type="button" className="btn primary" onClick={() => abrirAtalho(atalho)}>
                        {acao}
                      </button>
                      <span className="atalho-ilustracao" aria-hidden="true"><Icone nome={icone} /></span>
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
          {aba === "pessoas" && (
            <Suspense fallback={<p className="empty" role="status">Carregando mapa de pessoas…</p>}>
              <MapaPessoas />
            </Suspense>
          )}
          {aba === "dashboard" ? (
            <Dashboard
              agendaDisponivel={agenda}
              navegar={navegar}
              abrir={(id) => abrir({ tipo: "etiqueta", id })}
              aniversarios={() => abrir({ tipo: "aniversarios" })}
            />
          ) : aba === "marcacoes" ? (
            <PainelMarcacoes contexto={contexto} />
          ) : (
            <Registros
              key={aba}
              contexto={contexto}
              aba={aba}
              filtro={filtro}
              mudarFiltro={(f) => navegar(aba, f)}
              atendimento={atendimento}
            />
          )}
          </>}
          <footer className="page-footer">
            <span>
              Políder <span className="footer-dot">·</span> visão e gestão para
              liderar melhor.
            </span>
          </footer>
        </main>
      </div>
      {janela && (
        <JanelasGabinete
          key={janela.tipo + ("id" in janela ? (janela.id ?? "") : "")}
          janela={janela}
          contexto={contexto}
        />
      )}
      <div className={"toast " + (toast ? "visible" : "")} role="status">
        {toast}
      </div>
    </>
  );
}

export function PainelFila({ gabinete }: { gabinete: Espaco }) {
  const consulta = useChamada();
  const [telaCheia, definirTelaCheia] = useState(false);
  const [falha, definirFalha] = useState(false);
  const fila = consulta.data?.filaAtendimentoHoje;
  const vez = fila?.vezAtual?.pessoa.nome;
  useEffect(() => {
    const atualizar = () =>
      definirTelaCheia(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", atualizar);
    return () => document.removeEventListener("fullscreenchange", atualizar);
  }, []);
  return (
    <div className="queue-screen">
      <header className="queue-header">
        <Logo />
        <strong>{gabinete.nome}</strong>
        <button
          className="btn"
          onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen();
              else await document.documentElement.requestFullscreen();
            } catch {
              definirFalha(true);
            }
          }}
        >
          {falha
            ? "Tela cheia indisponível"
            : telaCheia
              ? "Sair da tela cheia"
              : "Tela cheia"}
        </button>
      </header>
      <main className="queue-main" aria-live="polite" aria-atomic="true">
        <div className="queue-label">
          {vez ? "Vez atual" : "Fila de atendimento"}
        </div>
        <h1>
          {consulta.error
            ? "Fila indisponível"
            : vez ||
              (consulta.loading && !fila
                ? "Carregando…"
                : "Aguardando chamada")}
        </h1>
        {consulta.error ? (
          <EstadoConsulta
            error={consulta.error}
            repetir={() => void consulta.refetch()}
          />
        ) : (
          <p>
            {vez
              ? "Por favor, dirija-se ao atendimento."
              : fila && "Nenhum atendimento pendente no momento."}
          </p>
        )}
      </main>
      <footer className="queue-footer">
        <span>Painel de atendimento</span>
        <span>{dataTexto(fila?.dia ?? dia(), { dateStyle: "full" })}</span>
      </footer>
    </div>
  );
}
