import { useState } from 'react'
import { Formulario, Lista } from '../componentes/Fluxo'
import type { Perfil } from '../hooks/useSessao'
import { useEquipe, useCriarUsuarioTenant, useEditarUsuarioTenant } from '../hooks/useEquipe'

export function Equipe({ papel }: { papel: Perfil }) {
  const [offset, definirOffset] = useState(0)
  const { data, loading, error, refetch } = useEquipe(offset)
  const itens = data?.usuariosTenant ?? []
  const [criarUsuarioTenant] = useCriarUsuarioTenant()
  const [editarUsuarioTenant] = useEditarUsuarioTenant()
  return <section>
    <Lista titulo="Equipe" itens={itens} carregando={loading} erro={error?.message}
      renderizar={item => <><small>#{item.id}</small> {<>{item.nome} · {item.papel} · {item.email} · {item.ativo ? 'Ativo' : 'Inativo'}</>}</>} />
    <div className="acoes">
      <button disabled={offset === 0 || loading} onClick={() => definirOffset(offset - 20)}>Anterior</button>
      <button disabled={itens.length < 20 || loading} onClick={() => definirOffset(offset + 20)}>Próxima</button>
    </div>
    <div className="grade">
      {papel === 'LIDER' && <Formulario titulo="Cadastrar usuário" campos={[
        { nome: 'nome', rotulo: 'Nome' },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
        { nome: 'telefone', rotulo: 'Contato 1', opcional: true },
        { nome: 'senha', rotulo: 'Senha', tipo: 'password' },
        { nome: 'papel', rotulo: 'Perfil', opcoes: ["ASSESSOR","COORDENADOR","LIDER"] },
      ]} salvar={async v => {
        await criarUsuarioTenant({ variables: { input: { nome: v.nome, email: v.email, ...(v.telefone ? { telefone: v.telefone } : {}), senha: v.senha, papel: v.papel as 'ASSESSOR' | 'COORDENADOR' | 'LIDER' } } })
        await refetch()
      }} />}
      {papel === 'LIDER' && <Formulario titulo="Editar usuário" campos={[
        { nome: 'id', rotulo: 'ID do usuário' },
        { nome: 'nome', rotulo: 'Nome', opcional: true },
        { nome: 'email', rotulo: 'E-mail', opcional: true, tipo: 'email' },
        { nome: 'telefone', rotulo: 'Contato 1', opcional: true },
        { nome: 'ativo', rotulo: 'Ativo', opcional: true, opcoes: ["Sim","Não"] },
        { nome: 'papel', rotulo: 'Perfil', opcional: true, opcoes: ["ASSESSOR","COORDENADOR","LIDER"] },
      ]} salvar={async v => {
        await editarUsuarioTenant({ variables: { id: v.id, input: { ...(v.nome ? { nome: v.nome } : {}), ...(v.email ? { email: v.email } : {}), ...(v.telefone ? { telefone: v.telefone } : {}), ...(v.ativo ? { ativo: v.ativo === 'Sim' } : {}), ...(v.papel ? { papel: v.papel as 'ASSESSOR' | 'COORDENADOR' | 'LIDER' } : {}) } } })
        await refetch()
      }} />}
    </div>
  </section>
}

