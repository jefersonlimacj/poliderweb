import { useState } from 'react'
import { RotuloCampo } from '../componentes/RotuloCampo'
import { useAcaoApi, usePessoa } from '../hooks/useGabinete'
import {
  CRIAR_ESPECIALIDADE, CRIAR_MARCACAO, CRIAR_MEDICO, ENCERRAR_MARCACAO,
  useCatalogosMarcacao, useExportarMarcacoes, useMarcacoes,
} from '../hooks/useMarcacoes'
import type { EncerramentoMarcacao, FiltroMarcacoes, Marcacao, MedicoMarcacao, StatusMarcacao } from '../hooks/useMarcacoes'
import type { ContextoCadastro } from './Cadastros'
import { dia, rotulosContato } from './dados'
import type { Etiqueta, Identidade } from './dados'
import { SeletorLideranca } from './SeletorLideranca'
import { SeletorPessoa } from './SeletorPessoa'
import { campos } from './formulario'
import { Campo, EstadoConsulta, Icone, LinkPerfilPessoa, Modal, Paginacao, RodapeModal, Tabela, Vazio } from './interface'
import { dataMarcacao, statusMarcacao } from './formatosMarcacao'

type CadastroCatalogo = 'especialidade' | 'medico'
type FormatoExportacao = 'PDF' | 'XLSX'
type FiltrosDoPainel = Omit<FiltroMarcacoes, 'pessoaId' | 'liderancaId'> & {
  pessoa?: Identidade | null
  lideranca?: Identidade | null
}

function CadastroCatalogos({ tipo, aviso, aoEscolher }: {
  tipo: CadastroCatalogo
  aviso: ContextoCadastro['aviso']
  aoEscolher: (item: Identidade | MedicoMarcacao) => void
}) {
  const acao = useAcaoApi(aviso)
  const medico = tipo === 'medico'
  return <form className="fields marcacoes-catalogo" onSubmit={async evento => {
    evento.preventDefault()
    const { nome, crmBa } = campos(evento.currentTarget)
    const resultado = medico
      ? await acao.executar<MedicoMarcacao>(CRIAR_MEDICO, { nome, crmBa }, 'Médico cadastrado.')
      : await acao.executar<Identidade>(CRIAR_ESPECIALIDADE, { nome }, 'Especialidade cadastrada.')
    if (resultado) aoEscolher(resultado.valor)
  }}>
    <Campo name="nome" rotulo={medico ? 'Nome do médico' : 'Nome da especialidade'} required maxLength={medico ? 150 : 120}
      placeholder={medico ? 'Nome completo' : 'Ex.: Ultrassom'} />
    {medico && <Campo name="crmBa" rotulo="CRM-BA" inputMode="numeric" maxLength={12} placeholder="Número do CRM" required />}
    <div className="marcacoes-acoes full">
      <button className="btn primary" type="submit" disabled={acao.salvando}>{acao.salvando ? 'Salvando…' : 'Cadastrar'}</button>
    </div>
    {acao.erro && <p className="form-error full" role="alert">{acao.erro}</p>}
  </form>
}

