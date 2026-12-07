import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'

export type GrupoGeografico = { municipio: string | null; bairro: string | null; total: number }
type AreaIbge = { codigo: string; nome: string; municipio?: string }
type FeicaoIbge = Feature<Polygon | MultiPolygon, AreaIbge>
export type MalhaIbge = FeatureCollection<Polygon | MultiPolygon, AreaIbge>
export type AreasMapa = FeatureCollection<Polygon | MultiPolygon, AreaIbge & { total: number }>
export type MunicipioPessoas = {
  chave: string; nome: string; total: number; bairros: Map<string, { nome: string; total: number }>
  feicao?: FeicaoIbge
}

const ordem = new Intl.Collator('pt-BR')
function chaveGeografica(nome: string) {
  return nome.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

export function chaveMunicipio(nome: string) {
  return chaveGeografica(nome).replace(/ (?:ba|bahia)$/, '')
}

// Grafias usadas pela Prefeitura para localidades representadas na malha da CONDER.
const nomesSimoesFilho = new Map([
  ['cia 1', 'cia i'],
  ['nucleo habitacional rubens costa cia i', 'cia i'],
  ['nucleo hab rubens costa cia i', 'cia i'],
  ['simoes filho 1', 'simoes filho i'],
  ['ponto parada', 'ponto de parada'],
])
export function chaveBairro(nome: string, municipio: string) {
  const chave = chaveGeografica(nome)
  return municipio === 'simoes filho' ? nomesSimoesFilho.get(chave) ?? chave : chave
}

export function agruparMunicipios(grupos: GrupoGeografico[], malha?: MalhaIbge) {
  const oficiais = new Map(malha?.features.map(feicao => [chaveMunicipio(feicao.properties.nome), feicao]))
  const municipios = new Map<string, MunicipioPessoas>()
  let semMunicipio = 0

  for (const grupo of grupos) {
    const nome = grupo.municipio ?? ''
    const chave = chaveMunicipio(nome)
    if (!chave) {
      semMunicipio += grupo.total
      continue
    }
    let municipio = municipios.get(chave)
    if (!municipio) {
      const feicao = oficiais.get(chave)
      municipio = { chave, feicao, nome: feicao?.properties.nome ?? nome, total: 0, bairros: new Map() }
      municipios.set(chave, municipio)
    }
    municipio.total += grupo.total
    const bairro = chaveBairro(grupo.bairro ?? '', chave)
    const registrado = municipio.bairros.get(bairro)
    municipio.bairros.set(bairro, { nome: registrado?.nome ?? grupo.bairro ?? 'Bairro não informado', total: (registrado?.total ?? 0) + grupo.total })
  }

  return { semMunicipio, municipios: [...municipios.values()].sort((a, b) => b.total - a.total || ordem.compare(a.nome, b.nome)) }
}

export function mapearBairros(municipio: MunicipioPessoas, malha?: MalhaIbge) {
  const oficiais = new Map<string, FeicaoIbge | null>()
  for (const feicao of malha?.features ?? []) {
    const chave = chaveBairro(feicao.properties.nome, municipio.chave)
    oficiais.set(chave, oficiais.has(chave) ? null : feicao)
  }
  const totais = new Map<string, number>()
  const ranking = [...municipio.bairros].map(([chave, bairro]) => {
    const oficial = oficiais.get(chave)
    if (oficial) totais.set(oficial.properties.codigo, bairro.total)
    return { ...bairro, chave, codigo: oficial?.properties.codigo, nome: oficial?.properties.nome ?? bairro.nome }
  }).sort((a, b) => b.total - a.total || ordem.compare(a.nome, b.nome))

  return {
    ranking, totalMapeado: [...totais.values()].reduce((soma, total) => soma + total, 0),
    areas: colecaoDeAreas((malha?.features ?? []).map(feicao => ({
      ...feicao,
      properties: { ...feicao.properties, municipio: municipio.nome, total: totais.get(feicao.properties.codigo) ?? 0 },
    }))),
  }
}

export function areaComTotal(feicao: FeicaoIbge, total: number): AreasMapa['features'][number] {
  return { ...feicao, properties: { ...feicao.properties, total } }
}

export function colecaoDeAreas(features: AreasMapa['features']): AreasMapa {
  return { type: 'FeatureCollection', features }
}
