import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { useEffect, useId, useMemo, useState } from 'react'
import { buscarCatalogoBairros } from './catalogoBairros'
import { areaComTotal, agruparMunicipios, colecaoDeAreas, mapearBairros } from './geografiaPessoas'
import type { GrupoGeografico, MalhaIbge } from './geografiaPessoas'
import { MapaRegioes } from './MapaRegioes'
import { EstadoConsulta, Vazio } from './interface'
import './mapaPessoas.css'

type DistribuicaoPessoas = { totalAtivos: number; grupos: GrupoGeografico[] }
type NivelMapa = 'bairro' | 'municipio'
const distribuicao = gql`query MapaDePessoas { distribuicaoPessoas { totalAtivos grupos { municipio bairro total } } }`
const numero = new Intl.NumberFormat('pt-BR')
const ordem = new Intl.Collator('pt-BR')
const caminhoMalha = import.meta.env.BASE_URL + 'assets/'
const arquivoMunicipal = 'ibge/ba-2022/municipios'

function useMalhas(arquivos: string[]) {
  const chave = arquivos.join(',')
  const [resposta, definirResposta] = useState<{ chave: string; dados: Map<string, MalhaIbge>; erro?: Error }>()
  const [tentativa, definirTentativa] = useState(0)

  useEffect(() => {
    if (!chave) return
    const controle = new AbortController()
    const nomes = chave.split(',')
    void Promise.allSettled(nomes.map(async arquivo => {
      const resposta = await fetch(caminhoMalha + arquivo + '.geojson', { signal: controle.signal })
      if (!resposta.ok) throw new Error('Malha indisponível')
      const dados: MalhaIbge = await resposta.json()
      if (dados.type !== 'FeatureCollection' || !Array.isArray(dados.features)) throw new Error('Malha inválida')
      return dados
    })).then(resultados => {
      if (controle.signal.aborted) return
      const dados = new Map<string, MalhaIbge>()
      resultados.forEach((resultado, i) => {
        if (resultado.status === 'fulfilled') dados.set(nomes[i], resultado.value)
      })
      const erro = dados.size < nomes.length ? new Error('Parte da malha geográfica está indisponível.') : undefined
      definirResposta({ chave, dados, erro })
    })
    return () => controle.abort()
  }, [chave, tentativa])

  const atual = resposta?.chave === chave ? resposta : undefined
  return {
    dados: atual?.dados, erro: atual?.erro, carregando: Boolean(chave && !atual),
    repetir: () => { definirResposta(undefined); definirTentativa(t => t + 1) },
  }
}

