import { useState } from 'react'
import { Formulario, Lista } from '../componentes/Fluxo'
import type { Perfil } from '../hooks/useSessao'
import { usePessoas, useCriarPessoa, useEditarPessoa, useConfigurarAcessoPessoa, useDefinirAtivoAcessoPessoa } from '../hooks/usePessoas'

export function Pessoas({ papel }: { papel: Perfil }) {
  const [offset, definirOffset] = useState(0)
  const { data, loading, error, refetch } = usePessoas(offset)
  const itens = data?.pessoas ?? []
  const [criarPessoa] = useCriarPessoa()
  const [editarPessoa] = useEditarPessoa()
  const [configurarAcessoPessoa] = useConfigurarAcessoPessoa()
  const [definirAtivoAcessoPessoa] = useDefinirAtivoAcessoPessoa()
  return <section>
    <Lista titulo="Pessoas" itens={itens} carregando={loading} erro={error?.message}
      renderizar={item => <><small>#{item.id}</small> {<>{item.nome} · {item.municipio ?? 'Município não informado'} {item.telefone} · {item.ativo ? 'Ativa' : 'Inativa'}</>}</>} />
    <div className="acoes">
      <button disabled={offset === 0 || loading} onClick={() => definirOffset(offset - 20)}>Anterior</button>
      <button disabled={itens.length < 20 || loading} onClick={() => definirOffset(offset + 20)}>Próxima</button>
    </div>
    <div className="grade">
      <Formulario titulo="Cadastrar pessoa" campos={[
        { nome: 'cpf', rotulo: 'CPF' },
        { nome: 'nome', rotulo: 'Nome', opcional: true },
        { nome: 'email', rotulo: 'E-mail', opcional: true, tipo: 'email' },
        { nome: 'telefone', rotulo: 'Contato 1', opcional: true },
        { nome: 'municipio', rotulo: 'Município', opcional: true },
        { nome: 'bairro', rotulo: 'Bairro', opcional: true },
        { nome: 'dataNascimento', rotulo: 'Nascimento', opcional: true, tipo: 'date' },
      ]} salvar={async v => {
        await criarPessoa({ variables: { input: { cpf: v.cpf, nome: v.nome, ...(v.email ? { email: v.email } : {}), ...(v.telefone ? { telefone: v.telefone } : {}), ...(v.municipio ? { municipio: v.municipio } : {}), ...(v.bairro ? { bairro: v.bairro } : {}), ...(v.dataNascimento ? { dataNascimento: `${v.dataNascimento}T00:00:00.000Z` } : {}) } } })
        await refetch()
      }} />
      <Formulario titulo="Editar pessoa" campos={[
        { nome: 'id', rotulo: 'ID da pessoa' },
        { nome: 'cpf', rotulo: 'CPF', opcional: true },
        { nome: 'nome', rotulo: 'Nome', opcional: true },
        { nome: 'email', rotulo: 'E-mail', opcional: true, tipo: 'email' },
        { nome: 'telefone', rotulo: 'Contato 1', opcional: true },
        { nome: 'municipio', rotulo: 'Município', opcional: true },
        { nome: 'bairro', rotulo: 'Bairro', opcional: true },
        { nome: 'ativo', rotulo: 'Ativa', opcional: true, opcoes: ["Sim","Não"] },
      ]} salvar={async v => {
        await editarPessoa({ variables: { id: v.id, input: { ...(v.cpf ? { cpf: v.cpf } : {}), ...(v.nome ? { nome: v.nome } : {}), ...(v.email ? { email: v.email } : {}), ...(v.telefone ? { telefone: v.telefone } : {}), ...(v.municipio ? { municipio: v.municipio } : {}), ...(v.bairro ? { bairro: v.bairro } : {}), ...(v.ativo ? { ativo: v.ativo === 'Sim' } : {}) } } })
        await refetch()
      }} />
      {(papel === 'LIDER' || papel === 'COORDENADOR') && <Formulario titulo="Configurar acesso" campos={[
        { nome: 'pessoaId', rotulo: 'ID da pessoa' },
        { nome: 'login', rotulo: 'Login' },
        { nome: 'senha', rotulo: 'Senha', tipo: 'password' },
      ]} salvar={async v => {
        await configurarAcessoPessoa({ variables: { pessoaId: v.pessoaId, login: v.login, senha: v.senha } })
        await refetch()
      }} />}
      {(papel === 'LIDER' || papel === 'COORDENADOR') && <Formulario titulo="Ativar ou desativar acesso" campos={[
        { nome: 'pessoaId', rotulo: 'ID da pessoa' },
        { nome: 'ativo', rotulo: 'Ativo', opcoes: ["Sim","Não"] },
      ]} salvar={async v => {
        await definirAtivoAcessoPessoa({ variables: { pessoaId: v.pessoaId, ativo: v.ativo === 'Sim' } })
        await refetch()
      }} />}
    </div>
  </section>
}

