import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAcaoApi } from '../hooks/useGabinete'
import { CAPACIDADES_EVENTO, situacoesParticipacao, useParticipantesEvento, useRelatorioEvento } from '../hooks/useRelatorioEvento'
import type { AtividadeRelatorio, RelatorioEvento, StatusParticipante, TotaisEvento } from '../hooks/useRelatorioEvento'
import type { ContextoCadastro } from './Cadastros'
import { dataTexto, hora, rotulo } from './dados'
import type { SituacaoAtividade } from './dados'
import { Contatos } from './Contatos'
import { campos } from './formulario'
import { Campo, EstadoConsulta, Icone, Modal, Paginacao, RodapeModal, Vazio } from './interface'

const numero = new Intl.NumberFormat('pt-BR')
const porcentagem = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })
const estados = [
  { chave: 'pendentes', titulo: 'Aguardando confirmação', cor: 'pendente' },
  { chave: 'confirmados', titulo: 'Confirmados', cor: 'confirmado' },
  { chave: 'presentes', titulo: 'Presentes', cor: 'presente' },
  { chave: 'ausentes', titulo: 'Ausentes', cor: 'ausente' },
  { chave: 'cancelados', titulo: 'Cancelados ou recusados', cor: 'cancelado' },
] as const
const tomStatus: Record<StatusParticipante, string> = {
  INSCRITO: 'pendente', CONVIDADO: 'pendente', CONFIRMADO: 'confirmado', PRESENTE: 'presente',
  AUSENTE: 'ausente', RECUSADO: 'cancelado', CANCELADO: 'cancelado',
}
const situacaoAtividade: Record<SituacaoAtividade, string> = { FEITO: 'Realizada', NAO_PARTICIPOU: 'Não participou' }

export function PainelEvento({ id, contexto, voltar }: { id: string; contexto: ContextoCadastro; voltar: () => void }) {
  const consulta = useRelatorioEvento(id)
  const [configurarCapacidades, definirConfigurarCapacidades] = useState(false)
  const relatorio = consulta.data?.relatorioEvento
  const evento = relatorio?.evento
  const editavel = evento && contexto.podeGerir && !['CANCELADO', 'REALIZADO'].includes(evento.status)

  return <div className="evento-painel">
    <button type="button" className="btn evento-voltar" onClick={voltar}><Icone nome="chevron" />Voltar para eventos</button>
    <EstadoConsulta loading={consulta.loading && !relatorio} error={consulta.error} repetir={() => void consulta.refetch()} />
    {!consulta.loading && !consulta.error && !relatorio && <Vazio titulo="Evento não encontrado." />}
    {relatorio && evento && <>
      <header className="panel evento-cabecalho">
        <div className="evento-cabecalho-dados">
          <span className="status-pill">{rotulo(evento.status)}</span>
          <h1>{evento.titulo}</h1>
          <div className="evento-metadados">
            <span><Icone nome="calendar" />{dataTexto(evento.inicioEm)} às {hora(evento.inicioEm)}</span>
            {evento.fimEm && <span><Icone nome="clock" />Até {dataTexto(evento.fimEm)} às {hora(evento.fimEm)}</span>}
            {evento.local && <span><Icone nome="pin" />{evento.local}</span>}
          </div>
          {evento.descricao && <p>{evento.descricao}</p>}
        </div>
        {editavel && <button type="button" className="btn" onClick={() => contexto.abrir({ tipo: 'evento', id })}>Editar evento</button>}
      </header>
      <ResumoEvento totais={relatorio.totais} atividades={relatorio.atividades} />
      <ControleAtividades atividades={relatorio.atividades}
        editarCapacidades={editavel ? () => definirConfigurarCapacidades(true) : undefined} />
      <ListaParticipantes evento={evento} atividades={relatorio.atividades} contexto={contexto} permiteInscricoes={Boolean(editavel)} />
      {configurarCapacidades && editavel && <CapacidadesEvento eventoId={id}
        atividades={relatorio.atividades} contexto={contexto} fechar={() => definirConfigurarCapacidades(false)} />}
    </>}
  </div>
}

