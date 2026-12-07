import { useState } from 'react'
import type { DocumentNode } from 'graphql'
import { usePagina } from '../hooks/useGabinete'
import { RotuloCampo } from '../componentes/RotuloCampo'
import type { Identidade } from './dados'
import { EstadoConsulta, Paginacao } from './interface'

export function EscolherRegistro<T extends Identidade>({ consulta, name, rotulo, valor, escolher, inicial, required, filtrar, pesquisavel = true, opcaoVazia = 'Selecione' }: {
  consulta: DocumentNode; name: string; rotulo: string; valor: string; escolher: (id: string, item: T | null) => void
  inicial?: Identidade | null; required?: boolean; filtrar?: (item: T) => boolean; pesquisavel?: boolean; opcaoVazia?: string
}) {
  const [busca, definirBusca] = useState('')
  const [pagina, definirPagina] = useState(0)
  const [escolhido, definirEscolhido] = useState<Identidade | null | undefined>(inicial)
  const resposta = usePagina<T>(consulta, pagina, { busca: busca.trim() || undefined })
  const itens = filtrar ? resposta.itens.filter(filtrar) : resposta.itens
  const ausente = valor && !itens.some(p => p.id === valor)
  return <div className="field">
    {pesquisavel && <input type="search" aria-label={'Buscar ' + rotulo.toLowerCase()} placeholder={'Buscar ' + rotulo.toLowerCase()} value={busca}
      onChange={e => { definirBusca(e.target.value); definirPagina(0) }} />}
    <label className="field"><RotuloCampo texto={rotulo} obrigatorio={required} /><select name={name} value={valor} required={required} onChange={e => {
      const id = e.target.value
      const item = itens.find(p => p.id === id) ?? null
      definirEscolhido(item)
      escolher(id, item)
    }}>
      <option value="">{opcaoVazia}</option>
      {ausente && <option value={valor}>{escolhido?.id === valor ? escolhido.nome : inicial?.id === valor ? inicial.nome : 'Registro selecionado'}</option>}
      {itens.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
    </select></label>
    <EstadoConsulta loading={resposta.loading && !resposta.data} error={resposta.error} repetir={() => void resposta.refetch()} />
    <Paginacao pagina={pagina} definir={definirPagina} temMais={resposta.temMais} loading={resposta.loading} />
  </div>
}
