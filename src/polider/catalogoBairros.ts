import catalogo from './catalogoBairros.json'
import { chaveMunicipio } from './geografiaPessoas'

export const cidadesComBairros = catalogo
const porNome = new Map(catalogo.map(cidade => [chaveMunicipio(cidade.nome), cidade]))

export function buscarCatalogoBairros(cidade: string) {
  return porNome.get(chaveMunicipio(cidade))
}
