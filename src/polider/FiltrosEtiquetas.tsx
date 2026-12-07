import { useState, type FormEvent, type ReactNode } from 'react'
import { OPCOES_RESPONSAVEIS_ETIQUETAS } from '../hooks/operacoesGabinete'
import { SeletorLideranca } from './SeletorLideranca'
import { SeletorPessoa } from './SeletorPessoa'
import { SeletorPesquisavel } from './SeletorPesquisavel'
import { naturezas, rotulo, tipos } from './dados'
import type { Identidade, Natureza } from './dados'
import { campos } from './formulario'
import { Campo, Icone } from './interface'

export type FiltrosDeEtiquetas = {
  busca?: string
  tipo?: Natureza | ''
  criadaDe?: string
  criadaAte?: string
  pessoa?: Identidade | null
  responsavel?: Identidade | null
  status?: string
  bairro?: string
  lideranca?: Identidade | null
}

const statusPorTipo: Record<Natureza, string[]> = {
  ATENDIMENTO: [...naturezas.ATENDIMENTO.etapas, 'NAO_ATENDIDO', 'CANCELADO', 'EXPIRADO'],
  SOLICITACAO: [...naturezas.SOLICITACAO.etapas, 'SEM_SOLUCAO', 'CANCELADA'],
  AGENDAMENTO: [...naturezas.AGENDAMENTO.etapas, 'NAO_COMPARECEU', 'CANCELADO'],
  PARTICIPACAO: ['INSCRITO', 'CONVIDADO', 'CONFIRMADO', 'RECUSADO', 'PRESENTE', 'AUSENTE', 'CANCELADO'],
}
type RascunhoFiltros = Omit<FiltrosDeEtiquetas, 'criadaDe' | 'criadaAte' | 'bairro'>

export function FiltrosEtiquetas({ mostrarBusca, permiteLiderancas, atalhos, aplicar }: {
  mostrarBusca: boolean
  permiteLiderancas: boolean
  atalhos: ReactNode
  aplicar: (filtros: FiltrosDeEtiquetas) => void
}) {
  const [rascunho, definirRascunho] = useState<RascunhoFiltros>({})
  const [erro, definirErro] = useState('')
  const statusDisponiveis = rascunho.tipo ? statusPorTipo[rascunho.tipo] : []

  function definirCampo<K extends keyof RascunhoFiltros>(campo: K, valor: RascunhoFiltros[K]) {
    definirRascunho(anterior => ({ ...anterior, [campo]: valor }))
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { criadaDe, criadaAte, bairro } = campos(e.currentTarget)
    if (criadaDe && criadaAte && criadaDe > criadaAte) {
      definirErro('A data inicial deve ser anterior ou igual à data final.')
      return
    }
    aplicar({
      ...rascunho,
      criadaDe,
      criadaAte,
      bairro,
      busca: rascunho.busca?.trim(),
      lideranca: permiteLiderancas ? rascunho.lideranca : null,
    })
  }

  return <form className="etiquetas-filtros" aria-label="Filtros de etiquetas" onSubmit={enviar}
    onReset={() => { definirRascunho({}); definirErro('') }}>
    <div className="etiquetas-filtros-campos">
      {mostrarBusca && <Campo name="busca" rotulo="Pesquisar etiquetas" type="search" placeholder="Título, protocolo ou pessoa"
        value={rascunho.busca ?? ''} onChange={e => definirCampo('busca', e.target.value)} />}
      <label className="field">Tipo de etiqueta
        <select name="tipo" value={rascunho.tipo ?? ''} onChange={e => {
          const tipo = e.target.value as Natureza | ''
          definirRascunho(anterior => ({ ...anterior, tipo, status: undefined }))
        }}>
          <option value="">Todos os tipos</option>
          {tipos.map(tipo => <option key={tipo} value={tipo}>{naturezas[tipo].nome}</option>)}
        </select>
      </label>
      <label className="field">Status
        <select name="status" disabled={!rascunho.tipo} value={rascunho.status ?? ''} onChange={e => definirCampo('status', e.target.value)}>
          <option value="">{rascunho.tipo ? 'Todos os status' : 'Selecione o tipo primeiro'}</option>
          {statusDisponiveis.map(status => <option key={status} value={status}>{rotulo(status)}</option>)}
        </select>
      </label>
      <SeletorPessoa valor={rascunho.pessoa ?? null} escolher={item => definirCampo('pessoa', item)} opcaoVazia="Todas as pessoas" />
      <Campo name="criadaDe" rotulo="Criada a partir de" type="date"
        onChange={() => definirErro('')} aria-invalid={erro ? true : undefined} />
      <Campo name="criadaAte" rotulo="Criada até" type="date"
        onChange={() => definirErro('')} aria-invalid={erro ? true : undefined} />
      <SeletorPesquisavel consulta={OPCOES_RESPONSAVEIS_ETIQUETAS} rotulo="Responsável" entidade="responsável"
        mensagemVazia="Nenhum responsável encontrado." semSelecao="Todos os responsáveis" opcaoVazia="Todos os responsáveis"
        valor={rascunho.responsavel ?? null} escolher={item => definirCampo('responsavel', item)} />
      <Campo name="bairro" rotulo="Bairro da pessoa" placeholder="Digite o bairro" maxLength={100} />
      {permiteLiderancas && <SeletorLideranca valor={rascunho.lideranca ?? null}
        escolher={item => definirCampo('lideranca', item)} opcaoVazia="Todas as lideranças" />}
    </div>
    {erro && <p className="form-error" role="alert">{erro}</p>}
    <div className="etiquetas-filtros-rodape">
      <div className="etiquetas-filtros-atalhos" role="group" aria-label="Visualizações de etiquetas">{atalhos}</div>
      <div className="etiquetas-filtros-acoes">
        <button type="reset" className="btn">Limpar campos</button>
        <button type="submit" className="btn primary"><Icone nome="search" />Filtrar</button>
      </div>
    </div>
  </form>
}
