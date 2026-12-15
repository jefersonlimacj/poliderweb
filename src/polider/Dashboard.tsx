import { useState } from 'react'
import { useIndicadores, usePainel } from '../hooks/useGabinete'
import type { Periodo, Prioridade } from '../hooks/useGabinete'
import { compromisso, dataLocal, dataTexto, dia, diaRelativo, hora, localCompromisso, naturezas, rotulo, tipos, vencido } from './dados'
import type { Etiqueta } from './dados'
import { Avatar, Estado, EstadoConsulta, Icone, Vazio } from './interface'

import type { Aba, Filtro } from './navegacao'

export function LinhaPrioridade({ etiqueta: t, abrir }: { etiqueta: Etiqueta; abrir: (id: string) => void }) {
  const prazo = t.solicitacao?.prazoEm
  return <button className="priority-row" onClick={() => abrir(t.id)}><Avatar nome={t.pessoa.nome} />
    <div className="priority-main"><span className="priority-title">{naturezas[t.tipo].nome} · {t.protocolo}</span>
      <div className="priority-meta"><span>{t.pessoa.nome}</span></div></div>
    <div className="priority-end"><Estado etiqueta={t} />
      {prazo && <time>{(vencido(t) ? 'Venceu em ' : 'Até ') + dataTexto(prazo)}</time>}</div><Icone nome="chevron" />
  </button>
}