export default function MapaPessoas() {
  const consulta = useQuery<{ distribuicaoPessoas: DistribuicaoPessoas }>(distribuicao, { fetchPolicy: 'cache-and-network' })
  const [nivel, definirNivel] = useState<NivelMapa>('bairro')
  const [municipio, definirMunicipio] = useState('')
  const [bairro, definirBairro] = useState('')
  const dados = consulta.data?.distribuicaoPessoas
  const malhaMunicipal = useMalhas(dados?.totalAtivos ? [arquivoMunicipal] : [])
  const { municipios, semMunicipio } = useMemo(() =>
    agruparMunicipios(dados?.grupos ?? [], malhaMunicipal.dados?.get(arquivoMunicipal)), [dados, malhaMunicipal.dados])
  const atual = municipios.find(item => item.chave === municipio)
  const exibirBairros = nivel === 'bairro'
  const cidades = useMemo(() => (atual ? [atual] : municipios).map(cidade => ({
    ...cidade, arquivo: buscarCatalogoBairros(cidade.nome)?.arquivo,
  })), [atual, municipios])
  const geometriasBairro = useMalhas(exibirBairros ? cidades.flatMap(cidade => cidade.arquivo ? [cidade.arquivo] : []).sort() : [])
  const bairrosPorCidade = useMemo(() => exibirBairros ? cidades.map(cidade => ({
    cidade, ...mapearBairros(cidade, cidade.arquivo ? geometriasBairro.dados?.get(cidade.arquivo) : undefined),
  })) : [], [exibirBairros, cidades, geometriasBairro.dados])
  const areas = useMemo(() => colecaoDeAreas(exibirBairros
    ? bairrosPorCidade.flatMap(item => item.areas.features)
    : cidades.flatMap(cidade => cidade.feicao ? [areaComTotal(cidade.feicao, cidade.total)] : [])),
  [exibirBairros, bairrosPorCidade, cidades])
  const tituloId = useId()

  function abrirMunicipio(chave: string) {
    definirMunicipio(chave)
    definirBairro('')
  }

  function detalharMunicipio(chave: string) {
    abrirMunicipio(chave)
    definirNivel('bairro')
  }

  function selecionarArea(codigo: string) {
    if (exibirBairros) definirBairro(codigo)
    else {
      const escolhido = cidades.find(item => item.feicao?.properties.codigo === codigo)
      if (escolhido) detalharMunicipio(escolhido.chave)
    }
  }

  const selecionado = areas.features.find(area => area.properties.codigo === bairro)?.properties
  const temAreas = areas.features.length > 0
  const totalLocal = atual?.total ?? dados?.totalAtivos ?? 0
  const totalMapeado = exibirBairros ? bairrosPorCidade.reduce((soma, item) => soma + item.totalMapeado, 0)
    : cidades.reduce((soma, item) => soma + (item.feicao ? item.total : 0), 0)
  const semPoligono = totalLocal - totalMapeado - (atual ? 0 : semMunicipio)
  const bairrosOrdenados = bairrosPorCidade.flatMap(({ cidade, ranking }) =>
    ranking.map(item => ({ ...item, cidade: cidade.nome, chave: JSON.stringify([cidade.chave, item.chave]) })),
  ).sort((a, b) => b.total - a.total || ordem.compare(a.nome, b.nome))

  return <section className="panel mapa-pessoas" aria-labelledby={tituloId}>
    <div className="mapa-pessoas-topo">
      <h2 id={tituloId}>Mapa de pessoas</h2>
      {municipios.length > 0 && <div className="mapa-pessoas-filtros">
        <label className="field">Exibir por
          <select value={nivel} onChange={e => { definirNivel(e.target.value === 'municipio' ? 'municipio' : 'bairro'); definirBairro('') }}>
            <option value="bairro">Bairro</option><option value="municipio">Município</option>
          </select>
        </label>
        <label className="field">Município
          <select value={atual?.chave ?? ''} onChange={e => abrirMunicipio(e.target.value)}>
            <option value="">Todos os municípios</option>
            {municipios.map(item => <option key={item.chave} value={item.chave}>{item.nome}</option>)}
          </select>
        </label>
      </div>}
    </div>
    <EstadoConsulta loading={consulta.loading && !dados} error={consulta.error} repetir={() => void consulta.refetch()} />
    <EstadoConsulta loading={malhaMunicipal.carregando} error={malhaMunicipal.erro} repetir={malhaMunicipal.repetir} />
    {dados && !dados.totalAtivos && <Vazio titulo="Nenhuma pessoa ativa para exibir no mapa." />}
    <EstadoConsulta loading={geometriasBairro.carregando} error={geometriasBairro.erro} repetir={geometriasBairro.repetir} />
    {dados && dados.totalAtivos > 0 && <div className="mapa-pessoas-conteudo">
      <div className="mapa-pessoas-visual">
        {temAreas ? <MapaRegioes areas={areas} selecionado={bairro} selecionar={selecionarArea}
          rotulo={exibirBairros ? 'Mapa de pessoas por bairro' : 'Mapa de pessoas por município'} />
          : !malhaMunicipal.carregando && !geometriasBairro.carregando && <Vazio titulo={exibirBairros
          ? 'Nenhum contorno de bairro disponível nesta seleção.' : 'Nenhum município da seleção foi localizado na malha.'} />}
      </div>
      <div className="mapa-pessoas-detalhes">
        {selecionado && <p className="mapa-pessoas-selecao" role="status">
          <strong>{selecionado.nome}</strong> · {selecionado.municipio} · {numero.format(selecionado.total)} {selecionado.total === 1 ? 'pessoa' : 'pessoas'}
        </p>}
        {temAreas && <div className="mapa-pessoas-legenda"><span>Menos cadastros</span><i aria-hidden="true" /><span>Mais cadastros</span></div>}
        {!atual && semMunicipio > 0 && <p className="mapa-pessoas-aviso">Município não informado · {numero.format(semMunicipio)}</p>}
        {!malhaMunicipal.carregando && !geometriasBairro.carregando && semPoligono > 0 &&
          <p className="mapa-pessoas-aviso">Cadastros sem contorno correspondente · {numero.format(semPoligono)}</p>}
      </div>
      <ol className="mapa-pessoas-ranking" aria-label={exibirBairros ? 'Bairros informados' : 'Municípios'}>
        {exibirBairros ? bairrosOrdenados.map(item => <li key={item.chave}>
          {item.codigo ? <button type="button" className="table-link" aria-pressed={item.codigo === bairro}
            onClick={() => definirBairro(item.codigo ?? '')}>{item.nome}</button> : <span>{item.nome}</span>}
          <strong>{numero.format(item.total)}</strong>
          {(!atual || (!item.codigo && !geometriasBairro.carregando)) && <small>
            {!atual && item.cidade}
            {!item.codigo && !geometriasBairro.carregando && (!atual ? ' · ' : '')}
            {!item.codigo && !geometriasBairro.carregando && 'Sem contorno correspondente'}
          </small>}
        </li>) : cidades.map(cidade => <li key={cidade.chave}>
          <button type="button" className="table-link" onClick={() => detalharMunicipio(cidade.chave)}>{cidade.nome}</button>
          <strong>{numero.format(cidade.total)}</strong>
          {malhaMunicipal.dados && !cidade.feicao && <small>Município sem contorno correspondente</small>}
        </li>)}
      </ol>
    </div>}
    <p className="mapa-pessoas-fonte">
      <a href="https://www.ibge.gov.br/estatisticas/sociais/populacao/22827-censo-demografico-2022.html?edicao=41851"
        target="_blank" rel="noreferrer">IBGE · Malha de municípios e bairros da Bahia</a>
      {exibirBairros && cidades.some(cidade => cidade.arquivo?.startsWith('conder/')) && <> · <a
        href="https://mapas.conder.ba.gov.br/arcgis/rest/services/CARTOGRAFIA_TEMATICA_24/Bairro/MapServer/0"
        target="_blank" rel="noreferrer">CONDER · Malha de bairros da Bahia</a></>}
    </p>
  </section>
}