export function CadastroMarcacao({ origem, pessoaInicial, contexto: c }: {
  origem?: Etiqueta; pessoaInicial?: Identidade; contexto: ContextoCadastro
}) {
  const [pessoaSelecionada, definirPessoa] = useState<Identidade | null>(pessoaInicial ?? null)
  const [erroPessoa, definirErroPessoa] = useState(false)
  const [retorno, definirRetorno] = useState(false)
  const [especialidadeId, definirEspecialidade] = useState('')
  const [medicoId, definirMedico] = useState('')
  const [especialidadeNova, definirEspecialidadeNova] = useState<Identidade | null>(null)
  const [medicoNovo, definirMedicoNovo] = useState<MedicoMarcacao | null>(null)
  const [catalogo, definirCatalogo] = useState<CadastroCatalogo | null>(null)
  const cadastro = useCatalogosMarcacao(retorno)
  const acao = useAcaoApi(c.aviso)
  const mostrarLideranca = c.gabinete.plano.permiteLiderancas
  const pessoaId = origem?.pessoa.id ?? pessoaSelecionada?.id
  const pessoa = usePessoa(mostrarLideranca && pessoaId ? pessoaId : undefined)
  const lideranca = pessoa.data?.pessoa?.id === pessoaId ? pessoa.data?.pessoa?.lideranca : null
  const especialidades = cadastro.data?.especialidades ?? []
  const medicos = cadastro.data?.medicos ?? []
  const voltar = () => origem ? c.abrir({ tipo: 'etiqueta', id: origem.id }) : c.fechar()
  const data = origem?.atendimento ? dia(new Date(origem.atendimento.entradaEm)) : ''
  const categorias = [
    { id: 'especialidade', titulo: 'Nova especialidade' },
    ...(retorno ? [{ id: 'medico', titulo: 'Novo médico' } as const] : []),
  ] as const

  return <Modal titulo="Nova marcação" legenda={origem ? 'ATENDIMENTO' : 'MARCAÇÕES'} pessoa={origem?.pessoa ?? pessoaSelecionada}
    fechar={c.fechar} rodape={<RodapeModal formulario="form-modal-marcacao" fechar={voltar} salvar="Registrar marcação" salvando={acao.salvando} />}>
    {(origem || c.podeGerir) && <div className="modal-body marcacoes-origem">
      {origem && <dl className="detail-grid">
        <div><dt>Data do atendimento</dt><dd>{dataMarcacao(data)} · {origem.protocolo}</dd></div>
        {mostrarLideranca && <div><dt>Liderança</dt><dd>{lideranca?.nome ?? (pessoa.loading ? 'Carregando…' : '—')}</dd></div>}
      </dl>}
      {origem && mostrarLideranca && <EstadoConsulta error={pessoa.error} repetir={() => void pessoa.refetch()} />}
      {c.podeGerir && <div className="marcacoes-acoes">
        {categorias.map(item => <button type="button" key={item.id} className="btn" aria-expanded={catalogo === item.id}
          onClick={() => definirCatalogo(catalogo === item.id ? null : item.id)}><Icone nome="plus" />{item.titulo}</button>)}
      </div>}
      {catalogo && <CadastroCatalogos key={catalogo} tipo={catalogo} aviso={c.aviso} aoEscolher={item => {
        if ('crmBa' in item) {
          definirMedicoNovo(item)
          definirMedico(item.id)
        } else {
          definirEspecialidadeNova(item)
          definirEspecialidade(item.id)
        }
        definirCatalogo(null)
      }} />}
    </div>}
    <form id="form-modal-marcacao" onSubmit={async evento => {
      evento.preventDefault()
      if (!pessoaId) {
        definirErroPessoa(true)
        evento.currentTarget.querySelector<HTMLButtonElement>('#cadastro-marcacao-pessoa')?.focus()
        return
      }
      const dados = campos(evento.currentTarget)
      const resultado = await acao.executar(CRIAR_MARCACAO, { input: {
        ...(origem ? { etiquetaId: origem.id } : { pessoaId }), especialidadeId, tipoExame: dados.tipoExame,
        retorno, dataConsulta: retorno ? dados.dataConsulta : null, medicoId: retorno ? medicoId : null,
        observacao: dados.observacao || null,
      } }, 'Marcação registrada.')
      if (resultado) voltar()
    }}>
      <div className="modal-body fields">
        {!origem && <div className="full">
          <SeletorPessoa idBotao="cadastro-marcacao-pessoa" valor={pessoaSelecionada}
            escolher={item => { definirPessoa(item); definirErroPessoa(false) }} obrigatorio somenteAtivas erro={erroPessoa} />
          {erroPessoa && <p className="person-field-error" role="alert">Selecione uma pessoa.</p>}
          {pessoaId && mostrarLideranca && <>
            <dl className="detail-grid"><div><dt>Liderança</dt><dd>{lideranca?.nome ?? (pessoa.loading ? 'Carregando…' : '—')}</dd></div></dl>
            <EstadoConsulta error={pessoa.error} repetir={() => void pessoa.refetch()} />
          </>}
        </div>}
        {(cadastro.error || (cadastro.loading && !cadastro.data)) &&
          <div className="full"><EstadoConsulta loading={cadastro.loading} error={cadastro.error} repetir={() => void cadastro.refetch()} /></div>}
        <label className="field"><RotuloCampo texto="Especialidade" obrigatorio />
          <select name="especialidadeId" value={especialidadeId} onChange={e => definirEspecialidade(e.target.value)} required>
            <option value="">{especialidades.length || especialidadeNova ? 'Selecione a especialidade' : 'Nenhuma especialidade cadastrada'}</option>
            {especialidadeNova && !especialidades.some(item => item.id === especialidadeNova.id)
              && <option value={especialidadeNova.id}>{especialidadeNova.nome}</option>}
            {especialidades.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}
          </select>
        </label>
        <Campo name="tipoExame" rotulo="Tipo do exame" placeholder="Ex.: Joelho esquerdo" maxLength={180} required />
        <label className="marcacoes-retorno full">
          <input type="checkbox" checked={retorno} onChange={e => {
            definirRetorno(e.target.checked)
            if (!e.target.checked && catalogo === 'medico') definirCatalogo(null)
          }} />
          Retorno de avaliação
        </label>
        {retorno && <>
          <Campo name="dataConsulta" type="date" rotulo="Data da consulta anterior" max={dia()} required />
          <label className="field"><RotuloCampo texto="Médico da consulta anterior" obrigatorio />
            <select name="medicoId" value={medicoId} onChange={e => definirMedico(e.target.value)} required>
              <option value="">{medicos.length || medicoNovo ? 'Selecione o médico' : 'Nenhum médico cadastrado'}</option>
              {medicoNovo && !medicos.some(item => item.id === medicoNovo.id)
                && <option value={medicoNovo.id}>{medicoNovo.nome} · CRM-BA {medicoNovo.crmBa}</option>}
              {medicos.map(item => <option key={item.id} value={item.id}>{item.nome} · CRM-BA {item.crmBa}</option>)}
            </select>
          </label>
        </>}
        <label className="field full">Observação
          <textarea name="observacao" rows={3} maxLength={2000} placeholder="Ex.: Falta documento ou precisa vir acompanhado do responsável" />
        </label>
        {acao.erro && <p className="form-error full" role="alert">{acao.erro}</p>}
      </div>

    </form>
  </Modal>
}

