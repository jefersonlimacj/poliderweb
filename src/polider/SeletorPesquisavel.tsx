import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { DocumentNode } from 'graphql'
import { RotuloCampo } from '../componentes/RotuloCampo'
import { usePagina } from '../hooks/useGabinete'
import type { Identidade } from './dados'
import { EstadoConsulta, Icone, Paginacao } from './interface'

export type OpcoesSeletor = {
  valor: Identidade | null
  escolher: (item: Identidade | null) => void
  obrigatorio?: boolean
  erro?: boolean
  opcaoVazia?: string
  idBotao?: string
  rodape?: ReactNode
}

type Props = OpcoesSeletor & {
  consulta: DocumentNode
  filtros?: Record<string, unknown>
  rotulo: string
  entidade: string
  mensagemVazia: string
  semSelecao: string
}

export function SeletorPesquisavel({
  consulta, filtros, rotulo, entidade, mensagemVazia, semSelecao,
  valor, escolher, obrigatorio = false, erro = false, opcaoVazia, idBotao, rodape,
}: Props) {
  const [aberto, definirAberto] = useState(false)
  const [busca, definirBusca] = useState('')
  const [pagina, definirPagina] = useState(0)
  const raiz = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const pesquisa = useRef<HTMLInputElement>(null)
  const id = useId()
  const resposta = usePagina<Identidade>(consulta, pagina, { ...filtros, busca: busca.trim() || undefined }, aberto)

  useEffect(() => {
    if (!aberto) return
    pesquisa.current?.focus({ preventScroll: true })
    if (window.matchMedia('(max-width: 760px)').matches)
      pesquisa.current?.scrollIntoView({ block: 'center' })
    function clicarFora(evento: PointerEvent) {
      if (evento.target instanceof Node && !raiz.current?.contains(evento.target)) definirAberto(false)
    }
    document.addEventListener('pointerdown', clicarFora)
    return () => document.removeEventListener('pointerdown', clicarFora)
  }, [aberto])

  function selecionar(item: Identidade | null) {
    escolher(item)
    definirAberto(false)
    botao.current?.focus({ preventScroll: true })
  }

  return <div className="field seletor-campo" ref={raiz}
    onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) definirAberto(false) }}
    onKeyDown={e => {
      if (e.key === 'Escape' && aberto) {
        e.preventDefault()
        e.stopPropagation()
        definirAberto(false)
        botao.current?.focus({ preventScroll: true })
      }
    }}>
    <span id={id + '-rotulo'}><RotuloCampo texto={rotulo} obrigatorio={obrigatorio} /></span>
    <button type="button" ref={botao} className="seletor-botao" id={idBotao}
      role="combobox" aria-haspopup="dialog" aria-expanded={aberto} aria-required={obrigatorio} aria-invalid={erro || undefined}
      aria-labelledby={id + '-rotulo ' + id + '-valor'} aria-controls={aberto ? id + '-menu' : undefined}
      onClick={() => {
        if (!aberto) { definirBusca(''); definirPagina(0) }
        definirAberto(!aberto)
      }}>
      <span id={id + '-valor'}>{valor?.nome ?? opcaoVazia ?? 'Selecione a ' + entidade}</span><Icone nome="chevron" />
    </button>
    {aberto && <div className={rodape ? 'seletor-menu seletor-menu-com-rodape' : 'seletor-menu'}
      role="dialog" id={id + '-menu'} aria-label={'Selecionar ' + entidade}>
      <input ref={pesquisa} type="search" aria-label={'Buscar ' + entidade} placeholder={'Buscar ' + entidade + '…'}
        value={busca} onChange={e => { definirBusca(e.target.value); definirPagina(0) }}
        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault() }} />
      <EstadoConsulta loading={resposta.loading && !resposta.data} error={resposta.error} repetir={() => void resposta.refetch()} />
      {!resposta.loading && !resposta.error && !resposta.itens.length && <p className="seletor-vazio" role="status">{mensagemVazia}</p>}
      <ul className="seletor-opcoes">
        {!obrigatorio && valor && <li><button type="button" onClick={() => selecionar(null)}>{opcaoVazia ?? semSelecao}</button></li>}
        {resposta.itens.map(item => <li key={item.id}><button type="button" aria-pressed={item.id === valor?.id}
          onClick={() => selecionar(item)}>{item.nome}{item.id === valor?.id && <Icone nome="check" />}</button></li>)}
      </ul>
      <Paginacao pagina={pagina} definir={definirPagina} temMais={resposta.temMais} loading={resposta.loading} />
      {rodape && <div className="seletor-rodape">{rodape}</div>}
    </div>}
  </div>
}
