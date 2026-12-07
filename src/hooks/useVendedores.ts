import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'

type Registro = { id: string; nome: string; email: string; ativo: boolean }

export function useVendedores(offset: number) {
  return useQuery<{ listarSellers: Registro[] }, { offset: number }>(gql`
    query Vendedores($offset: Int!) { listarSellers(offset: $offset) { id nome email ativo } }
  `, { variables: { offset }, notifyOnNetworkStatusChange: true })
}

export function useCriarSeller() {
  return useMutation<{ criarSeller: { id: string } }, { input: { nome: string; email: string; senha: string } }>(gql`
    mutation CriarSeller($input: CriarSellerInput!) {
      criarSeller(input: $input) { id }
    }
  `)
}

export function useAtualizarSeller() {
  return useMutation<{ atualizarSeller: { id: string } }, { id: string; input: { nome?: string; email?: string } }>(gql`
    mutation AtualizarSeller($id: ID!, $input: AtualizarSellerInput!) {
      atualizarSeller(id: $id, input: $input) { id }
    }
  `)
}

export function useAlterarStatusSeller() {
  return useMutation<{ alterarStatusSeller: { id: string } }, { id: string; ativo: boolean }>(gql`
    mutation AlterarStatusSeller($id: ID!, $ativo: Boolean!) {
      alterarStatusSeller(id: $id, ativo: $ativo) { id }
    }
  `)
}

