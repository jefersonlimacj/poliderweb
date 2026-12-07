import { gql } from '@apollo/client'
import { useApolloClient, useQuery } from '@apollo/client/react'
import type { Identidade } from '../polider/dados'
import { usePagina } from './useGabinete'

export type StatusMarcacao = 'PENDENTE' | 'CONCLUIDA' | 'CANCELADA'
export type EncerramentoMarcacao = Exclude<StatusMarcacao, 'PENDENTE'>
export type MedicoMarcacao = Identidade & { crmBa: string }
export type Marcacao = {
  id: string
  etiquetaId: string | null
  protocolo: string | null
  pessoa: Identidade & {
    numeroSus: string | null
    cpf: string | null
    dataNascimento: string | null
    telefone: string | null
    telefoneSecundario: string | null
    lideranca: Identidade | null
  }
  especialidade: Identidade
  tipoExame: string
  dataAtendimento: string | null
  retorno: boolean
  dataConsulta: string | null
  medico: MedicoMarcacao | null
  observacao: string | null
  status: StatusMarcacao
}
export type FiltroMarcacoes = {
  pessoaId?: string
  liderancaId?: string
  especialidadeId?: string
  status?: StatusMarcacao
}

const CAMPOS = gql`
  fragment CamposMarcacao on Marcacao {
    id etiquetaId protocolo tipoExame dataAtendimento retorno dataConsulta observacao status
    pessoa { id nome numeroSus cpf dataNascimento telefone telefoneSecundario lideranca { id nome } }
    especialidade { id nome }
    medico { id nome crmBa }
  }
`
const LISTA = gql`
  ${CAMPOS}
  query Marcacoes($filtro: FiltroMarcacoes, $limit: Int, $offset: Int) {
    itens: marcacoes(filtro: $filtro, limit: $limit, offset: $offset) { ...CamposMarcacao }
  }
`
const EXPORTACAO = gql`
  ${CAMPOS}
  query ExportacaoMarcacoes($filtro: FiltroMarcacoes) {
    itens: marcacoesParaExportacao(filtro: $filtro) { ...CamposMarcacao }
  }
`
const CATALOGOS = gql`
  query CatalogosMarcacao($comMedicos: Boolean!) {
    especialidades: especialidadesMarcacao { id nome }
    medicos: medicosMarcacao @include(if: $comMedicos) { id nome crmBa }
  }
`
export const CRIAR_MARCACAO = gql`
  mutation CriarMarcacao($input: CriarMarcacaoInput!) { item: criarMarcacao(input: $input) { id status } }
`
export const ENCERRAR_MARCACAO = gql`
  mutation EncerrarMarcacao($id: ID!, $status: EncerramentoMarcacao!) {
    item: encerrarMarcacao(id: $id, status: $status) { id status }
  }
`
export const CRIAR_ESPECIALIDADE = gql`
  mutation CriarEspecialidadeMarcacao($nome: String!) {
    item: criarEspecialidadeMarcacao(nome: $nome) { id nome }
  }
`
export const CRIAR_MEDICO = gql`
  mutation CriarMedicoMarcacao($nome: String!, $crmBa: String!) {
    item: criarMedicoMarcacao(nome: $nome, crmBa: $crmBa) { id nome crmBa }
  }
`

export function useMarcacoes(pagina: number, filtro: FiltroMarcacoes) {
  return usePagina<Marcacao>(LISTA, pagina, { filtro })
}

export function useCatalogosMarcacao(comMedicos = false) {
  return useQuery<{ especialidades: Identidade[]; medicos?: MedicoMarcacao[] }>(CATALOGOS, {
    variables: { comMedicos }, fetchPolicy: 'cache-and-network',
  })
}

export function useExportarMarcacoes() {
  const client = useApolloClient()
  return async (filtro: FiltroMarcacoes) => {
    const { data } = await client.query<{ itens: Marcacao[] }>({
      query: EXPORTACAO, variables: { filtro }, fetchPolicy: 'no-cache',
    })
    if (!data) throw new Error('A API não retornou as marcações.')
    return data.itens
  }
}
