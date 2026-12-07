import { useId, useState } from 'react'
import { RotuloCampo } from '../componentes/RotuloCampo'
import { buscarCatalogoBairros, cidadesComBairros } from './catalogoBairros'
import { chaveBairro, chaveMunicipio } from './geografiaPessoas'
import { Campo } from './interface'

export function CamposLocalidadePessoa({ cidadeInicial, bairroInicial, cidadeObrigatoria, bairroObrigatorio }: {
  cidadeInicial: string; bairroInicial: string; cidadeObrigatoria: boolean; bairroObrigatorio: boolean
}) {
  const cidadesId = useId()
  const [cidade, definirCidade] = useState(cidadeInicial)
  const [endereco, definirEndereco] = useState({ chave: chaveMunicipio(cidadeInicial), bairro: bairroInicial })
  const chaveCidade = chaveMunicipio(cidade)
  const bairro = endereco.chave === chaveCidade ? endereco.bairro : ''
  const opcoes = buscarCatalogoBairros(cidade)?.bairros
  const bairroCatalogado = bairro && opcoes?.find(opcao => chaveBairro(opcao, chaveCidade) === chaveBairro(bairro, chaveCidade))
  const bairroAnterior = bairro && opcoes && !bairroCatalogado ? bairro : ''
  const escolherBairro = (valor: string) => definirEndereco({ chave: chaveCidade, bairro: valor })

  return <>
    <Campo name="municipio" rotulo="Cidade" classe="span-2" value={cidade} required={cidadeObrigatoria}
      list={cidadesId} maxLength={100} placeholder="Nome da cidade" onChange={e => definirCidade(e.target.value)} />
    <datalist id={cidadesId}>{cidadesComBairros.map(item => <option key={item.codigo} value={item.nome} />)}</datalist>
    {opcoes ? <label className="field span-2">
      <RotuloCampo texto="Bairro" obrigatorio={bairroObrigatorio} />
      <select name="bairro" required={bairroObrigatorio} value={bairroCatalogado || bairroAnterior} onChange={e => escolherBairro(e.target.value)}>
        <option value="">Selecione o bairro</option>
        {bairroAnterior && <option value={bairroAnterior}>{bairroAnterior} (cadastro anterior)</option>}
        {opcoes.map(opcao => <option key={opcao} value={opcao}>{opcao}</option>)}
      </select>
    </label> : <Campo name="bairro" rotulo="Bairro" classe="span-2" maxLength={100} required={bairroObrigatorio}
      placeholder="Nome do bairro" value={bairro} onChange={e => escolherBairro(e.target.value)} />}
  </>
}
