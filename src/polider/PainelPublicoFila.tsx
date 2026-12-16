import { useEffect, useState } from "react";
import { ApolloProvider } from "@apollo/client/react";
import { useParams } from "react-router-dom";
import { apollo } from "../services/apollo";
import { useChamada } from "../hooks/useGabinete";
import { dataTexto, dia } from "./dados";
import { EstadoConsulta, EstilosSistema, Logo } from "./interface";
import { SomPainelFila } from "./SomPainelFila";

export default function PainelPublicoFila() {
  const { slug = "" } = useParams();
  return <ApolloProvider client={apollo}><EstilosSistema /><PainelFila key={slug} slug={slug} /></ApolloProvider>;
}

function PainelFila({ slug }: { slug: string }) {
  const consulta = useChamada(slug);
  const [telaCheia, definirTelaCheia] = useState(false);
  const [falha, definirFalha] = useState(false);
  const fila = consulta.data?.painelPublicoFila;
  const vez = fila?.protocoloAtual;
  const indisponivel = Boolean(consulta.error) || fila === null;
  useEffect(() => { document.title = "Painel de chamada · Políder"; }, []);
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
        <strong>{fila?.gabinete}</strong>
        <SomPainelFila protocolo={indisponivel ? null : vez} nome={fila?.nomeAtual} />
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
          {indisponivel
            ? "Painel indisponível"
            : vez
              ? fila?.nomeAtual || "Pessoa sem nome"
              : consulta.loading && !fila ? "Carregando…" : "Aguardando chamada"}
        </h1>
        {consulta.error ? (
          <EstadoConsulta
            error={consulta.error}
            repetir={() => void consulta.refetch()}
          />
        ) : fila && (
          vez ? <>
            <p className="queue-protocolo">Protocolo {vez}</p>
            <p>Por favor, dirija-se ao atendimento.</p>
          </> : <p>Nenhum atendimento pendente no momento.</p>
        )}
      </main>
      <footer className="queue-footer">
        <span>Painel de atendimento</span>
        <span>{dataTexto(fila?.dia ?? dia(), { dateStyle: "full" })}</span>
      </footer>
    </div>
  );
}