const catalogoTitulos: Record<CadastroCatalogo, string> = { especialidade: 'Nova especialidade', medico: 'Novo médico' }
const statusSelecao: [StatusMarcacao | '', string][] = [
  ['PENDENTE', 'Pendentes'], ['CONCLUIDA', 'Concluídas'], ['CANCELADA', 'Canceladas'], ['', 'Todas'],
]
const classesStatus: Record<StatusMarcacao, string> = { PENDENTE: '', CONCLUIDA: ' success', CANCELADA: ' warn' }

function DetalheMarcacao({ registro, inicial, contexto: c, fechar, aoEncerrar }: {
  registro: Marcacao; inicial?: EncerramentoMarcacao; contexto: ContextoCadastro; fechar: () => void; aoEncerrar: () => void
}) {
  const [desfecho, definirDesfecho] = useState(inicial)
  const acao = useAcaoApi(c.aviso)
  const { pessoa, medico, etiquetaId } = registro
  const concluir = desfecho === 'CONCLUIDA'
  const verbo = concluir ? 'Concluir' : 'Cancelar'
  const detalhes = [
    ['Especialidade', registro.especialidade.nome], ['Tipo de exame', registro.tipoExame],
    etiquetaId ? ['Data do atendimento', dataMarcacao(registro.dataAtendimento)] : ['Origem', 'Marcação avulsa'],
    ['Nº SUS', pessoa.numeroSus], ['CPF', pessoa.cpf], ['Data de nascimento', dataMarcacao(pessoa.dataNascimento)],
    [rotulosContato.telefone, pessoa.telefone], [rotulosContato.telefoneSecundario, pessoa.telefoneSecundario],
    ...(c.gabinete.plano.permiteLiderancas ? [['Liderança', pessoa.lideranca?.nome]] : []),
    ['Retorno', registro.retorno ? 'Sim' : 'Não'],
    ...(registro.retorno ? [['Data da consulta anterior', dataMarcacao(registro.dataConsulta)],
      ['Médico', medico && medico.nome + ' · CRM-BA ' + medico.crmBa]] : []),
  ]
  return <Modal titulo={desfecho ? verbo + ' marcação' : 'Detalhes da marcação'} legenda="MARCAÇÕES" pessoa={pessoa} fechar={fechar} rodape={<div className="modal-footer">
      <button type="button" className="btn" onClick={() => desfecho ? definirDesfecho(undefined) : fechar()}>{desfecho ? 'Voltar' : 'Fechar'}</button>
      {desfecho ? <button className="btn primary" disabled={acao.salvando} onClick={async () => {
        if (await acao.executar(ENCERRAR_MARCACAO, { id: registro.id, status: desfecho },
          concluir ? 'Marcação concluída.' : 'Marcação cancelada.')) aoEncerrar()
      }}>{acao.salvando ? 'Salvando…' : verbo + ' marcação'}</button> : registro.status === 'PENDENTE' && <>
        <button type="button" className="btn" onClick={() => definirDesfecho('CANCELADA')}>Cancelar marcação</button>
        <button type="button" className="btn primary" onClick={() => definirDesfecho('CONCLUIDA')}>Concluir marcação</button>
      </>}
    </div>}>
    <div className="modal-body">
      <span className={'status-pill' + classesStatus[registro.status]}>{statusMarcacao[registro.status]}</span>
      {desfecho
        ? <p>Confirma {concluir ? 'a conclusão' : 'o cancelamento'} de {registro.tipoExame} para <LinkPerfilPessoa pessoa={pessoa} fechar={fechar} />?</p>
        : <>
          <dl className="detail-grid">{detalhes.map(([rotulo, valor]) =>
            <div key={rotulo}><dt>{rotulo}</dt><dd>{valor || '—'}</dd></div>)}</dl>
          {registro.observacao && <section className="detail-history"><h3>Observação</h3><p className="marcacoes-observacao">{registro.observacao}</p></section>}
          {etiquetaId && <button type="button" className="table-link" onClick={() => {
            fechar()
            c.abrir({ tipo: 'etiqueta', id: etiquetaId })
          }}>Ver atendimento {registro.protocolo}</button>}
        </>}
      {acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    </div>

  </Modal>
}

export function PainelMarcacoes({ contexto: c }: { contexto: ContextoCadastro }) {
  const [pagina, definirPagina] = useState(0)
  const [filtro, definirFiltro] = useState<FiltrosDoPainel>({ status: 'PENDENTE' })
  const [catalogo, definirCatalogo] = useState<CadastroCatalogo | null>(null)
  const [detalhe, definirDetalhe] = useState<{ item: Marcacao; acao?: EncerramentoMarcacao } | null>(null)
  const [exportando, definirExportando] = useState<FormatoExportacao | null>(null)
  const [erroExportacao, definirErroExportacao] = useState('')
  const { pessoa, lideranca, ...demaisFiltros } = filtro
  const filtroApi: FiltroMarcacoes = {
    ...demaisFiltros, pessoaId: pessoa?.id,
    liderancaId: c.gabinete.plano.permiteLiderancas ? lideranca?.id : undefined,
  }
  const consulta = useMarcacoes(pagina, filtroApi)
  const especialidades = useCatalogosMarcacao()
  const carregarExportacao = useExportarMarcacoes()

  function filtrar<K extends keyof FiltrosDoPainel>(campo: K, valor: FiltrosDoPainel[K]) {
    definirFiltro(atual => ({ ...atual, [campo]: valor }))
    definirPagina(0)
    definirErroExportacao('')
  }

  async function exportar(formato: FormatoExportacao) {
    definirExportando(formato)
    definirErroExportacao('')
    try {
      const registros = await carregarExportacao(filtroApi)
      if (!registros.length) throw new Error('Nenhuma marcação para exportar com estes filtros.')
      const { baixarMarcacoes } = await import('./exportacaoMarcacoes')
      await baixarMarcacoes(formato, registros, c.gabinete.nome)
      c.aviso(formato === 'PDF' ? 'PDF gerado.' : 'Planilha Excel gerada.')
    } catch (falha) {
      definirErroExportacao(falha instanceof Error ? falha.message : 'Não foi possível gerar o arquivo.')
    } finally {
      definirExportando(null)
    }
  }

  return <section className="panel list-view marcacoes-painel" aria-labelledby="lista-marcacoes">
    <div className="panel-heading">
      <h2 id="lista-marcacoes">Lista de marcações</h2>
      <div className="marcacoes-acoes">
        <button type="button" className="btn primary" onClick={() => c.abrir({ tipo: 'cadastroMarcacao' })}>
          <Icone nome="plus" />Nova marcação
        </button>
        {c.podeGerir && <>
          <button type="button" className="btn" onClick={() => definirCatalogo('especialidade')}>Nova especialidade</button>
          <button type="button" className="btn" onClick={() => definirCatalogo('medico')}>Novo médico</button>
        </>}
        <button type="button" className="btn" disabled={!!exportando || !consulta.itens.length || consulta.loading || !!consulta.error} onClick={() => void exportar('PDF')}>
          {exportando === 'PDF' ? 'Gerando PDF…' : 'Exportar PDF'}
        </button>
        <button type="button" className="btn" disabled={!!exportando || !consulta.itens.length || consulta.loading || !!consulta.error} onClick={() => void exportar('XLSX')}>
          {exportando === 'XLSX' ? 'Gerando Excel…' : 'Exportar Excel'}
        </button>
      </div>
    </div>
    <div className="marcacoes-filtros">
      <SeletorPessoa valor={pessoa ?? null} escolher={item => filtrar('pessoa', item)} opcaoVazia="Todas as pessoas" />
      {c.gabinete.plano.permiteLiderancas && <SeletorLideranca valor={lideranca ?? null}
        escolher={item => filtrar('lideranca', item)} opcaoVazia="Todas as lideranças" obrigatorio={false} erro={false} />}
      <label className="field">Especialidade
        <select value={filtro.especialidadeId ?? ''} onChange={e => filtrar('especialidadeId', e.target.value || undefined)}>
          <option value="">Todas as especialidades</option>
          {especialidades.data?.especialidades.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}
        </select>
      </label>
      <label className="field">Situação
        <select value={filtro.status ?? ''} onChange={e => filtrar('status', (e.target.value || undefined) as StatusMarcacao | undefined)}>
          {statusSelecao.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
        </select>
      </label>
    </div>
    {erroExportacao && <p role="alert" className="form-error">{erroExportacao}</p>}
    <EstadoConsulta error={especialidades.error} repetir={() => void especialidades.refetch()} />
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {!consulta.loading && !consulta.error && !consulta.itens.length && <Vazio titulo="Nenhuma marcação nesta seleção." />}
    {!!consulta.itens.length && <Tabela colunas={['Pessoa', 'Nº SUS', 'CPF', 'Data nasc.', 'Especialidade e exame',
      rotulosContato.telefone, rotulosContato.telefoneSecundario, 'Situação', 'Ações']}>
      {consulta.itens.map(item => <tr key={item.id}>
        <td><button type="button" className="table-link" onClick={() => definirDetalhe({ item })}>{item.pessoa.nome}</button></td>
        <td>{item.pessoa.numeroSus || '—'}</td><td>{item.pessoa.cpf || '—'}</td>
        <td>{dataMarcacao(item.pessoa.dataNascimento) || '—'}</td>
        <td><strong>{item.especialidade.nome}</strong><br />{item.tipoExame}</td>
        <td>{item.pessoa.telefone || '—'}</td><td>{item.pessoa.telefoneSecundario || '—'}</td>
        <td><span className={'status-pill' + classesStatus[item.status]}>{statusMarcacao[item.status]}</span></td>
        <td><div className="marcacoes-acoes">
          {item.status === 'PENDENTE' ? <>
            <button type="button" className="icon-btn" title="Concluir marcação" aria-label={'Concluir marcação de ' + item.pessoa.nome}
              onClick={() => definirDetalhe({ item, acao: 'CONCLUIDA' })}><Icone nome="check" /></button>
            <button type="button" className="icon-btn" title="Cancelar marcação" aria-label={'Cancelar marcação de ' + item.pessoa.nome}
              onClick={() => definirDetalhe({ item, acao: 'CANCELADA' })}><Icone nome="x" /></button>
          </> : <button type="button" className="btn" onClick={() => definirDetalhe({ item })}>Detalhes</button>}
        </div></td>
      </tr>)}
    </Tabela>}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={consulta.temMais} loading={consulta.loading} />
    {detalhe && <DetalheMarcacao registro={detalhe.item} inicial={detalhe.acao} contexto={c} fechar={() => definirDetalhe(null)}
      aoEncerrar={() => { definirDetalhe(null); definirPagina(0) }} />}
    {catalogo && <Modal titulo={catalogoTitulos[catalogo]} fechar={() => definirCatalogo(null)} rodape={<RodapeModal fechar={() => definirCatalogo(null)} />}>
      <div className="modal-body"><CadastroCatalogos tipo={catalogo} aviso={c.aviso} aoEscolher={() => definirCatalogo(null)} /></div>

    </Modal>}
  </section>
}
