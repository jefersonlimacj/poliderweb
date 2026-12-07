import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import type { Evento, Identidade, SituacaoAtividade } from '../polider/dados'
import { usePagina } from './useGabinete'

export type TotaisEvento = {
  total: number
  pendentes: number
  confirmados: number
  presentes: number
  ausentes: number
  cancelados: number
}
export type AtividadeRelatorio = TotaisEvento & Identidade & { capacidade: number | null; feitos: number }
export type RelatorioEvento = {
  evento: Pick<Evento, 'id' | 'titulo' | 'descricao' | 'local' | 'inicioEm' | 'fimEm' | 'status'>
  totais: TotaisEvento
  atividades: AtividadeRelatorio[]
}
export const situacoesParticipacao = ['INSCRITO', 'CONVIDADO', 'CONFIRMADO', 'PRESENTE', 'AUSENTE', 'RECUSADO', 'CANCELADO'] as const
export type StatusParticipante = typeof situacoesParticipacao[number]
export type ParticipanteEvento = {
  id: string
  etiquetaId: string
  protocolo: string
  status: StatusParticipante
  pessoa: Identidade & { telefone: string | null; telefoneSecundario: string | null }
  atividades: { atividadeId: string; situacao: SituacaoAtividade | null }[]
}
type FiltrosParticipantes = { busca?: string; status?: StatusParticipante; atividadeId?: string }

const RELATORIO_EVENTO = gql`
  query RelatorioDoEvento($id: ID!) {
    relatorioEvento(id: $id) {
      evento { id titulo descricao local inicioEm fimEm status }
      totais { total pendentes confirmados presentes ausentes cancelados }
      atividades { id nome capacidade total pendentes confirmados presentes ausentes cancelados feitos }
    }
  }
`
const PARTICIPANTES_EVENTO = gql`
  query ParticipantesDoEvento($eventoId: ID!, $busca: String, $status: StatusParticipacao, $atividadeId: ID, $limit: Int!, $offset: Int!) {
    itens: participantesEvento(eventoId: $eventoId, busca: $busca, status: $status, atividadeId: $atividadeId, limit: $limit, offset: $offset) {
      id etiquetaId protocolo status
      pessoa { id nome telefone telefoneSecundario }
      atividades { atividadeId situacao }
    }
  }
`
export const CAPACIDADES_EVENTO = gql`
  mutation SalvarCapacidadesDoEvento($eventoId: ID!, $atividades: [CapacidadeAtividadeInput!]!) {
    item: definirCapacidadesEvento(eventoId: $eventoId, atividades: $atividades)
  }
`

export function useRelatorioEvento(id: string) {
  return useQuery<{ relatorioEvento: RelatorioEvento | null }>(RELATORIO_EVENTO, {
    variables: { id }, fetchPolicy: 'cache-and-network',
  })
}
export function useParticipantesEvento(eventoId: string, pagina: number, filtros: FiltrosParticipantes) {
  return usePagina<ParticipanteEvento>(PARTICIPANTES_EVENTO, pagina, { eventoId, ...filtros })
}