export function Dashboard({ navegar, abrir, aniversarios, agendaDisponivel }: {
  navegar: (aba: Aba, filtro?: Filtro) => void; abrir: (id: string) => void; aniversarios: () => void
  agendaDisponivel: boolean
}) {
  const [periodo, definirPeriodo] = useState<Periodo>('TODOS')
  const [prioridade, definirPrioridade] = useState<Prioridade>('ABERTAS')
  const [dataAgenda, definirDataAgenda] = useState(() => dia())
  const indicadores = useIndicadores(periodo)
  const painel = usePainel(prioridade, dataAgenda)
  const metricas = indicadores.data?.indicadoresGabinete
  const hoje = dia()
  const dias = Array.from({ length: 7 }, (_, i) => diaRelativo(i - ((dataLocal(hoje).getUTCDay() + 6) % 7)))
  const lista = painel.data?.prioridades ?? []
  const agenda = [...(painel.data?.agenda ?? [])].sort((a, b) => (compromisso(a) ?? '').localeCompare(compromisso(b) ?? ''))
  const aniversariantes = painel.data?.aniversariantesHoje ?? []
  const movimentos = painel.data?.movimentacoesRecentes ?? []
  const prioridades = [
    { id: 'ABERTAS', nome: 'Pendentes', total: metricas?.pendentes },
    { id: 'VENCIDAS', nome: 'Vencidas', total: metricas?.vencidas },
    { id: 'PARA_HOJE', nome: 'Para hoje', total: metricas?.paraHoje },
  ] as const
  const legenda = tipos.map(tipo => ({ ...naturezas[tipo], total: metricas?.porNatureza.find(n => n.tipo === tipo)?.total ?? 0 }))
  const total = legenda.reduce((soma, item) => soma + item.total, 0)
  let acumulado = 0
  const cores = legenda.map(item => {
    const anterior = acumulado
    acumulado += total ? item.total / total * 100 : 0
    return item.cor + ' ' + anterior + '% ' + acumulado + '%'
  })
  return <>
    <EstadoConsulta loading={indicadores.loading && !metricas} error={indicadores.error} repetir={() => void indicadores.refetch()} />
    <EstadoConsulta loading={painel.loading && !painel.data} error={painel.error} repetir={() => void painel.refetch()} />
    {aniversariantes.length > 0 && <button className="birthday-card" onClick={aniversarios}>
      <span className="birthday-icon" aria-hidden="true">🎂</span><span className="birthday-copy"><strong>Aniversariantes do dia</strong>
        <small>{aniversariantes.slice(0, 3).map(p => p.nome).join(', ')}</small></span><span className="birthday-count">{aniversariantes.length}</span><span className="birthday-action">Ver lista</span></button>}
    <div className="section-caption"><h2>Seu trabalho em perspectiva</h2><label className="period-control">Período
      <select value={periodo} onChange={e => definirPeriodo(e.target.value as Periodo)} aria-label="Período dos indicadores">
        <option value="MES">Este mês</option><option value="ULTIMOS_7_DIAS">Últimos 7 dias</option><option value="TODOS">Todo o período</option>
      </select></label></div>
    <section className="metrics" aria-label="Indicadores">
      <button className="metric" onClick={() => navegar('pessoas')}><div className="metric-label">Pessoas cadastradas<span className="metric-icon green"><Icone nome="users" /></span></div>
        <strong>{metricas?.pessoas ?? '—'}</strong><div className="metric-foot">Cadastros no período</div></button>
      <button className="metric" onClick={() => navegar('etiquetas', 'pending')}><div className="metric-label">Etiquetas em aberto<span className="metric-icon blue"><Icone nome="tag" /></span></div>
        <strong>{metricas?.etiquetasAbertas ?? '—'}</strong><div className="metric-foot">Casos em acompanhamento</div></button>
      <button className="metric" onClick={() => navegar('etiquetas', 'late')}><div className="metric-label">Precisam de atenção<span className="metric-icon orange"><Icone nome="clock" /></span></div>
        <strong>{metricas?.etiquetasVencidas ?? '—'}</strong><div className="metric-foot"><span className="orange-text">Prazos vencidos</span><span>no período</span></div></button>
      <button className="metric" onClick={() => navegar('etiquetas', 'done')}><div className="metric-label">Acompanhamentos concluídos<span className="metric-icon purple"><Icone nome="check" /></span></div>
        <strong>{metricas?.etiquetasConcluidas ?? '—'}</strong><div className="metric-foot"><span className="purple-text">{metricas?.pessoasComConclusoes ?? '—'} pessoas com casos concluídos</span></div></button>
    </section>
    <div className="middle-grid">
      <section className="panel priorities" id="prioridades">
        <div className="panel-heading"><div><div className="title-line"><h2>Na sua atenção</h2><span className="count">{prioridades.find(f => f.id === prioridade)?.total ?? '—'}</span></div><p>Demandas que precisam de um próximo passo.</p></div>
          <button className="text-button" onClick={() => navegar('etiquetas')}>Ver etiquetas</button></div>
        <div className="priority-tabs" role="group" aria-label="Filtrar prioridades">{prioridades.map(f => <button key={f.id} className={prioridade === f.id ? 'selected' : ''}
          onClick={() => definirPrioridade(f.id)}>{f.nome} <span>{f.total ?? '—'}</span></button>)}</div>
        <div className="priority-list">{lista.length ? lista.map(t => <LinhaPrioridade key={t.id} etiqueta={t} abrir={abrir} />) :
          painel.data && <Vazio titulo="Nenhuma etiqueta nesta seleção." />}</div>
        <div className="panel-footer"><Icone nome="shield" /> As movimentações ficam no histórico da etiqueta.</div>
      </section>
      <section className="panel agenda-panel">
        <div className="panel-heading"><div><h2>Sua agenda</h2><p>{dataTexto(dataAgenda, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div><span className="metric-icon green"><Icone nome="calendar" /></span></div>
        <div className="week-strip">{dias.map((data, i) => <button key={data} className={'day ' + (data === dataAgenda ? 'active ' : '') + (data === hoje ? 'today' : '')}
          aria-label={dataTexto(data, { weekday: 'long', day: 'numeric', month: 'long' })} aria-pressed={data === dataAgenda} onClick={() => definirDataAgenda(data)}>
          <span>{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][i]}</span><b>{Number(data.slice(-2))}</b></button>)}</div>
        <div className="agenda-list">{agenda.length ? agenda.slice(0, 3).map(t => <article key={t.id} className="appointment">
          <time>{hora(compromisso(t))}</time><div className="appointment-body"><button onClick={() => abrir(t.id)}><h3>{naturezas[t.tipo].nome} · {t.protocolo}</h3><p><Icone nome="pin" />{localCompromisso(t) || 'Local a definir'}</p></button></div>
        </article>) : painel.data && <Vazio titulo="Agenda livre neste dia." />}</div>
        {agendaDisponivel && <button className="agenda-bottom" onClick={() => navegar('agenda')}>Ver agenda completa</button>}
      </section>
    </div>
    <div className="bottom-grid">
      <section className="panel movement-panel"><div className="panel-heading"><div><h2>Movimentações recentes</h2><p>O trabalho da equipe, passo a passo.</p></div><Icone nome="activity" classe="muted-icon" /></div>
        <div className="activity-list">{movimentos.length ? movimentos.map(a => <div key={a.id} className="activity">
          <span className="activity-icon"><Icone nome="activity" /></span><div className="activity-content">
            <button className="table-link" onClick={() => abrir(a.etiquetaId)}>{naturezas[a.tipo].nome} · {a.protocolo}</button>
            <small>{[a.autor, rotulo(a.statusNovo || a.movimentacao)].filter(Boolean).join(' · ')}</small></div>
          <time>{dia(new Date(a.criadoEm)) === hoje ? hora(a.criadoEm) : dataTexto(a.criadoEm)}</time></div>) :
          painel.data && <Vazio titulo="Nenhuma movimentação por enquanto." />}</div>
      </section>
      <section className="panel overview-panel"><div className="panel-heading"><div><h2>Por natureza</h2><p>Etiquetas cadastradas no período.</p></div><Icone nome="tag" classe="muted-icon" /></div>
        <div className="nature-layout"><div className="donut" style={{ background: total ? 'conic-gradient(' + cores.join(',') + ')' : 'var(--line)' }}>
          <div><strong>{metricas ? total : '—'}</strong><span>etiquetas</span></div></div>
          <div className="nature-legend">{legenda.map(item => <div className="legend-row" key={item.nome}><i style={{ background: item.cor }} /><span>{item.nome}</span><strong>{metricas ? item.total : '—'}</strong></div>)}</div></div>
      </section>
    </div>
  </>
}
