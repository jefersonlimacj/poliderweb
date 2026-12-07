import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'

type Registro = { id: string; nome: string; slug: string; status: string; plano: { nome: string }; licenca: { status: string } | null }

export function useTenants(offset: number) {
  return useQuery<{ tenants: Registro[] }, { offset: number }>(gql`
    query Tenants($offset: Int!) { tenants(offset: $offset) { id nome slug status plano { nome } licenca { status } } }
  `, { variables: { offset }, notifyOnNetworkStatusChange: true })
}

export function useCriarTenant() {
  return useMutation<{ criarTenant: { id: string } }, { input: { nome: string; slug: string; emailContato?: string; telefoneContato?: string } }>(gql`
    mutation CriarTenant($input: CriarTenantInput!) {
      criarTenant(input: $input) { id }
    }
  `)
}

export function useEditarTenant() {
  return useMutation<{ editarTenant: { id: string } }, { id: string; input: { nome?: string; emailContato?: string; telefoneContato?: string } }>(gql`
    mutation EditarTenant($id: ID!, $input: EditarTenantInput!) {
      editarTenant(id: $id, input: $input) { id }
    }
  `)
}

export function useAtivarLicenca() {
  return useMutation<{ ativarLicenca: { id: string } }, { tenantId: string; expiraEm?: string; emTeste?: boolean }>(gql`
    mutation AtivarLicenca($tenantId: ID!, $expiraEm: DateTime, $emTeste: Boolean) {
      ativarLicenca(tenantId: $tenantId, expiraEm: $expiraEm, emTeste: $emTeste) { id }
    }
  `)
}

export function useBloquearLicenca() {
  return useMutation<{ bloquearLicenca: { id: string } }, { tenantId: string; motivo: string }>(gql`
    mutation BloquearLicenca($tenantId: ID!, $motivo: String!) {
      bloquearLicenca(tenantId: $tenantId, motivo: $motivo) { id }
    }
  `)
}

export function useAlterarPlanoTenant() {
  return useMutation<{ alterarPlanoTenant: { id: string } }, { tenantId: string; planoId: string }>(gql`
    mutation AlterarPlanoTenant($tenantId: ID!, $planoId: ID!) {
      alterarPlanoTenant(tenantId: $tenantId, planoId: $planoId) { id }
    }
  `)
}

export function useCriarLiderInicial() {
  return useMutation<{ criarLiderInicial: { id: string } }, { input: { tenantId: string; nome: string; email: string; senha: string } }>(gql`
    mutation CriarLiderInicial($input: CriarLiderInicialInput!) {
      criarLiderInicial(input: $input) { id }
    }
  `)
}

