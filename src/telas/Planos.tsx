import { useState } from 'react'
import { Formulario, Lista } from '../componentes/Fluxo'
import type { Perfil } from '../hooks/useSessao'
import { usePlanos, useCriarPlano, useEditarPlano } from '../hooks/usePlanos'

export function Planos({ papel }: { papel: Perfil }) {
  const [offset, definirOffset] = useState(0)
  const { data, loading, error, refetch } = usePlanos(offset)
  const itens = data?.planos ?? []
  const [criarPlano] = useCriarPlano()
  const [editarPlano] = useEditarPlano()
  return <section>
    <Lista titulo="Planos" itens={itens} carregando={loading} erro={error?.message}
      renderizar={item => <><small>#{item.id}</small> {<>{item.nome} · {item.codigo} · {item.limiteUsuarios} usuários · {item.ativo ? 'Ativo' : 'Inativo'}</>}</>} />
    <div className="acoes">
      <button disabled={offset === 0 || loading} onClick={() => definirOffset(offset - 20)}>Anterior</button>
      <button disabled={itens.length < 20 || loading} onClick={() => definirOffset(offset + 20)}>Próxima</button>
    </div>
    <div className="grade">
      {papel === 'OWNER' && <Formulario titulo="Cadastrar plano" campos={[
        { nome: 'nome', rotulo: 'Nome' },
        { nome: 'codigo', rotulo: 'Código' },
        { nome: 'limiteUsuarios', rotulo: 'Limite de usuários', tipo: 'number' },
        { nome: 'limitePessoas', rotulo: 'Limite de pessoas', opcional: true, tipo: 'number' },
        { nome: 'limiteAtendimentosMensais', rotulo: 'Limite mensal de atendimentos', opcional: true, tipo: 'number' },
        { nome: 'limiteArmazenamentoMB', rotulo: 'Armazenamento em MB', tipo: 'number' },
        { nome: 'permiteAgenda', rotulo: 'Libera agenda', opcional: true, opcoes: ["Sim","Não"] },
      ]} salvar={async v => {
        await criarPlano({ variables: { input: { nome: v.nome, codigo: v.codigo, limiteUsuarios: Number(v.limiteUsuarios), ...(v.limitePessoas ? { limitePessoas: Number(v.limitePessoas) } : {}), ...(v.limiteAtendimentosMensais ? { limiteAtendimentosMensais: Number(v.limiteAtendimentosMensais) } : {}), limiteArmazenamentoMB: Number(v.limiteArmazenamentoMB), ...(v.permiteAgenda ? { permiteAgenda: v.permiteAgenda === 'Sim' } : {}) } } })
        await refetch()
      }} />}
      {papel === 'OWNER' && <Formulario titulo="Editar disponibilidade" campos={[
        { nome: 'id', rotulo: 'ID do plano' },
        { nome: 'ativo', rotulo: 'Ativo', opcoes: ["Sim","Não"] },
      ]} salvar={async v => {
        await editarPlano({ variables: { id: v.id, input: { ativo: v.ativo === 'Sim' } } })
        await refetch()
      }} />}
    </div>
  </section>
}

