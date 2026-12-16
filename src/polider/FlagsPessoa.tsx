import { useId, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { DEFINIR_FLAGS } from '../hooks/operacoesGabinete'
import { useAcaoApi } from '../hooks/useGabinete'
import type { Flag, Pessoa } from './dados'
import { Icone, Modal, RodapeModal } from './interface'

function ChipFlag({ flag }: { flag: Flag }) {
  return <span className="person-tag-chip" style={{ '--tag-color': flag.cor } as CSSProperties}>{flag.nome}</span>
}

export function FlagsPessoa({ flags }: { flags: Flag[] }) {
  return <div className="person-tags">{flags.map(flag => <ChipFlag key={flag.id} flag={flag} />)}</div>
}

export function FlagsPessoaNaLinha({ pessoa, disponiveis, aviso, emModal = false }: {
  pessoa: Pick<Pessoa, 'id' | 'nome' | 'flags'>
  disponiveis?: Flag[]
  aviso: (mensagem: string) => void
  emModal?: boolean
}) {
  const acao = useAcaoApi(aviso)
  const [edicao, definirEdicao] = useState<{ selecao: Set<string>; enviou: boolean } | null>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const editorId = useId()
  const rotuloBotao = pessoa.flags.length ? 'Editar flags' : 'Adicionar flags'
  const mudou = edicao && (edicao.selecao.size !== pessoa.flags.length || pessoa.flags.some(flag => !edicao.selecao.has(flag.id)))

  function fechar() {
    definirEdicao(null)
    botao.current?.focus()
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!edicao || !mudou || acao.salvando) return
    definirEdicao({ ...edicao, enviou: true })
    if (await acao.executar(DEFINIR_FLAGS, { id: pessoa.id, flags: [...edicao.selecao] }, 'Flags atualizadas.')) fechar()
  }

  const podeSalvar = Boolean(mudou && disponiveis?.length)
  const formulario = edicao && <form id={editorId} className={emModal ? 'modal-body flags-modal-editor' : 'flags-linha-editor'}
    onSubmit={salvar} onKeyDown={evento => {
      if (!emModal && evento.key === 'Escape' && !acao.salvando) fechar()
    }}>
    {disponiveis?.length ? <fieldset aria-label={'Flags de ' + pessoa.nome} disabled={acao.salvando}>
      {disponiveis.map(flag => <label className="flags-linha-opcao" key={flag.id}>
        <input type="checkbox" checked={edicao.selecao.has(flag.id)} onChange={evento => {
          const selecao = new Set(edicao.selecao)
          if (evento.target.checked) selecao.add(flag.id)
          else selecao.delete(flag.id)
          definirEdicao({ ...edicao, selecao })
        }} />
        <ChipFlag flag={flag} />
      </label>)}
    </fieldset> : <p className="tag-empty">Nenhuma flag cadastrada.</p>}
    {edicao.enviou && acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    {!emModal && <div className="flags-linha-acoes">
      <button type="button" className="btn" disabled={acao.salvando} onClick={fechar}>Cancelar</button>
      <button type="submit" className="btn primary" disabled={!podeSalvar || acao.salvando}>
        {acao.salvando ? 'Salvando…' : 'Salvar flags'}
      </button>
    </div>}
  </form>

  return <div className="flags-linha">
    <div className="flags-linha-resumo">
      {pessoa.flags.length > 0 && <FlagsPessoa flags={pessoa.flags} />}
      <button type="button" className="btn flags-linha-abrir" ref={botao}
        aria-label={rotuloBotao + ' de ' + pessoa.nome} aria-haspopup={emModal ? 'dialog' : undefined}
        aria-expanded={!emModal ? Boolean(edicao) : undefined} aria-controls={!emModal && edicao ? editorId : undefined}
        disabled={!disponiveis} aria-disabled={acao.salvando || undefined} onClick={() => {
          if (acao.salvando) return
          if (edicao) fechar()
          else definirEdicao({ selecao: new Set(pessoa.flags.map(flag => flag.id)), enviou: false })
        }}>
        <Icone nome="flag" />{rotuloBotao}
      </button>
    </div>
    {emModal ? formulario && <Modal titulo={rotuloBotao} pessoa={pessoa}
      fechar={() => { if (!acao.salvando) fechar() }}
      rodape={<RodapeModal fechar={() => { if (!acao.salvando) fechar() }} formulario={editorId}
        salvar="Salvar flags" salvando={acao.salvando} salvarDesabilitado={!podeSalvar} />}>
      {formulario}
    </Modal> : formulario}
  </div>
}
