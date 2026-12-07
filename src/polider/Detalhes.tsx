import { useState } from 'react'
import { campos } from './formulario'
import type { ReactNode } from 'react'
import { RotuloCampo } from '../componentes/RotuloCampo'
import { atributosNovaSenha } from '../componentes/atributosNovaSenha'
import { useAcaoApi, useAcessoPessoa, useEtiqueta, useFila, useFlags, usePagina, usePessoa } from '../hooks/useGabinete'
import {
  ALTERAR_ACESSO, ALTERAR_SENHA, ALTERAR_STATUS, ANIVERSARIOS, ANOTACAO, ATRIBUIR, ATUALIZAR_ATIVIDADES_PARTICIPACAO,
  ATUALIZAR_SOLICITACAO, CONFIGURAR_ACESSO, EQUIPE,
  ETIQUETAS, OBSERVACAO, PRESENCA_ATIVIDADE, REAGENDAR, RESULTADO_ATENDIMENTO,
} from '../hooks/operacoesGabinete'
import { compromisso, dadosPessoa, dataFormulario, dataTexto, encerrado, hora, localCompromisso, naturezas, papeis, paraApi, rotulo, rotulosContato, statusEtiqueta } from './dados'
import type { Etiqueta, EtiquetaDetalhada, Identidade, Membro } from './dados'
import { CadastroEntidade, CadastroEtiqueta, CadastroPessoa, EscolhaAtividadesEvento } from './Cadastros'
import type { ContextoCadastro, Janela } from './Cadastros'
import { LinhaPrioridade } from './Dashboard'
import { CamposPessoa } from './CamposPessoa'
import { EscolherRegistro } from './EscolherRegistro'
import { FlagsPessoa } from './FlagsPessoa'
import { CadastroMarcacao } from './Marcacoes'
import { Avatar, Campo, Estado, EstadoConsulta, Icone, Modal, Paginacao, RodapeModal, Vazio } from './interface'

