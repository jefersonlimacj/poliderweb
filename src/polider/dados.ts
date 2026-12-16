export const naturezas = {
  ATENDIMENTO: { nome: 'Atendimento', cor: '#009a6b', etapas: ['RECEBIDO', 'EM_ATENDIMENTO', 'ATENDIDO'] },
  SOLICITACAO: { nome: 'Solicitação', cor: '#5b8fb7', etapas: ['RECEBIDA', 'EM_ANALISE', 'AGUARDANDO_RESPOSTA', 'SOLUCIONADA'] },
  AGENDAMENTO: { nome: 'Agendamento', cor: '#b29acb', etapas: ['SOLICITADO', 'AGENDADO', 'CONFIRMADO', 'REALIZADO'] },
  PARTICIPACAO: { nome: 'Participação', cor: '#eabf75', etapas: ['INSCRITO', 'CONFIRMADO', 'PRESENTE'] },
}
export type Natureza = keyof typeof naturezas
export const tipos = Object.keys(naturezas) as Natureza[]
export const papeis = { LIDER: 'Líder', COORDENADOR: 'Coordenador', ASSESSOR: 'Assessor' }
export type Papel = keyof typeof papeis
export type Identidade = { id: string; nome: string }
export type Membro = Identidade & { email: string; papel: Papel; ativo: boolean; fotoUrl?: string | null }
export type Lideranca = Identidade & { telefone: string | null; telefoneSecundario: string | null; email: string | null; bairro: string | null; totalPessoas: number }
export type Flag = Identidade & { cor: string }
export type Pessoa = Identidade & {
  sexo?: keyof typeof sexosPessoa
  fotoUrl?: string | null
  telefone: string | null; telefoneSecundario: string | null; email: string | null; dataNascimento: string | null
  municipio: string | null; bairro: string | null; cpf: string | null; rg: string | null; numeroSus: string | null
  cpfPendente?: boolean
  nomeCadastro?: string
  tituloEleitor: string | null; logradouro: string | null; numeroEndereco: string | null; cep: string | null
  liderancaId: string | null; lideranca: Identidade | null; flags: Flag[]; ativo: boolean
}
export type Evento = {
  id: string; titulo: string; descricao: string | null; local: string | null; inicioEm: string; fimEm: string | null; status: string
  permiteMultiplasAtividades: boolean; atividades: Identidade[]
}
export type IndicadoresEvento = {
  inscritos: number; confirmados: number; presentes: number
  ranking: { atividade: Identidade; inscricoes: number; feitos: number }[]
}
export type SituacaoAtividade = 'FEITO' | 'NAO_PARTICIPOU'
export type Historico = {
  id: string; criadoEm: string; movimentacao: string; observacao: string | null; statusNovo: string | null
  autor: string | null; origem: 'EQUIPE' | 'PESSOA' | 'SISTEMA'
}
export type Etiqueta = {
  id: string; protocolo: string; titulo: string; descricao: string | null; tipo: Natureza; criadoEm: string
  pessoa: Identidade; responsavelId: string | null; criadoPorId: string | null; etiquetaOrigemId: string | null
  atendimento: { status: string; entradaEm: string; expirado: boolean; canal: string | null; resultado: string | null; validadoEm: string | null } | null
  solicitacao: { status: string; prazoEm: string | null; encaminhamento: string | null; resposta: string | null; resultadoFinal: string | null } | null
  agendamento: { status: string; inicioEm: string | null; fimEm: string | null; local: string | null } | null
  participacao: { status: string; evento: Evento; atividades: { atividade: Identidade; situacao: SituacaoAtividade | null }[] } | null
}
export type EtiquetaDetalhada = Etiqueta & {
  responsavel: Identidade | null
  atendimento: (NonNullable<Etiqueta['atendimento']> & { validadoPorNome: string | null }) | null
  historicos: Historico[]
  minhaAnotacaoPrivada: { texto: string } | null
}
export type Plano = Identidade & {
  codigo: string; ativo: boolean; limiteUsuarios: number; limitePessoas: number | null
  limiteAtendimentosMensais: number | null; limiteArmazenamentoMB: number
  permiteAgenda: boolean; permiteEventos: boolean; permiteLiderancas: boolean; exigeLideranca: boolean
  permiteUploads: boolean; permiteRelatorios: boolean; permiteMarcacoes: boolean
}
export const fraseFilaPadrao = '{nome}, por favor, dirija-se ao atendimento.'
export type ConfigFila = {
  bipFila: boolean; vozFila: boolean; fraseFila: string | null
  videoFilaAtivo: boolean; videoFilaId: string | null
}
export type Gabinete = Identidade & ConfigFila & {
  mensagemAniversario?: string | null
  logoUrl?: string | null
  slug: string; status: string; plano: Plano; emailContato: string | null; telefoneContato: string | null
  licenca: { status: string; expiraEm: string | null } | null
  camposObrigatoriosPessoa?: CampoObrigatorioPessoa[]
  exigeValidacaoAtendimento: boolean
}