function ResumoEvento({ totais, atividades }: { totais: TotaisEvento; atividades: AtividadeRelatorio[] }) {
  const indicadores = [
    { chave: 'total', titulo: 'Total de inscrições', cor: 'total' } as const,
    ...estados.filter(({ chave }) => chave !== 'cancelados'),
  ]
  const ranking = [...atividades].sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt-BR'))
  const maximo = ranking[0]?.total || 1
  const fatias: string[] = []
  let limite = 0
  for (const { chave, cor } of estados) {
    if (!totais[chave]) continue
    const inicio = limite / totais.total * 100
    limite += totais[chave]
    fatias.push('var(--evento-' + cor + ') ' + inicio + '% ' + (limite / totais.total * 100) + '%')
  }

  return <>
    <dl className="evento-indicadores" aria-label="Indicadores do evento">
      {indicadores.map(({ chave, titulo, cor }) => <div className={'panel evento-indicador evento-tom-' + cor} key={chave}>
        <dt>{titulo}</dt><dd>{numero.format(totais[chave])}</dd>
      </div>)}
    </dl>
    <div className="evento-graficos">
      <section className="panel evento-grafico" aria-labelledby="evento-situacoes">
        <div className="panel-heading"><h2 id="evento-situacoes">Situação das participações</h2></div>
        <div className="evento-grafico-corpo">
          <div className="evento-rosca" aria-hidden="true"
            style={{ background: fatias.length ? 'conic-gradient(' + fatias.join(', ') + ')' : undefined }}>
            <div><strong>{numero.format(totais.total)}</strong><span>Inscrições</span></div>
          </div>
          <ul className="evento-legenda">
            {estados.map(({ chave, titulo, cor }) => <li className={'evento-tom-' + cor} key={chave}>
              <span className="evento-legenda-tom" aria-hidden="true" />
              <span>{titulo}</span>
              <strong>{numero.format(totais[chave])} <small>({porcentagem.format(totais.total ? totais[chave] / totais.total : 0)})</small></strong>
            </li>)}
          </ul>
        </div>
      </section>
      <section className="panel evento-grafico" aria-labelledby="evento-inscricoes-atividade">
        <div className="panel-heading"><h2 id="evento-inscricoes-atividade">Inscrições por atividade</h2></div>
        {ranking.length ? <ol className="evento-ranking">
          {ranking.map(item => <li key={item.id}>
            <span>{item.nome}</span>
            <span className="evento-ranking-fundo" aria-hidden="true"><i style={{ width: (item.total / maximo * 100) + '%' }} /></span>
            <strong>{numero.format(item.total)}</strong>
          </li>)}
        </ol> : <Vazio titulo="Nenhuma atividade cadastrada." />}
      </section>
    </div>
  </>
}

function Ocupacao({ ocupadas, capacidade }: { ocupadas: number; capacidade: number | null }) {
  if (capacidade === null) return <span className="evento-sem-dado">—</span>
  return <div className={'evento-capacidade' + (ocupadas > capacidade ? ' evento-capacidade-excedida' : '')}>
    <progress aria-hidden="true" value={Math.min(ocupadas, capacidade)} max={capacidade} />
    <span>{numero.format(ocupadas)} de {numero.format(capacidade)}</span>
    {ocupadas > capacidade && <span>Acima da capacidade</span>}
  </div>
}

const colunasAtividades = [
  ['total', 'Inscrições'], ['pendentes', 'Pendentes'], ['confirmados', 'Confirmados'], ['presentes', 'Presentes'],
  ['ausentes', 'Ausentes'], ['cancelados', 'Cancelados / recusados'],
] as const

