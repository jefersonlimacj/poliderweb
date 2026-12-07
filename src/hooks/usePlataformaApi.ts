import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { PLANO } from './operacoesGabinete'
import { usePagina } from './useGabinete'
import type { Gabinete, Plano } from '../polider/dados'
import type { Perfil } from './useSessao'

const PLANOS = gql`
  query PlanosDaPlataforma($limit: Int!, $offset: Int!) {
    itens: planos(limit: $limit, offset: $offset) { ...CamposPlano }
  }
  ${PLANO}
`
const TENANTS = gql`
  query GabinetesDaPlataforma($limit: Int!, $offset: Int!) {
    itens: gabinetesComUso(limit: $limit, offset: $offset) {
      gabinete {
        id nome slug status emailContato telefoneContato plano { ...CamposPlano } licenca { status expiraEm }
      }
      uso { usuariosAtivos usuariosCadastrados pessoasAtivas atendimentosNoMes etiquetasEmitidas marcacoesRegistradas }
    }
  }
  ${PLANO}
`
type ResumoGabinete = {
  gabinete: Gabinete
  uso: {
    usuariosAtivos: number
    usuariosCadastrados: number
    pessoasAtivas: number
    atendimentosNoMes: number
    etiquetasEmitidas: number
    marcacoesRegistradas: number
  }
}
export type ContaPlataforma = { id: string; nome: string; email: string; papel: Extract<Perfil, 'OWNER' | 'SELLER'>; ativo: boolean }
const EU = gql`query IdentidadePlataforma { meuUsuarioPlataforma { id nome email papel ativo } }`
const SELLERS = gql`query VendedoresDaPlataforma($limit: Int!, $offset: Int!) { itens: listarSellers(limit: $limit, offset: $offset) { id nome email papel ativo } }`

export function useIdentidadePlataforma() { return useQuery<{ meuUsuarioPlataforma: ContaPlataforma }>(EU, { fetchPolicy: 'cache-and-network' }) }
export function usePlanosApi(pagina: number) { return usePagina<Plano>(PLANOS, pagina) }
export function useGabinetesApi(pagina: number) { return usePagina<ResumoGabinete>(TENANTS, pagina) }
export function useSellersApi(pagina: number) { return usePagina<ContaPlataforma>(SELLERS, pagina) }
export const OPCOES_PLANOS = gql`query EscolherPlano($limit: Int!, $offset: Int!) { itens: planos(ativos: true, limit: $limit, offset: $offset) { id nome } }`
export const GRAVAR_PLANO = {
  novo: gql`mutation CadastrarPlano($input: CriarPlanoInput!) { item: criarPlano(input: $input) { id } }`,
  editar: gql`mutation AtualizarPlano($id: ID!, $input: EditarPlanoInput!) { item: editarPlano(id: $id, input: $input) { id } }`,
}
export const CRIAR_GABINETE = gql`mutation CadastrarGabinete($input: CriarTenantInput!) { item: criarTenant(input: $input) { id } }`
export const EDITAR_GABINETE = gql`mutation AtualizarGabinete($id: ID!, $input: EditarTenantInput!) { item: editarTenant(id: $id, input: $input) { id } }`
export const LIMPAR_GABINETE = gql`mutation LimparDadosGabinete($input: ConfirmarAcaoGabineteInput!) { item: limparDadosGabinete(input: $input) }`
export const EXCLUIR_GABINETE = gql`mutation ExcluirGabinete($input: ConfirmarAcaoGabineteInput!) { item: excluirGabinete(input: $input) }`
export const MUDAR_PLANO = gql`mutation EscolherPlanoGabinete($tenantId: ID!, $planoId: ID!) { item: alterarPlanoTenant(tenantId: $tenantId, planoId: $planoId) { id } }`
export const ATIVAR = gql`mutation LiberarGabinete($id: ID!, $expiraEm: DateTime, $emTeste: Boolean!) { item: ativarLicenca(tenantId: $id, expiraEm: $expiraEm, emTeste: $emTeste) { id } }`
export const BLOQUEAR = gql`mutation BloquearGabinete($id: ID!, $motivo: String!) { item: bloquearLicenca(tenantId: $id, motivo: $motivo) { id } }`
export const CRIAR_LIDER = gql`mutation ProvisionarLider($input: CriarLiderInicialInput!) { item: criarLiderInicial(input: $input) { id } }`
export const CRIAR_SELLER = gql`mutation CadastrarVendedor($input: CriarVendedorInput!) { item: criarVendedor(input: $input) { id } }`
export const EDITAR_SELLER = gql`mutation EditarVendedor($id: ID!, $input: AtualizarSellerInput!) { item: atualizarSeller(id: $id, input: $input) { id } }`
export const STATUS_SELLER = gql`mutation AlterarAcessoVendedor($id: ID!, $ativo: Boolean!) { item: alterarStatusSeller(id: $id, ativo: $ativo) { id } }`
