import { useState } from 'react'
import { Formulario, Lista } from '../componentes/Fluxo'
import type { Perfil } from '../hooks/useSessao'
import { useAgenda, useCriarEvento, useEditarEvento } from '../hooks/useAgenda'

export function Agenda({ papel }: { papel: Perfil }) {
  const [offset, definirOffset] = useState(0)
  const { data, loading, error, refetch } = useAgenda(offset)
  const itens = data?.eventos ?? []
  const [criarEvento] = useCriarEvento()
  const [editarEvento] = useEditarEvento()
  return <section>
    <Lista titulo="Agenda" itens={itens} carregando={loading} erro={error?.message}
      renderizar={item => <><small>#{item.id}</small> {<>{item.titulo} · {new Date(item.inicioEm).toLocaleString('pt-BR')} · {item.status} {item.local}</>}</>} />
    <div className="acoes">
      <button disabled={offset === 0 || loading} onClick={() => definirOffset(offset - 20)}>Anterior</button>
      <button disabled={itens.length < 20 || loading} onClick={() => definirOffset(offset + 20)}>Próxima</button>
    </div>
    <div className="grade">
      {(papel === 'LIDER' || papel === 'COORDENADOR') && <Formulario titulo="Cadastrar evento" campos={[
        { nome: 'titulo', rotulo: 'Título' },
        { nome: 'inicioEm', rotulo: 'Início', tipo: 'datetime-local' },
        { nome: 'fimEm', rotulo: 'Fim', opcional: true, tipo: 'datetime-local' },
        { nome: 'local', rotulo: 'Local', opcional: true },
        { nome: 'descricao', rotulo: 'Descrição', opcional: true },
      ]} salvar={async v => {
        await criarEvento({ variables: { input: { titulo: v.titulo, inicioEm: new Date(v.inicioEm).toISOString(), ...(v.fimEm ? { fimEm: new Date(v.fimEm).toISOString() } : {}), ...(v.local ? { local: v.local } : {}), ...(v.descricao ? { descricao: v.descricao } : {}) } } })
        await refetch()
      }} />}
      {(papel === 'LIDER' || papel === 'COORDENADOR') && <Formulario titulo="Editar evento" campos={[
        { nome: 'id', rotulo: 'ID do evento' },
        { nome: 'titulo', rotulo: 'Título', opcional: true },
        { nome: 'status', rotulo: 'Situação', opcional: true, opcoes: ["PLANEJADO","CONFIRMADO","REALIZADO","CANCELADO"] },
        { nome: 'inicioEm', rotulo: 'Início', opcional: true, tipo: 'datetime-local' },
        { nome: 'fimEm', rotulo: 'Fim', opcional: true, tipo: 'datetime-local' },
        { nome: 'local', rotulo: 'Local', opcional: true },
      ]} salvar={async v => {
        await editarEvento({ variables: { id: v.id, input: { ...(v.titulo ? { titulo: v.titulo } : {}), ...(v.status ? { status: v.status as 'PLANEJADO' | 'CONFIRMADO' | 'REALIZADO' | 'CANCELADO' } : {}), ...(v.inicioEm ? { inicioEm: new Date(v.inicioEm).toISOString() } : {}), ...(v.fimEm ? { fimEm: new Date(v.fimEm).toISOString() } : {}), ...(v.local ? { local: v.local } : {}) } } })
        await refetch()
      }} />}
    </div>
  </section>
}

