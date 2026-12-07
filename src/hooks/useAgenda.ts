import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'

type Registro = { id: string; titulo: string; inicioEm: string; status: string; local: string | null }

export function useAgenda(offset: number) {
  return useQuery<{ eventos: Registro[] }, { offset: number }>(gql`
    query Agenda($offset: Int!) { eventos(offset: $offset) { id titulo inicioEm status local } }
  `, { variables: { offset }, notifyOnNetworkStatusChange: true })
}

export function useCriarEvento() {
  return useMutation<{ criarEvento: { id: string } }, { input: { titulo: string; inicioEm: string; fimEm?: string; local?: string; descricao?: string } }>(gql`
    mutation CriarEvento($input: CriarEventoInput!) {
      criarEvento(input: $input) { id }
    }
  `)
}

export function useEditarEvento() {
  return useMutation<{ editarEvento: { id: string } }, { id: string; input: { titulo?: string; status?: 'PLANEJADO' | 'CONFIRMADO' | 'REALIZADO' | 'CANCELADO'; inicioEm?: string; fimEm?: string; local?: string } }>(gql`
    mutation EditarEvento($id: ID!, $input: EditarEventoInput!) {
      editarEvento(id: $id, input: $input) { id }
    }
  `)
}

