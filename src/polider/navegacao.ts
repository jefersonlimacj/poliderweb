export type Filtro = 'all' | 'pending' | 'late' | 'done' | 'today' | 'upcoming' | 'queue'
export const caminhoPainelFila = (slug: string) => '/painel/' + encodeURIComponent(slug)
export type Aba = 'dashboard' | 'pessoas' | 'etiquetas' | 'marcacoes' | 'agenda' | 'lideres' | 'eventos' | 'equipe'
export const abas: Record<Aba, { nome: string; icone: string; descricao: string }> = {
  dashboard: { nome: 'Visão geral', icone: 'grid', descricao: 'Acompanhe as prioridades do gabinete.' },
  pessoas: { nome: 'Pessoas', icone: 'users', descricao: 'Pessoas e relações no centro do acompanhamento.' },
  etiquetas: { nome: 'Etiquetas', icone: 'tag', descricao: 'Consulte demandas, situações e protocolos.' },
  marcacoes: { nome: 'Marcações', icone: 'activity', descricao: 'Acompanhe exames e retornos encaminhados pelo gabinete.' },
  agenda: { nome: 'Agenda', icone: 'calendar', descricao: 'Compromissos e participações da sua equipe.' },
  lideres: { nome: 'Líderes', icone: 'shield', descricao: 'Lideranças vinculadas às pessoas cadastradas.' },
  eventos: { nome: 'Eventos', icone: 'flag', descricao: 'Eventos e participações do gabinete.' },
  equipe: { nome: 'Gestão de usuários', icone: 'users', descricao: 'Gerencie os acessos da equipe do gabinete.' },
}
