import { useEffect, useId, useRef, useState } from 'react'
import { compactarImagem } from './CampoImagem'
import { Icone, Modal } from './interface'

export function FotoCadastroPessoa({ atual, valor, escolher, processando, definirProcessando, bloqueado }: {
  atual?: string | null; valor?: string | null; escolher: (valor: string | null) => void
  processando: boolean; definirProcessando: (valor: boolean) => void; bloqueado: boolean
}) {
  const [aberto, definirAberto] = useState(false)
  const [camera, definirCamera] = useState(false)
  const [pronta, definirPronta] = useState(false)
  const [erro, definirErro] = useState('')
  const arquivo = useRef<HTMLInputElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const moldura = useRef<HTMLButtonElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const previa = valor === undefined ? atual : valor && 'data:image/jpeg;base64,' + valor

  useEffect(() => {
    if (!aberto) return
    function fecharAoClicarFora(evento: PointerEvent) {
      if (evento.target instanceof Node && !area.current?.contains(evento.target)) definirAberto(false)
    }
    document.addEventListener('pointerdown', fecharAoClicarFora)
    return () => document.removeEventListener('pointerdown', fecharAoClicarFora)
  }, [aberto])

  useEffect(() => {
    if (!camera) return
    let cancelado = false
    let fluxo: MediaStream | undefined
    async function iniciar() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Câmera indisponível.')
        fluxo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        if (cancelado) fluxo.getTracks().forEach(faixa => faixa.stop())
        else if (video.current) video.current.srcObject = fluxo
      } catch {
        if (!cancelado) {
          definirCamera(false)
          definirErro('Não foi possível abrir a câmera. Confira a permissão do navegador ou importe uma imagem.')
        }
      }
    }
    void iniciar()
    return () => {
      cancelado = true
      fluxo?.getTracks().forEach(faixa => faixa.stop())
    }
  }, [camera])

  function fechar() {
    definirCamera(false)
    definirPronta(false)
    definirAberto(false)
  }

  async function salvar(imagem: Blob) {
    definirProcessando(true)
    definirErro('')
    try {
      escolher(await compactarImagem(imagem))
      fechar()
    } catch (falha) {
      definirErro(falha instanceof Error ? falha.message : 'Não foi possível processar a foto.')
    } finally {
      definirProcessando(false)
    }
  }

  function capturar() {
    const quadro = video.current
    if (!quadro?.videoWidth || !quadro.videoHeight) return
    const proporcao = 3 / 4
    const larguraRecorte = Math.min(quadro.videoWidth, quadro.videoHeight * proporcao)
    const alturaRecorte = larguraRecorte / proporcao
    const unidade = Math.max(1, Math.floor(Math.min(larguraRecorte / 3, 160)))
    const canvas = document.createElement('canvas')
    canvas.width = unidade * 3
    canvas.height = unidade * 4
    const contexto = canvas.getContext('2d')
    if (!contexto) return
    contexto.drawImage(quadro,
      (quadro.videoWidth - larguraRecorte) / 2, (quadro.videoHeight - alturaRecorte) / 2,
      larguraRecorte, alturaRecorte, 0, 0, canvas.width, canvas.height)
    definirProcessando(true)
    canvas.toBlob(foto => {
      if (foto) void salvar(foto)
      else {
        definirProcessando(false)
        definirErro('Não foi possível registrar a foto.')
      }
    }, 'image/jpeg', 0.94)
  }

  return <div className="foto-cadastro" ref={area} onKeyDown={evento => {
    if (evento.key !== 'Escape' || !aberto) return
    evento.preventDefault()
    evento.stopPropagation()
    definirAberto(false)
    moldura.current?.focus()
  }}>
    <button ref={moldura} type="button" className="foto-cadastro-moldura" aria-label={previa ? 'Alterar foto de perfil' : 'Adicionar foto de perfil'}
      aria-expanded={aberto} aria-controls={aberto ? menuId : undefined} disabled={bloqueado || processando} onClick={() => {
        definirErro('')
        definirAberto(!aberto)
      }}>
      {previa && <img src={previa} alt="" />}
      <span className="foto-cadastro-icone">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8M3 17l5-5 5 5 3-3 5 5M19 3v6m-3-3h6" />
          <circle cx="8" cy="8" r="1" />
        </svg>
      </span>
    </button>
    {previa && <button type="button" className="foto-cadastro-remover" title="Remover foto" aria-label="Remover foto"
      disabled={bloqueado || processando} onClick={() => { escolher(null); fechar() }}><Icone nome="x" /></button>}
    <input ref={arquivo} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={evento => {
      const imagem = evento.currentTarget.files?.[0]
      evento.currentTarget.value = ''
      if (imagem) void salvar(imagem)
    }} />
    {aberto && <div className="foto-cadastro-menu" id={menuId}>
      <button type="button" onClick={() => {
        definirAberto(false)
        moldura.current?.focus()
        arquivo.current?.click()
      }}>Importar imagem</button>
      <button type="button" onClick={() => {
        definirAberto(false)
        definirPronta(false)
        definirCamera(true)
      }}>Abrir câmera</button>
    </div>}
    {!camera && processando && <small role="status">Processando imagem…</small>}
    {!camera && erro && <p className="form-error" role="alert">{erro}</p>}
    {camera && <Modal titulo="Tirar foto" classe="foto-captura-modal" fechar={() => { if (!processando) fechar() }}
      rodape={<div className="modal-footer">
        <button type="button" className="btn" disabled={processando} onClick={fechar}>Cancelar</button>
        <button type="button" className="btn primary" disabled={!pronta || processando} onClick={capturar}>Tirar foto</button>
      </div>}>
      <div className="modal-body">
        <div className="foto-cadastro-captura">
          <div className="foto-cadastro-dicas">
            <h3>Dicas</h3>
            <ul>
              <li>Centralize o rosto.</li>
              <li>Fique de frente para a luz.</li>
              <li>Olhe para a câmera.</li>
              <li>Retire boné e óculos escuros.</li>
              <li>Use um fundo liso.</li>
            </ul>
          </div>
          <video className="foto-cadastro-camera" ref={video} autoPlay muted playsInline
            aria-label="Prévia da câmera em formato 3 por 4" onPlaying={() => definirPronta(true)} />
        </div>
        {processando && <small role="status">Processando imagem…</small>}
        {erro && <p className="form-error" role="alert">{erro}</p>}
      </div>
    </Modal>}
  </div>
}