const rotulos: Record<string, string> = {
  RECEBIDO: 'Recebido', EM_ATENDIMENTO: 'Em atendimento', ATENDIDO: 'Atendido', NAO_ATENDIDO: 'Não atendido', EXPIRADO: 'Expirado',
  RECEBIDA: 'Recebida', EM_ANALISE: 'Em análise', AGUARDANDO_RESPOSTA: 'Aguardando resposta',
  SOLUCIONADA: 'Solucionada', SEM_SOLUCAO: 'Sem solução', SOLICITADO: 'Solicitado', AGENDADO: 'Agendado',
  CONFIRMADO: 'Confirmado', REALIZADO: 'Realizado', NAO_COMPARECEU: 'Não compareceu',
  INSCRITO: 'Inscrito', CONVIDADO: 'Convidado', PRESENTE: 'Presente', AUSENTE: 'Ausente', RECUSADO: 'Desistiu',
  CANCELADO: 'Cancelado', CANCELADA: 'Cancelada', PLANEJADO: 'Planejado',
  FEITO: 'Feito', NAO_PARTICIPOU: 'Não participou', ATIVO: 'Ativo', EM_IMPLANTACAO: 'Em implantação',
  SUSPENSO: 'Suspenso', ENCERRADO: 'Encerrado', ATIVA: 'Ativa', EM_TESTE: 'Em teste',
  PENDENTE: 'Pendente', BLOQUEADA: 'Bloqueada',
  CRIACAO: 'Criação', ALTERACAO_STATUS: 'Alteração de situação', ALTERACAO_DADOS: 'Atualização de dados',
  ATRIBUICAO: 'Atribuição', OBSERVACAO: 'Observação', REAGENDAMENTO: 'Reagendamento', CANCELAMENTO: 'Cancelamento',
}
export function rotulo(codigo?: string | null) { return codigo ? rotulos[codigo] ?? codigo : '—' }
export function statusEtiqueta(t: Etiqueta) {
  return t.atendimento?.status ?? t.solicitacao?.status ?? t.agendamento?.status ?? t.participacao?.status
}
export function compromisso(t: Etiqueta) { return t.agendamento?.inicioEm ?? t.participacao?.evento.inicioEm }
export function localCompromisso(t: Etiqueta) { return t.agendamento?.local ?? t.participacao?.evento.local }
export function encerrado(t: Etiqueta) {
  return t.atendimento?.expirado || ['ATENDIDO', 'NAO_ATENDIDO', 'SOLUCIONADA', 'SEM_SOLUCAO', 'REALIZADO', 'NAO_COMPARECEU',
    'PRESENTE', 'AUSENTE', 'RECUSADO', 'CANCELADO', 'CANCELADA'].includes(statusEtiqueta(t) ?? '')
}
const fuso = 'America/Bahia'
const chavesDia = new Intl.DateTimeFormat('sv-SE', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' })
export function dia(data = new Date()) { return chavesDia.format(data) }
export function dataLocal(valor: string) { return new Date(valor.length === 10 ? valor + 'T15:00:00Z' : valor) }
export function dataTexto(valor?: string | null, opcoes: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' }) {
  return valor ? new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, ...opcoes }).format(dataLocal(valor)) : ''
}
export function hora(valor?: string | null) {
  return valor ? new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(dataLocal(valor)) : ''
}
export function dataFormulario(valor?: string | null) {
  return valor ? dia(new Date(valor)) + 'T' + hora(valor) : ''
}
export function paraApi(valor?: string) {
  if (!valor) return null
  return new Date(valor.length === 10 ? valor + 'T15:00:00Z' : valor + '-03:00').toISOString()
}
export function diaRelativo(dias: number) {
  const data = dataLocal(dia())
  data.setUTCDate(data.getUTCDate() + dias)
  return dia(data)
}
export function iniciais(nome: string) { return nome.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase() }
export function vencido(t: Etiqueta) {
  return !encerrado(t) && Boolean(t.solicitacao?.prazoEm && dia(dataLocal(t.solicitacao.prazoEm)) < dia())
}

export const rotulosContato = { telefone: 'Contato 1', telefoneSecundario: 'Contato 2' } as const
export const mensagemAniversarioPadrao = 'Olá, {nome}! Feliz aniversário!'
export const sexosPessoa = { MASCULINO: 'Masculino', FEMININO: 'Feminino', NAO_INFORMADO: 'Não informado' } as const

export const dadosPessoa = [
  ['nome', 'Nome completo', 'text', 'span-2', 150], ['dataNascimento', 'Data de nascimento', 'date', '', undefined],
  ['telefone', rotulosContato.telefone, 'tel', '', 30], ['telefoneSecundario', rotulosContato.telefoneSecundario, 'tel', '', 30], ['email', 'E-mail', 'email', 'span-2', 255],
  ['cpf', 'CPF', 'text', '', 14], ['rg', 'RG', 'text', '', 30], ['numeroSus', 'Número do SUS', 'text', '', 15],
  ['tituloEleitor', 'Título de eleitor', 'text', '', 12], ['logradouro', 'Rua', 'text', 'span-2', 255],
  ['numeroEndereco', 'Número', 'text', '', 30], ['bairro', 'Bairro', 'text', '', 100],
  ['municipio', 'Cidade', 'text', 'span-2', 100], ['cep', 'CEP', 'text', 'span-2', 9],
] as const

export type CampoObrigatorioPessoa = Exclude<typeof dadosPessoa[number][0], 'cpf'> | 'liderancaId'
