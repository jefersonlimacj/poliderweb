import type { StatusMarcacao } from '../hooks/useMarcacoes'
import { dataTexto } from './dados'

export const statusMarcacao: Record<StatusMarcacao, string> = {
  PENDENTE: 'Pendente', CONCLUIDA: 'Concluída', CANCELADA: 'Cancelada',
}

export function dataMarcacao(data: string | null) {
  return dataTexto(data, { day: '2-digit', month: '2-digit', year: 'numeric' })
}
