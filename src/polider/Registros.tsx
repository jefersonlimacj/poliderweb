import { useEffect, useState } from 'react'
import { useApolloClient } from '@apollo/client/react'
import { useNavigate } from 'react-router-dom'
import { useAcaoApi, useFila, useFlags, usePagina, tamanhoPagina } from '../hooks/useGabinete'
import { ALTERAR_MEMBRO, EQUIPE, ETIQUETAS, EVENTOS, LIDERANCAS, PESSOAS } from '../hooks/operacoesGabinete'
import { chaveSessao, lerSessao } from '../services/apollo'
import type { ContextoCadastro } from './Cadastros'
import type { Aba, Filtro } from './navegacao'
import { Contatos } from './Contatos'
import { FlagsPessoa, FlagsPessoaNaLinha } from './FlagsPessoa'
import { FiltrosEtiquetas, type FiltrosDeEtiquetas } from './FiltrosEtiquetas'
import { compromisso, dataTexto, hora, naturezas, papeis, rotulo } from './dados'
import type { Etiqueta, Evento, Identidade, Lideranca, Membro, Pessoa } from './dados'
import { Avatar, Estado, EstadoConsulta, Icone, Paginacao, Tabela, Vazio } from './interface'
import { SeletorPessoa } from './SeletorPessoa'
import { TransferenciaPessoas } from './TransferenciaPessoas'

const opcoesFiltro: Record<Filtro, string> = { all: 'Todas', pending: 'Em aberto', late: 'Vencidas', done: 'Concluídas', today: 'Hoje', upcoming: 'Próximos', queue: 'Fila de hoje' }
const filtroEtiquetas: Partial<Record<Filtro, string>> = { pending: 'ABERTAS', late: 'VENCIDAS', done: 'CONCLUIDAS', today: 'PARA_HOJE' }
const filtroAgenda: Partial<Record<Filtro, string>> = { all: 'AGENDA', today: 'AGENDA_HOJE', upcoming: 'AGENDA_PROXIMA' }

