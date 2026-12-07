import { OPCOES_LIDERANCAS } from '../hooks/operacoesGabinete'
import { SeletorPesquisavel, type OpcoesSeletor } from './SeletorPesquisavel'

export function SeletorLideranca({ rotulo = 'Liderança', ...opcoes }: OpcoesSeletor & { rotulo?: string }) {
  return <SeletorPesquisavel {...opcoes} consulta={OPCOES_LIDERANCAS} rotulo={rotulo} entidade="liderança"
    mensagemVazia="Nenhuma liderança encontrada." semSelecao="Sem liderança" />
}
