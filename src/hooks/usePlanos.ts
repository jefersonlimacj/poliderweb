import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'

type Registro = { id: string; nome: string; codigo: string; limiteUsuarios: number; permiteAgenda: boolean; ativo: boolean }

export function usePlanos(offset: number) {
  return useQuery<{ planos: Registro[] }, { offset: number }>(gql`
    query Planos($offset: Int!) { planos(offset: $offset) { id nome codigo limiteUsuarios permiteAgenda ativo } }
  `, { variables: { offset }, notifyOnNetworkStatusChange: true })
}

export function useCriarPlano() {
  return useMutation<{ criarPlano: { id: string } }, { input: { nome: string; codigo: string; limiteUsuarios: number; limitePessoas?: number; limiteAtendimentosMensais?: number; limiteArmazenamentoMB: number; permiteAgenda?: boolean } }>(gql`
    mutation CriarPlano($input: CriarPlanoInput!) {
      criarPlano(input: $input) { id }
    }
  `)
}

export function useEditarPlano() {
  return useMutation<{ editarPlano: { id: string } }, { id: string; input: { ativo: boolean } }>(gql`
    mutation EditarPlano($id: ID!, $input: EditarPlanoInput!) {
      editarPlano(id: $id, input: $input) { id }
    }
  `)
}