function ControleAtividades({ atividades, editarCapacidades }: { atividades: AtividadeRelatorio[]; editarCapacidades?: () => void }) {
  const comCapacidade = atividades.filter(atividade => atividade.capacidade !== null)
  const capacidadeTotal = comCapacidade.reduce((total, item) => total + (item.capacidade ?? 0), 0)
  const ocupacaoTotal = comCapacidade.reduce((total, item) => total + item.confirmados + item.presentes, 0)
  return <section className="panel evento-controle" aria-labelledby="evento-controle">
    <div className="panel-heading">
      <div><h2 id="evento-controle">Controle por atividade</h2>
        {!!comCapacidade.length && <p>A ocupação soma confirmados e presentes nas atividades com capacidade definida.</p>}
      </div>
      {!!atividades.length && editarCapacidades && <button type="button" className="btn" onClick={editarCapacidades}>Definir capacidades</button>}
    </div>
    {atividades.length ? <div className="table-scroll evento-tabela-scroll" role="region" aria-label="Tabela por atividade" tabIndex={0}>
      <table className="evento-tabela evento-atividades-tabela">
        <thead><tr><th scope="col">Atividade</th>
          {colunasAtividades.map(([chave, titulo]) => <th scope="col" key={chave}>{titulo}</th>)}
          <th scope="col">Capacidade</th><th scope="col">Realizadas</th>
        </tr></thead>
        <tbody>{atividades.map(item => <tr key={item.id}>
          <th scope="row">{item.nome}</th>
          {colunasAtividades.map(([chave]) => <td key={chave}>{numero.format(item[chave])}</td>)}
          <td><Ocupacao ocupadas={item.confirmados + item.presentes} capacidade={item.capacidade} /></td>
          <td>{numero.format(item.feitos)}</td>
        </tr>)}</tbody>
        <tfoot><tr><th scope="row">Total por atividade</th>
          {colunasAtividades.map(([chave]) => <td key={chave}>{numero.format(atividades.reduce((total, item) => total + item[chave], 0))}</td>)}
          <td><Ocupacao ocupadas={ocupacaoTotal} capacidade={capacidadeTotal || null} /></td>
          <td>{numero.format(atividades.reduce((total, item) => total + item.feitos, 0))}</td>
        </tr></tfoot>
      </table>
    </div> : <Vazio titulo="Nenhuma atividade cadastrada." />}
  </section>
}

function CapacidadesEvento({ eventoId, atividades, contexto, fechar }: {
  eventoId: string; atividades: AtividadeRelatorio[]; contexto: ContextoCadastro; fechar: () => void
}) {
  const acao = useAcaoApi(contexto.aviso)
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const valores = campos(e.currentTarget)
    const alteracoes = atividades.flatMap(item => {
      const valor = valores['cap-' + item.id]
      const capacidade = valor ? Number(valor) : null
      return capacidade === item.capacidade ? [] : [{ atividadeId: item.id, capacidade }]
    })
    if (!alteracoes.length || await acao.executar(CAPACIDADES_EVENTO, { eventoId, atividades: alteracoes }, 'Capacidades atualizadas.')) fechar()
  }
  return <Modal titulo="Capacidade por atividade" legenda="EVENTOS" fechar={fechar} rodape={<RodapeModal formulario="form-modal-capacidades" fechar={fechar} salvar="Salvar capacidades" salvando={acao.salvando} />}>
    <form id="form-modal-capacidades" onSubmit={enviar}>
      <div className="modal-body">
        <p className="form-intro">Deixe em branco as atividades sem capacidade definida.</p>
        <div className="fields">{atividades.map(item => <Campo key={item.id} name={'cap-' + item.id} rotulo={item.nome}
          type="number" min={1} max={2147483647} step={1} defaultValue={item.capacidade ?? ''} placeholder="Sem capacidade definida" />)}</div>
      </div>
      {acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}

    </form>
  </Modal>
}