function GradeDetalhes({ linhas }: { linhas: [string, ReactNode][] }) {
  return <dl className="detail-grid">{linhas.map(([rotuloCampo, valor]) => <div key={rotuloCampo}><dt>{rotuloCampo}</dt><dd>{valor || 'Não informado'}</dd></div>)}</dl>
}
function EtiquetasRelacionadas({ contexto: c, filtros }: { contexto: ContextoCadastro; filtros: { pessoaId: string } }) {
  const [pagina, definirPagina] = useState(0)
  const consulta = usePagina<Etiqueta>(ETIQUETAS, pagina, filtros)
  return <>
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {consulta.itens.map(t => <LinhaPrioridade key={t.id} etiqueta={t} abrir={id => c.abrir({ tipo: 'etiqueta', id })} />)}
    {!consulta.loading && !consulta.error && !consulta.itens.length && <Vazio titulo="Nenhuma etiqueta nesta seleção." />}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={consulta.temMais} loading={consulta.loading} />
  </>
}
function DetalhePessoa({ id, contexto: c }: { id: string; contexto: ContextoCadastro }) {
  const consulta = usePessoa(id)
  const p = consulta.data?.pessoa
  if (!p) return <Modal titulo="Pessoa" fechar={c.fechar}><EstadoConsulta loading={consulta.loading}
    error={consulta.error || (!consulta.loading ? new Error('Pessoa não encontrada.') : undefined)} repetir={() => void consulta.refetch()} /></Modal>
  const linhas: [string, string | null][] = dadosPessoa.slice(1).map(([nome, titulo]) => [titulo,
    nome === 'dataNascimento' ? dataTexto(p.dataNascimento?.slice(0, 10), { dateStyle: 'short' }) : p[nome]])
  if (c.gabinete.plano.permiteLiderancas) linhas.unshift(['Liderança', p.lideranca?.nome ?? null])
  return <Modal titulo={p.nome} legenda="PESSOA" classe="detalhe-pessoa-modal" fechar={c.fechar}><div className="modal-body">
    <FlagsPessoa flags={p.flags} /><GradeDetalhes linhas={linhas} />
    <section className="detail-history"><h3>Etiquetas da pessoa</h3><EtiquetasRelacionadas contexto={c} filtros={{ pessoaId: p.id }} /></section>
  </div><div className="modal-footer"><button className="btn" onClick={c.fechar}>Fechar</button>
    {c.podeGerir && p.ativo && <button className="btn" onClick={() => c.abrir({ tipo: 'acessoPessoa', id: p.id })}>Acesso ao app</button>}
    <button className="btn" onClick={() => c.abrir({ tipo: 'cadastroPessoa', id: p.id })}>Editar pessoa</button>
    {p.ativo && <button className="btn primary" onClick={() => c.abrir({ tipo: 'cadastroEtiqueta', pessoaId: p.id })}><Icone nome="plus" />Nova etiqueta</button>}
  </div></Modal>
}
function AcessoPessoa({ id, contexto: c }: { id: string; contexto: ContextoCadastro }) {
  const consulta = useAcessoPessoa(id)
  const acesso = consulta.data?.acessoPessoa
  const acao = useAcaoApi(c.aviso)
  return <Modal titulo="Acesso da pessoa" fechar={c.fechar}>
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {consulta.data && <form onSubmit={async e => {
      e.preventDefault()
      const form = e.currentTarget, dados = new FormData(form)
      if (await acao.executar(CONFIGURAR_ACESSO, { id, login: String(dados.get('login')).trim(), senha: dados.get('senha') }, 'Credenciais cadastradas.')) form.reset()
    }}><div className="modal-body fields">
      <Campo name="login" rotulo="Login" defaultValue={acesso?.login} required />
      <Campo name="senha" rotulo="Senha inicial" type="password" {...atributosNovaSenha} required />
      {acesso && <div className="full"><p>Acesso {acesso.ativo ? 'ativo' : 'inativo'}</p>
        <button type="button" className="btn" disabled={acao.salvando} onClick={() =>
          void acao.executar(ALTERAR_ACESSO, { id, ativo: !acesso.ativo }, 'Acesso atualizado.')}>{acesso.ativo ? 'Desativar' : 'Ativar'}</button></div>}
    </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
      <RodapeModal fechar={c.fechar} salvar="Salvar credenciais" salvando={acao.salvando} /></form>}
  </Modal>
}
function DetalheEtiqueta({ id, contexto: c }: { id: string; contexto: ContextoCadastro }) {
  const consulta = useEtiqueta(id)
  const t = consulta.data?.etiqueta
  if (!t) return <Modal titulo="Etiqueta" fechar={c.fechar}><EstadoConsulta loading={consulta.loading}
    error={consulta.error || (!consulta.loading ? new Error('Etiqueta não encontrada.') : undefined)} repetir={() => void consulta.refetch()} /></Modal>
  return <Acompanhamento etiqueta={t} contexto={c} />
}
function Acompanhamento({ etiqueta: t, contexto: c }: { etiqueta: EtiquetaDetalhada; contexto: ContextoCadastro }) {
  const acao = useAcaoApi(c.aviso)
  const participante = usePessoa(t.participacao ? t.pessoa.id : undefined)
  const pessoa = t.participacao && participante.data?.pessoa?.id === t.pessoa.id ? participante.data.pessoa : null
  const planoAtendimento = c.gabinete.plano.limiteAtendimentosMensais !== 0
  const fila = useFila(0, t.tipo === 'ATENDIMENTO' && planoAtendimento && !encerrado(t))
  const [responsavel, definirResponsavel] = useState(t.responsavelId ?? '')
  const [editandoAtividades, definirEditarAtividades] = useState(false)
  const atual = statusEtiqueta(t)
  const etapas = naturezas[t.tipo].etapas
  const proxima = atual === 'CONVIDADO' ? 'CONFIRMADO' : etapas.indexOf(atual ?? '') >= 0 ? etapas[etapas.indexOf(atual ?? '') + 1] : undefined
  const evento = t.participacao?.evento
  const atividades = t.participacao?.atividades ?? []
  const podeAlterar = c.podeGerir || t.responsavelId === c.membro.id || t.criadoPorId === c.membro.id
  const podeCheckIn = c.podeGerir && c.gabinete.plano.permiteEventos && evento?.status !== 'CANCELADO'
  const inscricaoAtiva = t.participacao !== null && podeCheckIn && ['INSCRITO', 'CONVIDADO', 'CONFIRMADO'].includes(atual ?? '')
  const podeEditarAtividades = inscricaoAtiva && evento?.status !== 'REALIZADO' && Boolean(evento?.atividades?.length)
  const exibeEdicao = editandoAtividades && podeEditarAtividades
  const vez = t.tipo !== 'ATENDIMENTO' || fila.data?.filaAtendimentoHoje.vezAtual?.id === t.id
  const podeAvancar = podeAlterar && vez && !encerrado(t) && (proxima !== 'PRESENTE' ||
    (podeCheckIn && (!evento?.permiteMultiplasAtividades || atividades.every(a => a.situacao))))
  const sucessoras = c.naturezasDisponiveis.filter(n => n === 'SOLICITACAO' || n === 'PARTICIPACAO')
  const podeGerarMarcacao = c.gabinete.plano.permiteMarcacoes && t.tipo === 'ATENDIMENTO' && !!t.atendimento && podeAlterar
  const podeGerarEtiquetas = ['ATENDIDO', 'REALIZADO'].includes(atual ?? '') && sucessoras.length > 0
  const inicio = compromisso(t)
  const detalhes: [string, ReactNode][] = [
    ['Protocolo', t.protocolo], ['Pessoa', <button className="table-link" onClick={() => c.abrir({ tipo: 'pessoa', id: t.pessoa.id })}>{t.pessoa.nome}</button>],
  ]
  if (t.solicitacao?.prazoEm) detalhes.push(['Prazo de resposta', dataTexto(t.solicitacao.prazoEm)])
  if (inicio) detalhes.push(['Compromisso', dataTexto(inicio) + ' · ' + hora(inicio)])
  if (localCompromisso(t)) detalhes.push(['Local', localCompromisso(t)])
  if (evento) detalhes.push(['Evento', c.podeGerir && c.gabinete.plano.permiteEventos
    ? <button type="button" className="table-link" onClick={() => c.abrirEvento(evento.id)}>{evento.titulo}</button> : evento.titulo])
  if (pessoa) {
    detalhes.push([rotulosContato.telefone, pessoa.telefone], [rotulosContato.telefoneSecundario, pessoa.telefoneSecundario],
      ['CPF', pessoa.cpf], ['Nº SUS', pessoa.numeroSus], ['Data de nascimento', dataTexto(pessoa.dataNascimento?.slice(0, 10))])
    if (c.gabinete.plano.permiteLiderancas) detalhes.push(['Liderança', pessoa.lideranca?.nome])
  }
  return <Modal titulo={naturezas[t.tipo].nome} legenda="ACOMPANHAMENTO" fechar={c.fechar}>
    <div className="modal-body"><h3 className="detail-title">{t.titulo}</h3><Estado etiqueta={t} /><GradeDetalhes linhas={detalhes} />
      {t.descricao && <p className="detail-summary">{t.descricao}</p>}
      {c.podeGerir && <form className="detail-history" onSubmit={e => {
        e.preventDefault()
        void acao.executar(ATRIBUIR, { id: t.id, responsavel }, 'Responsável atualizado.')
      }}><EscolherRegistro<Membro> consulta={EQUIPE} name="responsavel" rotulo="Responsável" valor={responsavel} escolher={definirResponsavel}
        inicial={responsavel === c.membro.id ? c.membro : null} pesquisavel={false} filtrar={m => m.ativo} required />
        <button className="btn" disabled={acao.salvando || responsavel === t.responsavelId}>Atribuir responsável</button></form>}
      {t.agendamento && c.podeGerir && c.gabinete.plano.permiteAgenda && !encerrado(t) && <form className="detail-history fields" onSubmit={e => {
        e.preventDefault()
        const v = campos(e.currentTarget)
        void acao.executar(REAGENDAR, { id: t.id, inicio: paraApi(v.inicio), fim: paraApi(v.fim), local: v.local || null }, 'Compromisso atualizado.')
      }}><Campo name="inicio" rotulo="Data e hora" type="datetime-local" defaultValue={dataFormulario(t.agendamento.inicioEm)} required />
        <Campo name="fim" rotulo="Término" type="datetime-local" defaultValue={dataFormulario(t.agendamento.fimEm)} />
        <Campo name="local" rotulo="Local" defaultValue={t.agendamento.local ?? undefined} maxLength={255} />
        <button className="btn" disabled={acao.salvando}>Salvar data e local</button></form>}
      {t.solicitacao && podeAlterar && !encerrado(t) && <form className="detail-history fields" onSubmit={e => {
        e.preventDefault()
        const v = campos(e.currentTarget)
        void acao.executar(ATUALIZAR_SOLICITACAO, { id: t.id, input: {
          prazoEm: paraApi(v.prazoEm), encaminhamento: v.encaminhamento || null, resposta: v.resposta || null, resultadoFinal: v.resultadoFinal || null,
        } }, 'Solicitação atualizada.')
      }}><Campo name="prazoEm" rotulo="Prazo de resposta" type="date" defaultValue={t.solicitacao.prazoEm?.slice(0, 10)} />
        <Campo name="encaminhamento" rotulo="Encaminhamento" defaultValue={t.solicitacao.encaminhamento ?? undefined} />
        <label className="field">Resposta<textarea name="resposta" defaultValue={t.solicitacao.resposta ?? undefined} /></label>
        <label className="field">Resultado final<textarea name="resultadoFinal" defaultValue={t.solicitacao.resultadoFinal ?? undefined} /></label>
        <button className="btn" disabled={acao.salvando}>Salvar solicitação</button></form>}
      {atual === 'ATENDIDO' && podeAlterar && <form className="detail-history field" onSubmit={e => {
        e.preventDefault()
        void acao.executar(RESULTADO_ATENDIMENTO, { id: t.id, resultado: campos(e.currentTarget).resultado }, 'Resultado registrado.')
      }}><label className="field"><RotuloCampo texto="Resultado do atendimento" obrigatorio /><textarea name="resultado" defaultValue={t.atendimento?.resultado ?? undefined} maxLength={10000} required /></label>
        <button className="btn" disabled={acao.salvando}>Salvar resultado</button></form>}
      {exibeEdicao && evento && <form className="detail-history field" onSubmit={async e => {
        e.preventDefault()
        const selecionadas = new FormData(e.currentTarget).getAll('atividade').map(String)
        if (await acao.executar(ATUALIZAR_ATIVIDADES_PARTICIPACAO, { id: t.id, atividades: selecionadas }, 'Atividades atualizadas.'))
          definirEditarAtividades(false)
      }}>
        <EscolhaAtividadesEvento evento={evento} selecionadas={atividades.map(item => item.atividade.id)} />
        <div className="evento-participacao-acoes">
          <button type="button" className="btn" onClick={() => definirEditarAtividades(false)}>Cancelar edição</button>
          <button type="submit" className="btn primary" disabled={acao.salvando}>Salvar atividades</button>
        </div>
      </form>}
      {!exibeEdicao && !!atividades.length && <fieldset className="event-choices attendance"><legend>Presença por atividade</legend>
        {atividades.map(a => <div className="attendance-row" key={a.atividade.id}>
          {atual === 'CONFIRMADO' && podeCheckIn ? <label className="field">{a.atividade.nome}
            <select value={a.situacao ?? ''} disabled={acao.salvando} onChange={e => void acao.executar(PRESENCA_ATIVIDADE,
              { id: t.id, atividade: a.atividade.id, situacao: e.target.value || null }, 'Atividade atualizada.')}>
              <option value="">Pendente</option><option value="FEITO">Feito</option><option value="NAO_PARTICIPOU">Não participou</option>
            </select></label> : <><span>{a.atividade.nome}</span><span>{rotulo(a.situacao ?? 'PENDENTE')}</span></>}
        </div>)}
      </fieldset>}
      {inscricaoAtiva && !exibeEdicao && <div className="evento-participacao-acoes">
        {podeEditarAtividades && <button type="button" className="btn" onClick={() => definirEditarAtividades(true)}>Editar atividades</button>}
        {atual === 'CONFIRMADO' && <button type="button" className="btn" disabled={acao.salvando}
          onClick={() => void acao.executar(ALTERAR_STATUS, { id: t.id, status: 'AUSENTE' }, 'Ausência registrada.')}>Registrar ausência</button>}
        <button type="button" className="btn" disabled={acao.salvando}
          onClick={() => void acao.executar(ALTERAR_STATUS, { id: t.id, status: 'RECUSADO' }, 'Recusa registrada.')}>Registrar recusa</button>
        <button type="button" className="btn" disabled={acao.salvando}
          onClick={() => void acao.executar(ALTERAR_STATUS, { id: t.id, status: 'CANCELADO' }, 'Participação cancelada.')}>Cancelar participação</button>
      </div>}
      {t.atendimento?.expirado && <p className="detail-summary">O prazo deste atendimento terminou no dia da chegada.</p>}
      {!vez && planoAtendimento && !encerrado(t) && fila.data && <p className="detail-summary">Aguarde o atendimento anterior na fila.</p>}
      {(t.etiquetaOrigemId || podeGerarEtiquetas || podeGerarMarcacao) &&
        <div className="detail-history"><h3>Etiquetas vinculadas</h3>
          <div className="etiquetas-vinculadas-acoes">
            {t.etiquetaOrigemId && <button className="btn" onClick={() => c.abrir({ tipo: 'etiqueta', id: t.etiquetaOrigemId! })}>Ver etiqueta de origem</button>}
            {podeGerarEtiquetas && sucessoras.map(n =>
              <button key={n} className="btn" onClick={() => c.abrir({ tipo: 'cadastroEtiqueta', origem: t, natureza: n })}>Gerar {naturezas[n].nome.toLowerCase()}</button>)}
            {podeGerarMarcacao && <button className="btn primary" onClick={() => c.abrir({ tipo: 'cadastroMarcacao', origem: t })}>
              <Icone nome="plus" />Nova marcação
            </button>}
          </div>
        </div>}
      {(podeAlterar || c.membro.papel === 'LIDER') && <section className="detail-history tag-notes"><h3>Observações</h3>
        {podeAlterar && <form className="field" onSubmit={async e => {
          e.preventDefault()
          const form = e.currentTarget
          if (await acao.executar(OBSERVACAO, { id: t.id, texto: campos(form).texto }, 'Observação adicionada.')) form.reset()
        }}><label className="field"><RotuloCampo texto="Observação geral" obrigatorio /><textarea name="texto" maxLength={2000} required /></label>
          <button className="btn" disabled={acao.salvando}>Adicionar ao histórico</button></form>}
        {c.membro.papel === 'LIDER' && <form className="field" onSubmit={e => {
          e.preventDefault()
          void acao.executar(ANOTACAO, { id: t.id, texto: campos(e.currentTarget).texto }, 'Anotação atualizada.')
        }}><label className="field">Minha anotação privada<textarea name="texto" maxLength={2000} defaultValue={t.minhaAnotacaoPrivada?.texto} /></label>
          <button className="btn" disabled={acao.salvando}>Salvar anotação</button></form>}
      </section>}
      <section className="detail-history"><h3>Histórico do acompanhamento</h3>{t.historicos.map(h => <div key={h.id} className="history-row">
        {h.observacao ?? (h.statusNovo ? rotulo(h.statusNovo) : rotulo(h.movimentacao))}<small>{dataTexto(h.criadoEm)} · {hora(h.criadoEm)}</small></div>)}</section>
    </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    <div className="modal-footer"><button className="btn" onClick={c.fechar}>Fechar</button>
      {proxima && !encerrado(t) && podeAlterar && <button className="btn primary" disabled={!podeAvancar || acao.salvando || exibeEdicao}
        onClick={() => void acao.executar(ALTERAR_STATUS, { id: t.id, status: proxima }, 'Situação atualizada.')}>
        <Icone nome="check" />{proxima === 'PRESENTE' ? 'Registrar presença' : 'Marcar como ' + rotulo(proxima).toLowerCase()}</button>}</div>
  </Modal>
}

