import { gql } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'

type Registro = { id: string; nome: string; email: string | null; municipio: string | null; bairro: string | null; telefone: string | null; ativo: boolean }

export function usePessoas(offset: number) {
  return useQuery<{ pessoas: Registro[] }, { offset: number }>(gql`
    query Pessoas($offset: Int!) { pessoas(offset: $offset) { id nome email municipio bairro telefone ativo } }
  `, { variables: { offset }, notifyOnNetworkStatusChange: true })
}

export function useCriarPessoa() {
  return useMutation<{ criarPessoa: { id: string } }, { input: { cpf: string; nome?: string; email?: string; telefone?: string; municipio?: string; bairro?: string; dataNascimento?: string } }>(gql`
    mutation CriarPessoa($input: CriarPessoaInput!) {
      criarPessoa(input: $input) { id }
    }
  `)
}

export function useEditarPessoa() {
  return useMutation<{ editarPessoa: { id: string } }, { id: string; input: { cpf?: string; nome?: string; email?: string; telefone?: string; municipio?: string; bairro?: string; ativo?: boolean } }>(gql`
    mutation EditarPessoa($id: ID!, $input: EditarPessoaInput!) {
      editarPessoa(id: $id, input: $input) { id }
    }
  `)
}

export function useConfigurarAcessoPessoa() {
  return useMutation<{ configurarAcessoPessoa: { id: string } }, { pessoaId: string; login: string; senha: string }>(gql`
    mutation ConfigurarAcessoPessoa($pessoaId: ID!, $login: String!, $senha: String!) {
      configurarAcessoPessoa(pessoaId: $pessoaId, login: $login, senha: $senha) { id }
    }
  `)
}

export function useDefinirAtivoAcessoPessoa() {
  return useMutation<{ definirAtivoAcessoPessoa: { id: string } }, { pessoaId: string; ativo: boolean }>(gql`
    mutation DefinirAtivoAcessoPessoa($pessoaId: ID!, $ativo: Boolean!) {
      definirAtivoAcessoPessoa(pessoaId: $pessoaId, ativo: $ativo) { id }
    }
  `)
}

