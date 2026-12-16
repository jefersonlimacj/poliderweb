import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ApolloProvider } from "@apollo/client/react";
import { useParams } from "react-router-dom";
import { apollo } from "../services/apollo";
import { useChamada } from "../hooks/useGabinete";
import { dataTexto, dia } from "./dados";
import { EstadoConsulta, EstilosSistema, Logo } from "./interface";
import { VideoFila } from "./VideoFila";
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
  const [videoComErro, definirVideoComErro] = useState("");
  const video = !indisponivel && fila?.videoFilaAtivo && fila.videoFilaId !== videoComErro ? fila.videoFilaId : null;
  const painel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const alvo = painel.current;
    const conteudo = alvo?.firstElementChild;
    if (!alvo || !conteudo || !video || !vez) return;
    alvo.dataset.chamada = "ativa";
    // Entrada e saída de meio segundo, com dez segundos de leitura.
    const tempo = { duration: 11000, fill: "both" as const };
    const offsets = [0, 500 / 11000, 10500 / 11000, 1];
    const modal = conteudo.animate({
      transform: ["scale(0)", "scale(1)", "scale(1)", "scale(0)"], offset: offsets,
    }, tempo);
    const fundo = alvo.animate({
      backdropFilter: ["blur(0)", "blur(10px)", "blur(10px)", "blur(0)"], offset: offsets,
    }, tempo);
    const limpar = () => {
      modal.onfinish = null;
      modal.cancel();
      fundo.cancel();
      delete alvo.dataset.chamada;
    };
    modal.onfinish = limpar;
    return limpar;
  }, [video, vez]);
  return (
    <>
    {video && <VideoFila key={video} id={video} falhou={definirVideoComErro} />}
    <div ref={painel} className={video ? "fila-com-video" : undefined}>
    <div className="queue-screen">
      <header className="queue-header">
        <Logo />
        <strong>{fila?.gabinete}</strong>
        <SomPainelFila bip={fila?.bipFila ?? true} vozAtiva={fila?.vozFila ?? true} frase={fila?.fraseFila} protocolo={indisponivel ? null : vez} nome={fila?.nomeAtual} />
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
    </div>
    </>
  );
}
