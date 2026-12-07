import { OPCOES_PESSOAS } from '../hooks/operacoesGabinete'
import { SeletorPesquisavel, type OpcoesSeletor } from './SeletorPesquisavel'

export function SeletorPessoa({ somenteAtivas, ...opcoes }: OpcoesSeletor & { somenteAtivas?: boolean }) {
  return <SeletorPesquisavel {...opcoes} consulta={OPCOES_PESSOAS} filtros={{ ativo: somenteAtivas ? true : undefined }}
    rotulo="Pessoa" entidade="pessoa" mensagemVazia="Nenhuma pessoa encontrada." semSelecao="Todas as pessoas" />
}