function GerenciarFlags({ contexto: c }: { contexto: ContextoCadastro }) {
  const flags = useFlags()
  return <Modal titulo="Flags" fechar={c.fechar}>
    <EstadoConsulta loading={flags.loading && !flags.data} error={flags.error} />
    {flags.data && <><div className="modal-body event-choices">{flags.data.flagsPessoa.map(f => <div className="attendance-row" key={f.id}>
      <FlagsPessoa flags={[f]} /><button className="btn" onClick={() => c.abrir({ tipo: 'flag', atual: f })}>Editar</button></div>)}
      <button className="btn primary" onClick={() => c.abrir({ tipo: 'flag' })}>Nova Flag</button></div><RodapeModal fechar={c.fechar} /></>}
  </Modal>
}
function Conta({ contexto: c }: { contexto: ContextoCadastro }) {
  const acao = useAcaoApi(c.aviso)
  return <Modal titulo="Configurações da conta" legenda="CONTA" fechar={c.fechar}><form onSubmit={async e => {
    e.preventDefault()
    const form = e.currentTarget, dados = new FormData(form)
    if (await acao.executar(ALTERAR_SENHA, { atual: dados.get('atual'), nova: dados.get('nova') }, 'Senha alterada.')) form.reset()
  }}><div className="modal-body"><GradeDetalhes linhas={[[ 'E-mail', c.membro.email ], [ 'Papel', papeis[c.membro.papel] ]]} />
    <div className="fields"><Campo name="atual" rotulo="Senha atual" type="password" autoComplete="current-password" required />
      <Campo name="nova" rotulo="Nova senha" type="password" {...atributosNovaSenha} required /></div>
  </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    <RodapeModal fechar={c.fechar} salvar="Alterar senha" salvando={acao.salvando} /></form></Modal>
}
function Aniversariantes({ contexto: c }: { contexto: ContextoCadastro }) {
  const [pagina, definirPagina] = useState(0)
  const consulta = usePagina<Identidade & { telefone: string | null; telefoneSecundario: string | null }>(ANIVERSARIOS, pagina)
  return <Modal titulo="Aniversariantes do dia" legenda="PESSOAS" fechar={c.fechar}><div className="modal-body birthday-list">
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {consulta.itens.map(p => <div className="birthday-entry" key={p.id}><Avatar nome={p.nome} />
      <button className="table-link" onClick={() => c.abrir({ tipo: 'pessoa', id: p.id })}>{p.nome}</button>
      {(Object.keys(rotulosContato) as (keyof typeof rotulosContato)[]).map(campo => {
        const tel = p[campo]
        if (!tel || (campo === 'telefoneSecundario' && tel === p.telefone)) return null
        const digitos = tel.replace(/\D/g, '')
        const numero = [10, 11].includes(digitos.length) ? '55' + digitos : digitos
        return /^55\d{10,11}$/.test(numero) && <a key={campo} className="btn" target="_blank" rel="noreferrer"
          href={'https://wa.me/' + numero + '?text=' + encodeURIComponent('Olá, ' + p.nome.split(' ')[0] + '! Feliz aniversário!')}>
          WhatsApp · {rotulosContato[campo]}</a>
      })}</div>)}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={consulta.temMais} loading={consulta.loading} />
  </div><RodapeModal fechar={c.fechar} /></Modal>
}
export function JanelasGabinete({ janela, contexto: c }: { janela: Janela; contexto: ContextoCadastro }) {
  switch (janela.tipo) {
    case 'cadastroPessoa': return <CadastroPessoa janela={janela} contexto={c} />
    case 'camposPessoa': return <CamposPessoa contexto={c} />
    case 'cadastroEtiqueta': return <CadastroEtiqueta janela={janela} contexto={c} />
    case 'cadastroMarcacao': return c.gabinete.plano.permiteMarcacoes ? <CadastroMarcacao origem={janela.origem} contexto={c} /> : null
    case 'lideranca': case 'evento': case 'flag': case 'membro': return <CadastroEntidade janela={janela} contexto={c} />
    case 'pessoa': return <DetalhePessoa id={janela.id} contexto={c} />
    case 'etiqueta': return <DetalheEtiqueta id={janela.id} contexto={c} />
    case 'flags': return <GerenciarFlags contexto={c} />
    case 'acessoPessoa': return <AcessoPessoa id={janela.id} contexto={c} />
    case 'conta': return <Conta contexto={c} />
    case 'aniversarios': return <Aniversariantes contexto={c} />
  }
}
