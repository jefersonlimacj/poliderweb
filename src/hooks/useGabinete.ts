import { useRef, useState } from 'react'
import type { DocumentNode } from 'graphql'
import { skipToken, useApolloClient, useQuery } from '@apollo/client/react'
import type { Etiqueta, EtiquetaDetalhada, Evento, Flag, Gabinete, Identidade, IndicadoresEvento, Membro, Natureza, Pessoa } from '../polider/dados'
import { ACESSO_PESSOA, CANAIS_ATENDIMENTO, CHAMADA, ETIQUETA, EVENTO, FLAGS, IDENTIDADE_GABINETE, INDICADORES, PAINEL, PESSOA, FILA, TOTAIS_ATALHOS } from './operacoesGabinete'

export const tamanhoPagina = 20
const opcoesConsulta = { fetchPolicy: 'cache-and-network' as const }
export type IndicadoresGabinete = {
  pessoas: number; etiquetasAbertas: number; etiquetasVencidas: number; etiquetasConcluidas: number
  pessoasComConclusoes: number; pendentes: number; vencidas: number; paraHoje: number
  porNatureza: { tipo: Natureza; total: number }[]
}
export type Painel = {
  prioridades: Etiqueta[]; agenda: Etiqueta[]
  movimentacoesRecentes: { id: string; etiquetaId: string; protocolo: string; tipo: Natureza; autor: string | null; statusNovo: string | null; movimentacao: string; criadoEm: string }[]
  aniversariantesHoje: (Identidade & { telefone: string | null; telefoneSecundario: string | null })[]
}
type Fila = { dia: string; total: number; vezAtual: { id: string; pessoa: Identidade } | null; atendimentos: Etiqueta[]; posicoes: number[] }
export type Periodo = 'TODOS' | 'MES' | 'ULTIMOS_7_DIAS'
export type Prioridade = 'ABERTAS' | 'VENCIDAS' | 'PARA_HOJE'

export function useIdentidadeGabinete() {
  return useQuery<{ meuGabinete: Gabinete; minhaContaEquipe: Membro }>(IDENTIDADE_GABINETE, opcoesConsulta)
}
export function useTotaisAtalhos(atendimento: boolean) {
  return useQuery<{ totalAniversariantesHoje: number; totalPessoasNaFilaHoje?: number }>(
    TOTAIS_ATALHOS, { ...opcoesConsulta, variables: { atendimento } },
  )
}
export function useIndicadores(periodo: Periodo) {
  return useQuery<{ indicadoresGabinete: IndicadoresGabinete }>(INDICADORES, { ...opcoesConsulta, variables: { periodo } })
}
export function usePainel(filtro: Prioridade, dia: string) {
  return useQuery<Painel>(PAINEL, { ...opcoesConsulta, variables: { filtro, dia } })
}
export function usePessoa(id?: string) {
  return useQuery<{ pessoa: Pessoa | null }>(PESSOA, id ? { ...opcoesConsulta, variables: { id } } : skipToken)
}
export function useAcessoPessoa(id: string) {
  return useQuery<{ acessoPessoa: { id: string; login: string; ativo: boolean } | null }>(ACESSO_PESSOA,
    { ...opcoesConsulta, variables: { id } })
}
export function useEvento(id?: string) {
  return useQuery<{ evento: (Evento & { indicadores: IndicadoresEvento }) | null }>(EVENTO, id ? { ...opcoesConsulta, variables: { id } } : skipToken)
}
export function useEtiqueta(id?: string) {
  return useQuery<{ etiqueta: EtiquetaDetalhada | null }>(ETIQUETA, id ? { ...opcoesConsulta, variables: { id } } : skipToken)
}
export function useFlags(habilitado = true) {
  return useQuery<{ flagsPessoa: Flag[] }>(FLAGS, habilitado ? opcoesConsulta : skipToken)
}
export function useCanaisAtendimento() {
  return useQuery<{ canaisAtendimento: Identidade[] }>(CANAIS_ATENDIMENTO, opcoesConsulta)
}
export function useFila(pagina: number, habilitado = true, filtros?: Record<string, string | undefined>) {
  return useQuery<{ filaAtendimentoHoje: Fila }>(FILA, habilitado ? { ...opcoesConsulta,
    variables: { limit: tamanhoPagina, offset: pagina * tamanhoPagina, filtros }, pollInterval: 5000 } : skipToken)
}
export function useChamada(slug: string) {
  return useQuery<{ painelPublicoFila: import("../polider/dados").ConfigFila & { gabinete: string; dia: string; protocoloAtual: string | null; nomeAtual: string | null } | null }>(CHAMADA, {
    ...opcoesConsulta, variables: { slug }, context: { semSessao: true },
    pollInterval: 3000, skipPollAttempt: () => document.hidden,
  })
}
export function usePagina<T>(consulta: DocumentNode, pagina: number, filtros: Record<string, unknown> = {}, habilitado = true) {
  const resultado = useQuery<{ itens: T[] }>(consulta, habilitado ? {
    ...opcoesConsulta, variables: { ...filtros, limit: tamanhoPagina + 1, offset: pagina * tamanhoPagina },
  } : skipToken)
  return { ...resultado, itens: resultado.data?.itens.slice(0, tamanhoPagina) ?? [], temMais: (resultado.data?.itens.length ?? 0) > tamanhoPagina }
}

export function useAcaoApi(aoSalvar?: (mensagem: string) => void) {
  const client = useApolloClient()
  const emCurso = useRef(false)
  const [salvando, definirSalvando] = useState(false)
  const [erro, definirErro] = useState('')
  async function executar<T>(mutation: DocumentNode, variables: Record<string, unknown>, mensagem: string) {
    if (emCurso.current) return
    emCurso.current = true
    definirSalvando(true)
    definirErro('')
    try {
      const { data } = await client.mutate<{ item: T }>({ mutation, variables })
      if (!data) throw new Error('A API não confirmou a operação.')
      void client.refetchQueries({ include: 'active' }).catch(() => {
        aoSalvar?.('Alteração salva. Não foi possível atualizar todas as consultas.')
      })
      aoSalvar?.(mensagem)
      return { valor: data.item }
    } catch (falha) {
      definirErro(falha instanceof Error ? falha.message : 'Não foi possível concluir a operação.')
    } finally {
      emCurso.current = false
      definirSalvando(false)
    }
  }
  return { executar, salvando, erro }
}
