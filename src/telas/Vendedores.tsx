import { useState } from 'react'
import { Formulario, Lista } from '../componentes/Fluxo'
import { useVendedores, useCriarSeller, useAtualizarSeller, useAlterarStatusSeller } from '../hooks/useVendedores'

export function Vendedores() {
  const [offset, definirOffset] = useState(0)
  const { data, loading, error, refetch } = useVendedores(offset)
  const itens = data?.listarSellers ?? []
  const [criarSeller] = useCriarSeller()
  const [atualizarSeller] = useAtualizarSeller()
  const [alterarStatusSeller] = useAlterarStatusSeller()
  return <section>
    <Lista titulo="Vendedores" itens={itens} carregando={loading} erro={error?.message}
      renderizar={item => <><small>#{item.id}</small> {<>{item.nome} · {item.email} · {item.ativo ? 'Ativo' : 'Inativo'}</>}</>} />
    <div className="acoes">
      <button disabled={offset === 0 || loading} onClick={() => definirOffset(offset - 20)}>Anterior</button>
      <button disabled={itens.length < 20 || loading} onClick={() => definirOffset(offset + 20)}>Próxima</button>
    </div>
    <div className="grade">
      <Formulario titulo="Cadastrar vendedor" campos={[
        { nome: 'nome', rotulo: 'Nome' },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
        { nome: 'senha', rotulo: 'Senha', tipo: 'password' },
      ]} salvar={async v => {
        await criarSeller({ variables: { input: { nome: v.nome, email: v.email, senha: v.senha } } })
        await refetch()
      }} />
      <Formulario titulo="Editar vendedor" campos={[
        { nome: 'id', rotulo: 'ID do vendedor' },
        { nome: 'nome', rotulo: 'Nome', opcional: true },
        { nome: 'email', rotulo: 'E-mail', opcional: true, tipo: 'email' },
      ]} salvar={async v => {
        await atualizarSeller({ variables: { id: v.id, input: { ...(v.nome ? { nome: v.nome } : {}), ...(v.email ? { email: v.email } : {}) } } })
        await refetch()
      }} />
      <Formulario titulo="Ativar ou desativar vendedor" campos={[
        { nome: 'id', rotulo: 'ID do vendedor' },
        { nome: 'ativo', rotulo: 'Ativo', opcoes: ["Sim","Não"] },
      ]} salvar={async v => {
        await alterarStatusSeller({ variables: { id: v.id, ativo: v.ativo === 'Sim' } })
        await refetch()
      }} />
    </div>
  </section>
}

