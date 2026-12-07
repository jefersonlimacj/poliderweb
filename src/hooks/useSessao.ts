import { gql } from '@apollo/client'
import { useMutation } from '@apollo/client/react'
import { CombinedGraphQLErrors } from '@apollo/client'

export type Perfil = 'OWNER' | 'SELLER' | 'LIDER' | 'COORDENADOR' | 'ASSESSOR'
export type Sessao = { token: string; nome: string; papel: Perfil; tipo: 'plataforma' | 'equipe' }

export function mensagemErroLogin(falha: unknown) {
  if (CombinedGraphQLErrors.is(falha)) {
    const codigos = falha.errors.map(erro => erro.extensions?.code)
    if (codigos.includes('UNAUTHENTICATED')) return 'Confira os dados de acesso e tente novamente.'
    if (codigos.includes('SERVICE_UNAVAILABLE')) return 'O banco de dados está indisponível. Tente novamente em instantes.'
  }
  return 'Não foi possível acessar o sistema agora. Tente novamente em instantes.'
}

export function useEntrar() {
  const [plataforma, estadoPlataforma] = useMutation<{ loginPlataforma: { token: string; usuario: { nome: string; papel: Perfil } } }, { email: string; senha: string }>(gql`
    mutation EntrarPlataforma($email: String!, $senha: String!) {
      loginPlataforma(email: $email, senha: $senha) { token usuario { nome papel } }
    }
  `)
  const [equipe, estadoEquipe] = useMutation<{ loginEquipe: { token: string; nome: string; papel: Perfil } }, { input: { tenantSlug: string; email: string; senha: string } }>(gql`
    mutation EntrarEquipe($input: LoginTenantInput!) { loginEquipe(input: $input) { token nome papel } }
  `)

  async function entrar(tipo: Sessao['tipo'], email: string, senha: string, tenantSlug: string): Promise<Sessao> {
    if (tipo === 'plataforma') {
      const { data } = await plataforma({ variables: { email, senha }, context: { semSessao: true } })
      if (data) return { tipo, token: data.loginPlataforma.token, ...data.loginPlataforma.usuario }
    } else {
      const { data } = await equipe({ variables: { input: { tenantSlug, email, senha } }, context: { semSessao: true } })
      if (data) return { tipo, ...data.loginEquipe }
    }
    throw new Error('A API não retornou a sessão.')
  }

  return { entrar, carregando: estadoPlataforma.loading || estadoEquipe.loading }
}

