import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'

type Detalhe = { status: string } | null
type Registro = { id: string; titulo: string; tipo: string; pessoa: { nome: string }; atendimento: Detalhe; solicitacao: Detalhe; agendamento: Detalhe; participacao: Detalhe; historicos: { id: string; movimentacao: string; statusNovo: string | null; observacao: string | null; criadoEm: string }[] }

export function useEtiquetas(offset: number) {
  return useQuery<{ etiquetas: Registro[] }, { offset: number }>(gql`
    query Etiquetas($offset: Int!) { etiquetas(offset: $offset) { id titulo tipo pessoa { nome } atendimento { status } solicitacao { status } agendamento { status } participacao { status } historicos { id movimentacao statusNovo observacao criadoEm } } }
  `, { variables: { offset }, notifyOnNetworkStatusChange: true })
}

export function useCriarEtiquetaAtendimento() {
  return useMutation<{ criarEtiquetaAtendimento: { id: string } }, { input: { dados: { pessoaId: string; titulo: string; descricao?: string }; canal?: string } }>(gql`
    mutation CriarEtiquetaAtendimento($input: CriarAtendimentoInput!) {
      criarEtiquetaAtendimento(input: $input) { id }
    }
  `)
}

export function useCriarEtiquetaSolicitacao() {
  return useMutation<{ criarEtiquetaSolicitacao: { id: string } }, { input: { dados: { pessoaId: string; titulo: string; descricao?: string }; prazoEm?: string } }>(gql`
    mutation CriarEtiquetaSolicitacao($input: CriarSolicitacaoInput!) {
      criarEtiquetaSolicitacao(input: $input) { id }
    }
  `)
}

export function useCriarEtiquetaAgendamento() {
  return useMutation<{ criarEtiquetaAgendamento: { id: string } }, { input: { dados: { pessoaId: string; titulo: string; descricao?: string }; inicioEm?: string; fimEm?: string; local?: string } }>(gql`
    mutation CriarEtiquetaAgendamento($input: CriarAgendamentoInput!) {
      criarEtiquetaAgendamento(input: $input) { id }
    }
  `)
}

export function useCriarEtiquetaParticipacao() {
  return useMutation<{ criarEtiquetaParticipacao: { id: string } }, { input: { dados: { pessoaId: string; titulo: string }; eventoId: string } }>(gql`
    mutation CriarEtiquetaParticipacao($input: CriarParticipacaoInput!) {
      criarEtiquetaParticipacao(input: $input) { id }
    }
  `)
}

export function useAlterarStatusEtiqueta() {
  return useMutation<{ alterarStatusEtiqueta: { id: string } }, { etiquetaId: string; status: string; observacao?: string }>(gql`
    mutation AlterarStatusEtiqueta($etiquetaId: ID!, $status: String!, $observacao: String) {
      alterarStatusEtiqueta(etiquetaId: $etiquetaId, status: $status, observacao: $observacao) { id }
    }
  `)
}

export function useAtribuirEtiqueta() {
  return useMutation<{ atribuirEtiqueta: { id: string } }, { etiquetaId: string; responsavelId: string }>(gql`
    mutation AtribuirEtiqueta($etiquetaId: ID!, $responsavelId: ID!) {
      atribuirEtiqueta(etiquetaId: $etiquetaId, responsavelId: $responsavelId) { id }
    }
  `)
}

export function useDefinirDataAgendamento() {
  return useMutation<{ definirDataAgendamento: { id: string } }, { etiquetaId: string; inicioEm: string; fimEm?: string; local?: string }>(gql`
    mutation DefinirDataAgendamento($etiquetaId: ID!, $inicioEm: DateTime!, $fimEm: DateTime, $local: String) {
      definirDataAgendamento(etiquetaId: $etiquetaId, inicioEm: $inicioEm, fimEm: $fimEm, local: $local) { id }
    }
  `)
}

export function useAtualizarDadosSolicitacao() {
  return useMutation<{ atualizarDadosSolicitacao: { id: string } }, { etiquetaId: string; input: { prazoEm?: string; encaminhamento?: string; resposta?: string; resultadoFinal?: string } }>(gql`
    mutation AtualizarDadosSolicitacao($etiquetaId: ID!, $input: AtualizarSolicitacaoInput!) {
      atualizarDadosSolicitacao(etiquetaId: $etiquetaId, input: $input) { id }
    }
  `)
}

export function useRegistrarResultadoAtendimento() {
  return useMutation<{ registrarResultadoAtendimento: { id: string } }, { etiquetaId: string; resultado: string }>(gql`
    mutation RegistrarResultadoAtendimento($etiquetaId: ID!, $resultado: String!) {
      registrarResultadoAtendimento(etiquetaId: $etiquetaId, resultado: $resultado) { id }
    }
  `)
}

export function useRegistrarObservacaoEtiqueta() {
  return useMutation<{ registrarObservacaoEtiqueta: { id: string } }, { etiquetaId: string; observacao: string }>(gql`
    mutation RegistrarObservacaoEtiqueta($etiquetaId: ID!, $observacao: String!) {
      registrarObservacaoEtiqueta(etiquetaId: $etiquetaId, observacao: $observacao) { id }
    }
  `)
}