function ListaParticipantes({ evento, atividades, contexto, permiteInscricoes }: {
  evento: RelatorioEvento['evento']; atividades: AtividadeRelatorio[]; contexto: ContextoCadastro; permiteInscricoes: boolean
}) {
  const [pagina, definirPagina] = useState(0)
  const [filtros, definirFiltros] = useState<{ busca?: string; status?: StatusParticipante; atividadeId?: string }>({})
  const consulta = useParticipantesEvento(evento.id, pagina, filtros)
  return <section className="panel evento-participantes" aria-labelledby="evento-participantes">
    <div className="panel-heading">
      <h2 id="evento-participantes">Participantes</h2>
      {permiteInscricoes && <div className="evento-participacao-acoes">
        <button type="button" className="btn" onClick={() => contexto.abrir({ tipo: 'cadastroPessoa' })}><Icone nome="users" />Nova pessoa</button>
        <button type="button" className="btn primary" onClick={() => contexto.abrir({
          tipo: 'cadastroEtiqueta', natureza: 'PARTICIPACAO', evento,
        })}><Icone nome="plus" />Nova participação</button>
      </div>}
    </div>
    <form className="evento-participantes-filtros" aria-label="Filtros de participantes" onSubmit={e => {
      e.preventDefault()
      const dados = campos(e.currentTarget)
      definirPagina(0)
      definirFiltros({ busca: dados.busca || undefined, status: (dados.status || undefined) as StatusParticipante | undefined,
        atividadeId: dados.atividade || undefined })
    }}>
      <Campo name="busca" type="search" rotulo="Buscar participante" placeholder="Nome ou protocolo" />
      <label className="field">Situação<select name="status">
        <option value="">Todas as situações</option>
        {situacoesParticipacao.map(status => <option value={status} key={status}>{rotulo(status)}</option>)}
      </select></label>
      {!!atividades.length && <label className="field">Atividade<select name="atividade">
        <option value="">Todas as atividades</option>
        {atividades.map(item => <option value={item.id} key={item.id}>{item.nome}</option>)}
      </select></label>}
      <button className="btn" type="submit"><Icone nome="search" />Filtrar</button>
    </form>
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {!consulta.loading && !consulta.error && !consulta.itens.length && <Vazio titulo="Nenhum participante nesta seleção." />}
    {!!consulta.itens.length && <div className="table-scroll evento-tabela-scroll" role="region" aria-label="Tabela de participantes" tabIndex={0}>
      <table className="evento-tabela evento-participantes-tabela">
        <thead><tr><th scope="col" className="evento-participante-col">Pessoa</th><th scope="col" className="evento-matriz-col">Contatos</th>
          {atividades.map(item => <th scope="col" className="evento-matriz-col evento-matriz-atividade" key={item.id} title={item.nome}>{item.nome}</th>)}
          {!!atividades.length && <th scope="col" className="evento-resumo-movel">Atividades</th>}
          <th scope="col">Situação</th>
        </tr></thead>
        <tbody>{consulta.itens.map(participante => {
          const inscricoes = new Map(participante.atividades.map(item => [item.atividadeId, item.situacao]))
          const { telefone, telefoneSecundario } = participante.pessoa
          return <tr key={participante.id}>
            <th scope="row" className="evento-participante-col">
              <button type="button" className="table-link" onClick={() => contexto.abrir({ tipo: 'etiqueta', id: participante.etiquetaId })}>
                {participante.pessoa.nome}{' '}<small>{participante.protocolo}</small>
              </button>
              {(telefone || telefoneSecundario) && <div className="evento-resumo-movel">
                <Contatos telefone={telefone} telefoneSecundario={telefoneSecundario} />
              </div>}
            </th>
            <td className="evento-matriz-col"><Contatos telefone={telefone} telefoneSecundario={telefoneSecundario} /></td>
            {atividades.map(item => {
              const situacao = inscricoes.get(item.id)
              const titulo = situacao === undefined ? 'Sem inscrição' : situacao === null ? 'Inscrição registrada' : situacaoAtividade[situacao]
              return <td key={item.id} className="evento-matriz-col evento-matriz-atividade">
                <span className={'evento-matriz-marca' + (situacao === 'FEITO' ? ' realizada' : situacao === 'NAO_PARTICIPOU' ? ' ausente' : situacao === null ? ' inscrita' : '')}
                  title={titulo} aria-label={titulo} role="img">
                  {situacao === undefined ? '—' : <Icone nome={situacao === 'NAO_PARTICIPOU' ? 'x' : situacao === 'FEITO' ? 'check' : 'clock'} />}
                </span>
              </td>
            })}
            {!!atividades.length && <td className="evento-resumo-movel">
              {atividades.filter(item => inscricoes.has(item.id)).map(item => item.nome).join(', ') || '—'}
            </td>}
            <td><span className={'status-pill evento-status evento-tom-' + tomStatus[participante.status]}>{rotulo(participante.status)}</span></td>
          </tr>
        })}</tbody>
      </table>
    </div>}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={consulta.temMais} loading={consulta.loading} />
  </section>
}
