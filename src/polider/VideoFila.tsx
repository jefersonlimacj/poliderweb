import { useEffect, useRef, useState } from 'react'

type Player = {
  setVolume(volume: number): void
  unMute(): void
  playVideo(): void
  destroy(): void
}
type YouTube = {
  Player: new (elemento: HTMLElement, opcoes: {
    videoId: string
    playerVars: Record<string, string | number>
    events: {
      onReady(evento: { target: Player }): void
      onStateChange(evento: { data: number }): void
      onAutoplayBlocked(): void
      onError(): void
    }
  }) => Player
}

let carregamento: Promise<YouTube> | undefined
function carregarYoutube() {
  const janela = window as Window & { YT?: YouTube; onYouTubeIframeAPIReady?: () => void }
  if (janela.YT?.Player) return Promise.resolve(janela.YT)
  return carregamento ??= new Promise<YouTube>((resolve, reject) => {
    const script = document.createElement('script')
    janela.onYouTubeIframeAPIReady = () => resolve(janela.YT!)
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => { carregamento = undefined; reject() }
    document.head.appendChild(script)
  })
}

function iniciar(player: Player) {
  player.setVolume(30)
  player.unMute()
  player.playVideo()
}

export function VideoFila({ id, falhou }: { id: string; falhou: (id: string) => void }) {
  const caixa = useRef<HTMLDivElement>(null)
  const player = useRef<Player | null>(null)
  const [bloqueado, definirBloqueado] = useState(false)
  useEffect(() => {
    let ativo = true
    const erro = () => { if (ativo) falhou(id) }
    const limite = window.setTimeout(erro, 20000)
    carregarYoutube().then(yt => {
      if (!ativo || !caixa.current) return
      const alvo = document.createElement('div')
      caixa.current.replaceChildren(alvo)
      player.current = new yt.Player(alvo, {
        videoId: id,
        playerVars: { controls: 0, disablekb: 1, fs: 0, loop: 1, playlist: id, playsinline: 1, origin: location.origin },
        events: {
          onReady: ({ target }) => {
            window.clearTimeout(limite)
            if (ativo) iniciar(target)
          },
          onAutoplayBlocked: () => definirBloqueado(true),
          onStateChange: ({ data }) => { if (data === 1) definirBloqueado(false) },
          onError: erro,
        },
      })
    }).catch(erro)
    return () => {
      ativo = false
      window.clearTimeout(limite)
      player.current?.destroy()
      player.current = null
    }
  }, [id, falhou])

  return <>
    <div className="fila-video" ref={caixa} />
    {bloqueado && <button className="btn fila-iniciar" onClick={() => player.current && iniciar(player.current)}>Iniciar vídeo com som</button>}
  </>
}
