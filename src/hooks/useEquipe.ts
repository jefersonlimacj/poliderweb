import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'

type Registro = { id: string; nome: string; email: string; papel: string; ativo: boolean }

export function useEquipe(offset: number) {
  return useQuery<{ usuariosTenant: Registro[] }, { offset: number }>(gql`
    query Equipe($offset: Int!) { usuariosTenant(offset: $offset) { id nome email papel ativo } }
  `, { variables: { offset }, notifyOnNetworkStatusChange: true })
}

export function useCriarUsuarioTenant() {
  return useMutation<{ criarUsuarioTenant: { id: string } }, { input: { nome: string; email: string; telefone?: string; senha: string; papel: 'ASSESSOR' | 'COORDENADOR' | 'LIDER' } }>(gql`
    mutation CriarUsuarioTenant($input: CriarUsuarioTenantInput!) {
      criarUsuarioTenant(input: $input) { id }
    }
  `)
}

export function useEditarUsuarioTenant() {
  return useMutation<{ editarUsuarioTenant: { id: string } }, { id: string; input: { nome?: string; email?: string; telefone?: string; ativo?: boolean; papel?: 'ASSESSOR' | 'COORDENADOR' | 'LIDER' } }>(gql`
    mutation EditarUsuarioTenant($id: ID!, $input: EditarUsuarioTenantInput!) {
      editarUsuarioTenant(id: $id, input: $input) { id }
    }
  `)
}