export function Registros({ contexto: c, aba, filtro, mudarFiltro, atendimento }: {
  contexto: ContextoCadastro; aba: Exclude<Aba, 'marcacoes'>; filtro: Filtro; mudarFiltro: (filtro: Filtro) => void; atendimento: boolean
}) {
  const [texto, definirTexto] = useState('')
  const [busca, definirBusca] = useState('')
  const [pessoaSelecionada, definirPessoa] = useState<Identidade | null>(null)
  const [flag, definirFlag] = useState('')
  const [pagina, definirPagina] = useState(0)
  const [filtrosDetalhados, definirFiltrosDetalhados] = useState<FiltrosDeEtiquetas>({})
  const navegar = useNavigate()
  const apollo = useApolloClient()
  const { abrir } = c
  useEffect(() => {
    if (aba === 'etiquetas') return
    const id = setTimeout(() => { definirBusca(texto.trim()); definirPagina(0) }, 250)
    return () => clearTimeout(id)
  }, [aba, texto])
  const naFila = aba === 'etiquetas' && filtro === 'queue' && atendimento
  const mostraEtiquetas = aba === 'etiquetas' || aba === 'agenda'
  const filtros: Filtro[] = aba === 'agenda' ? ['all', 'today', 'upcoming'] : ['all', 'pending', 'late', 'done', ...(atendimento ? ['queue' as const] : [])]
  const pesquisar = { busca: busca || undefined }
  const permiteLiderancas = c.gabinete.plano.permiteLiderancas
  const filtrosConsulta = {
    tipo: filtrosDetalhados.tipo || undefined,
    criadaDe: filtrosDetalhados.criadaDe || undefined,
    criadaAte: filtrosDetalhados.criadaAte || undefined,
    pessoaId: filtrosDetalhados.pessoa?.id,
    responsavelId: filtrosDetalhados.responsavel?.id,
    status: filtrosDetalhados.status || undefined,
    bairro: filtrosDetalhados.bairro || undefined,
    liderancaId: permiteLiderancas ? filtrosDetalhados.lideranca?.id : undefined,
  }
  const selecaoEtiquetas = aba === 'etiquetas' && Object.values(filtrosConsulta).some(Boolean) ? filtrosConsulta : undefined
  const pessoas = usePagina<Pessoa & { totalEtiquetas: number }>(PESSOAS, pagina,
    { pessoaId: pessoaSelecionada?.id, flagId: flag && flag !== 'sem' ? flag : undefined, semFlag: flag === 'sem' }, aba === 'pessoas')
  const etiquetas = usePagina<Etiqueta>(ETIQUETAS, pagina, {
    busca: (aba === 'etiquetas' ? filtrosDetalhados.busca : busca) || undefined,
    filtro: (aba === 'agenda' ? filtroAgenda : filtroEtiquetas)[filtro], filtros: selecaoEtiquetas,
  }, mostraEtiquetas && !naFila)
  const fila = useFila(pagina, naFila, selecaoEtiquetas)
  const lideres = usePagina<Lideranca>(LIDERANCAS, pagina, pesquisar, aba === 'lideres')
  const eventos = usePagina<Evento>(EVENTOS, pagina, pesquisar, aba === 'eventos')
  const equipe = usePagina<Membro>(EQUIPE, pagina, {}, aba === 'equipe')
  const flags = useFlags(aba === 'pessoas')
  const acao = useAcaoApi(c.aviso)
  const consultas = { pessoas, etiquetas, agenda: etiquetas, lideres, eventos, equipe, dashboard: etiquetas }
  const consulta = naFila ? fila : consultas[aba]
  const filaDados = fila.data?.filaAtendimentoHoje
  const itens = naFila ? filaDados?.atendimentos ?? [] : etiquetas.itens
  const temMais = naFila ? (filaDados?.total ?? 0) > (pagina + 1) * tamanhoPagina : consultas[aba].temMais
  const titulos = { dashboard: '', pessoas: 'Pessoas cadastradas', etiquetas: 'Acompanhamentos', agenda: 'Compromissos da equipe',
    lideres: 'Lideranças cadastradas', eventos: 'Eventos cadastrados', equipe: 'Gestão de usuários' }
  const vazio = (titulo: string) => !consulta.loading && !consulta.error && <Vazio titulo={titulo} />
  const atalhos = mostraEtiquetas && filtros.map(f => <button type="button" key={f}
    className={'filter-chip' + (filtro === f ? ' active' : '')} aria-pressed={filtro === f}
    onClick={() => { definirPagina(0); mudarFiltro(f) }}>{aba === 'agenda' && f === 'all' ? 'Todos' : opcoesFiltro[f]}</button>)
  function abrirPainel() {
    const destino = '/sistema/painel-fila'
    const sessao = lerSessao()
    if (sessao?.tipo === 'equipe') {
      const aba = window.open('', '_blank')
      if (aba) {
        try {
          // A aba vazia tem a mesma origem. Grave a sessão antes de carregar o painel.
          aba.sessionStorage.setItem(chaveSessao, JSON.stringify(sessao))
          aba.opener = null
          aba.location.replace(new URL(destino, window.location.origin).href)
          return
        } catch {
          aba.close()
        }
      }
    }
    navegar(destino)
  }
  return <section className={'panel list-view' + (aba === 'pessoas' ? ' pessoas-painel' : aba === 'etiquetas' ? ' etiquetas-painel' : '')}>
    <div className="panel-heading"><div><h2>{titulos[aba]}</h2></div>
      {aba === 'pessoas' && <SeletorPessoa valor={pessoaSelecionada} opcaoVazia="Todas as pessoas"
        escolher={item => { definirPessoa(item); definirPagina(0) }} />}
      {aba !== 'etiquetas' && aba !== 'equipe' && aba !== 'pessoas' && <label className="search"><Icone nome="search" /><input type="search" placeholder="Pesquisar registros"
        aria-label="Pesquisar registros" value={texto} onChange={e => definirTexto(e.target.value)} /></label>}</div>
    {aba !== 'etiquetas' && <div className="list-filters">
      {aba === 'pessoas' && <>{c.membro.papel === 'LIDER' && <>
        <button className="btn primary" onClick={() => abrir({ tipo: 'flags' })}>Flags</button>
        <button className="btn" onClick={() => abrir({ tipo: 'camposPessoa' })}>Campos obrigatórios</button>
      </>}
        <label className="person-tag-filter">Filtrar por Flag <select value={flag} onChange={e => { definirFlag(e.target.value); definirPagina(0) }}>
          <option value="">Todas</option><option value="sem">Sem Flag</option>{flags.data?.flagsPessoa.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}</select></label></>}
      {aba === 'pessoas' && (c.membro.papel === 'LIDER' || c.membro.papel === 'COORDENADOR') &&
        <TransferenciaPessoas permiteLiderancas={c.gabinete.plano.permiteLiderancas}
          exigeLideranca={c.gabinete.camposObrigatoriosPessoa?.includes('liderancaId') ?? false} aoImportar={quantidade => {
          definirPagina(0)
          c.aviso(`${quantidade} cadastro(s) processado(s).`)
          void pessoas.refetch({ offset: 0 }).catch(() => c.aviso('Importação concluída. Atualize a lista de Pessoas.'))
          void apollo.refetchQueries({ include: ['MapaDePessoas'] }).catch(() => {})
        }} />}
      {atalhos}
      {aba === 'lideres' && <button className="btn primary" onClick={() => abrir({ tipo: 'lideranca' })}>Nova liderança</button>}
      {aba === 'eventos' && <button className="btn primary" onClick={() => abrir({ tipo: 'evento' })}>Novo evento</button>}
      {aba === 'equipe' && c.membro.papel === 'LIDER' && <button className="btn primary" onClick={() => abrir({ tipo: 'membro' })}>Novo usuário</button>}
    </div>}
    {aba === 'etiquetas' && <FiltrosEtiquetas mostrarBusca={!naFila} permiteLiderancas={permiteLiderancas} atalhos={atalhos} aplicar={selecionados => {
      definirFiltrosDetalhados(selecionados)
      definirPagina(0)
    }} />}
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error ?? flags.error}
      repetir={() => void (consulta.error ? consulta.refetch() : flags.refetch())} />
    {acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    {aba === 'pessoas' && (pessoas.itens.length ? <Tabela colunas={['Pessoa', 'Bairro', 'Flags', 'Etiquetas', 'Contatos']}>
      {pessoas.itens.map(p => <tr key={p.id}><td><button className="table-link person-cell" onClick={() => abrir({ tipo: 'pessoa', id: p.id })}>
        <Avatar nome={p.nome} />{p.nome}{p.cpfPendente && <small>CPF pendente</small>}{!p.ativo && <small>Inativo</small>}</button></td><td>{p.bairro || '—'}</td>
        <td>{c.podeGerir
          ? <FlagsPessoaNaLinha pessoa={p} disponiveis={flags.data?.flagsPessoa} aviso={c.aviso} />
          : p.flags.length ? <FlagsPessoa flags={p.flags} /> : '—'}</td>
        <td>{p.totalEtiquetas}</td><td><Contatos telefone={p.telefone} telefoneSecundario={p.telefoneSecundario} email={p.email} /></td></tr>)}
    </Tabela> : vazio('Nenhuma pessoa encontrada.'))}
    {mostraEtiquetas && <>
      {naFila && <div className="list-filters fila-acoes"><span>Vez atual: <strong>{filaDados?.vezAtual?.pessoa.nome || 'Aguardando chamada'}</strong></span>
        <button type="button" onClick={abrirPainel} className="btn">Abrir painel de chamada</button></div>}
      {itens.length ? <Tabela colunas={naFila ? ['Ordem', 'Atendimento', 'Pessoa', 'Chegada', 'Situação'] : ['Etiqueta', 'Pessoa', 'Situação', 'Prazo / data']}>
        {itens.map((t, i) => <tr key={t.id}>{naFila && <td>{filaDados?.posicoes[i]}{t.id === filaDados?.vezAtual?.id && ' · Vez atual'}</td>}
          <td><button className="table-link" onClick={() => abrir({ tipo: 'etiqueta', id: t.id })}>{naturezas[t.tipo].nome}<small>Protocolo {t.protocolo}</small></button></td>
          <td>{t.pessoa.nome}</td>
          {naFila && <td>{hora(t.atendimento?.entradaEm)}</td>}
          <td><div className="etiqueta-situacao"><Estado etiqueta={t} />
            {t.tipo === 'ATENDIMENTO' && t.atendimento?.validadoEm && <span className="status-pill success">Validado</span>}
          </div></td>
          {!naFila && <td>{dataTexto(compromisso(t) || t.solicitacao?.prazoEm) || '—'}
            {compromisso(t) && ' · ' + hora(compromisso(t))}</td>}
        </tr>)}</Tabela> : vazio(naFila && !selecaoEtiquetas ? 'Fila de hoje vazia.' : 'Nenhuma etiqueta nesta seleção.')}
    </>}
    {aba === 'lideres' && (lideres.itens.length ? <Tabela colunas={['Nome', 'Contatos', 'Pessoas vinculadas']}>{lideres.itens.map(l => <tr key={l.id}>
      <td><button className="table-link" onClick={() => abrir({ tipo: 'lideranca', atual: l })}>{l.nome}</button></td>
      <td><Contatos telefone={l.telefone} telefoneSecundario={l.telefoneSecundario} email={l.email} /></td><td>{l.totalPessoas}</td></tr>)}</Tabela> : vazio('Nenhuma liderança encontrada.'))}
    {aba === 'eventos' && (eventos.itens.length ? <Tabela colunas={['Evento', 'Início', 'Atividades', 'Situação', 'Ações']}>{eventos.itens.map(e => <tr key={e.id}>
      <td><button className="table-link" onClick={() => c.abrirEvento(e.id)}>{e.titulo}</button></td>
      <td>{dataTexto(e.inicioEm)} · {hora(e.inicioEm)}</td><td>{e.atividades.length}</td><td>{rotulo(e.status)}</td>
      <td>{!['REALIZADO','CANCELADO'].includes(e.status) && <button className="btn" onClick={() => abrir({ tipo: 'evento', id: e.id })}>Editar</button>}</td>
    </tr>)}</Tabela> : vazio('Nenhum evento encontrado.'))}
    {aba === 'equipe' && (equipe.itens.length ? <Tabela colunas={['Usuário', 'Papel', 'Acesso', 'Ações']}>{equipe.itens.map(m => <tr key={m.id}>
      <td><div className="person-cell"><Avatar nome={m.nome} /><span>{m.nome}<small>{m.email}</small></span></div></td><td>{papeis[m.papel]}</td>
      <td>{m.ativo ? 'Ativo' : 'Inativo'}</td><td>{c.membro.papel === 'LIDER' &&
        <button className="btn" onClick={() => abrir({ tipo: 'membro', atual: m })}>Editar</button>}{' '}
        {m.id !== c.membro.id && c.membro.papel === 'LIDER' &&
        <button className="btn" disabled={acao.salvando} onClick={() => void acao.executar(ALTERAR_MEMBRO, { id: m.id, input: { ativo: !m.ativo } },
          m.ativo ? 'Acesso desativado.' : 'Acesso ativado.')}>{m.ativo ? 'Desativar' : 'Ativar'}</button>}</td></tr>)}</Tabela> : vazio('Nenhum usuário encontrado.'))}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={temMais} loading={consulta.loading} />
  </section>
}
