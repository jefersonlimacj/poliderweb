import { useState } from 'react'
import { campos } from './formulario'
import type { FormEvent } from 'react'
import { RotuloCampo } from '../componentes/RotuloCampo'
import { atributosNovaSenha } from '../componentes/atributosNovaSenha'
import { useAcaoApi, useEvento, usePessoa } from '../hooks/useGabinete'
import {
  ALTERAR_MEMBRO, EQUIPE, OPCOES_EVENTOS, SALVAR_ETIQUETA, SALVAR_EVENTO, SALVAR_FLAG,
  SALVAR_LIDERANCA, SALVAR_MEMBRO, SALVAR_PESSOA,
} from '../hooks/operacoesGabinete'
import { dadosPessoa, dataFormulario, dia, naturezas, papeis, paraApi, rotulo, rotulosContato, sexosPessoa } from './dados'
import { FotoCadastroPessoa } from './FotoCadastroPessoa'
import type { Etiqueta, Evento, Flag, Gabinete, Identidade, Lideranca, Membro, Natureza, Papel, Pessoa } from './dados'
import { CamposLocalidadePessoa } from './CamposLocalidadePessoa'
import { CampoCanalAtendimento } from './CampoCanalAtendimento'
import { EscolherRegistro } from './EscolherRegistro'
import { SeletorLideranca } from './SeletorLideranca'
import { SeletorPessoa } from './SeletorPessoa'
import { Campo, EstadoConsulta, Icone, Modal, RodapeModal, Selecao } from './interface'

export type Janela =
  | { tipo: 'pessoa' | 'etiqueta' | 'acessoPessoa'; id: string }
  | { tipo: 'cadastroPessoa'; id?: string; paraEtiqueta?: Extract<Janela, { tipo: 'cadastroEtiqueta' }>; lideranca?: Identidade; rascunho?: Record<string, string>; fotoRascunho?: string | null }
  | { tipo: 'cadastroEtiqueta'; pessoaId?: string; origem?: Etiqueta; natureza?: Natureza; evento?: Pick<Evento, 'id' | 'titulo'> }
  | { tipo: 'cadastroMarcacao'; origem?: Etiqueta; pessoaInicial?: Identidade }
  | { tipo: 'lideranca'; atual?: Lideranca; voltar?: Extract<Janela, { tipo: 'cadastroPessoa' }> }
  | { tipo: 'evento'; id?: string }
  | { tipo: 'flag'; atual?: Flag }
  | { tipo: 'membro'; atual?: Membro }
  | { tipo: 'flags' | 'aniversarios' | 'camposPessoa' }
export type ContextoCadastro = {
  abrir: (janela: Janela) => void; abrirEvento: (id: string) => void; fechar: () => void; aviso: (mensagem: string) => void
  membro: Membro; gabinete: Gabinete; podeGerir: boolean; naturezasDisponiveis: Natureza[]
}
export function CadastroPessoa({ janela, contexto: c }: { janela: Extract<Janela, { tipo: 'cadastroPessoa' }>; contexto: ContextoCadastro }) {
  const consulta = usePessoa(janela.id)
  const atual = consulta.data?.pessoa
  if (janela.id && !atual) return <Modal titulo="Editar pessoa" fechar={c.fechar}>
    <EstadoConsulta loading={consulta.loading} error={consulta.error || (!consulta.loading ? new Error('Pessoa não encontrada.') : undefined)} repetir={() => void consulta.refetch()} />
  </Modal>
  return <FormularioPessoa janela={janela} contexto={c} atual={atual ?? undefined} />
}

const placeholdersPessoa = {
  nome: 'Como a pessoa se chama?', dataNascimento: 'dd/mm/aaaa',
  telefone: '(71) 90000-0000', telefoneSecundario: '(71) 90000-0000', email: 'nome@exemplo.com',
  cpf: '000.000.000-00', rg: 'Número do RG', numeroSus: '15 dígitos', tituloEleitor: '12 dígitos',
  logradouro: 'Nome da rua ou avenida', numeroEndereco: 'Ex.: 123 ou S/N', bairro: 'Nome do bairro',
  municipio: 'Nome da cidade', cep: '00000-000',
}
const camposNumericosPessoa = new Set(['cpf', 'numeroSus', 'tituloEleitor', 'cep'])

function FormularioPessoa({ janela, contexto: c, atual }: {
  janela: Extract<Janela, { tipo: 'cadastroPessoa' }>; contexto: ContextoCadastro; atual?: Pessoa
}) {
  const acao = useAcaoApi(c.aviso)
  const [foto, definirFoto] = useState<string | null | undefined>(janela.fotoRascunho)
  const [processandoFoto, definirProcessandoFoto] = useState(false)
  const [lideranca, definirLideranca] = useState<Identidade | null>(janela.lideranca ?? atual?.lideranca ?? null)
  const [erroLideranca, definirErroLideranca] = useState(false)
  const [nascimento, definirNascimento] = useState((janela.rascunho?.dataNascimento ?? atual?.dataNascimento)?.slice(0, 10) ?? '')
  const plano = c.gabinete.plano
  const obrigatorios = c.gabinete.camposObrigatoriosPessoa ?? []
  const exigeLideranca = obrigatorios.includes('liderancaId')
  function campo([nome, rotuloCampo, tipo, classe, limite]: typeof dadosPessoa[number]) {
    const valor = janela.rascunho?.[nome] ?? (nome === 'nome' ? atual?.nomeCadastro ?? atual?.nome : atual?.[nome])
    const obrigatorio = nome === 'cpf' || obrigatorios.includes(nome)
    if (nome === 'dataNascimento') return <label key={nome} className={'field ' + (plano.permiteLiderancas ? '' : 'span-2')}>
      <RotuloCampo texto={rotuloCampo} obrigatorio={obrigatorio} />
      <span className={'person-date' + (nascimento ? '' : ' person-date-empty')}>
        <input name={nome} type="date" required={obrigatorio} max={dia()} value={nascimento} onChange={e => definirNascimento(e.target.value)} />
        {!nascimento && <span aria-hidden="true" className="person-date-placeholder">{placeholdersPessoa[nome]}</span>}
      </span>
    </label>
    return <Campo key={nome} name={nome} rotulo={rotuloCampo} type={tipo} classe={nome === 'cep' ? '' : classe} defaultValue={valor ?? undefined}
      placeholder={placeholdersPessoa[nome]} required={obrigatorio} maxLength={limite}
      inputMode={camposNumericosPessoa.has(nome) ? 'numeric' : undefined} />
  }
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (exigeLideranca && !lideranca) {
      definirErroLideranca(true)
      e.currentTarget.querySelector<HTMLButtonElement>('#cadastro-pessoa-lideranca')?.focus()
      return
    }
    const form = campos(e.currentTarget)
    if (processandoFoto) return
    const input: Record<string, string | boolean | null> = Object.fromEntries(dadosPessoa.map(([nome]) => [nome, form[nome] || null]))
    input.sexo = form.sexo || 'NAO_INFORMADO'
    if (foto !== undefined) input.fotoBase64 = foto
    input.dataNascimento = paraApi(form.dataNascimento)
    if (plano.permiteLiderancas && (!atual || (lideranca?.id ?? null) !== atual.liderancaId)) input.liderancaId = lideranca?.id ?? null
    if (atual) input.ativo = Boolean(form.ativo)
    const resultado = await acao.executar<Identidade>(atual ? SALVAR_PESSOA.editar : SALVAR_PESSOA.criar,
      atual ? { id: atual.id, input } : { input }, atual ? 'Pessoa atualizada.' : 'Pessoa cadastrada.')
    if (!resultado) return
    if (janela.paraEtiqueta) c.abrir({ ...janela.paraEtiqueta, pessoaId: resultado.valor.id })
    else c.fechar()
  }
  return <Modal titulo={atual ? 'Editar pessoa' : 'Nova pessoa'} pessoa={atual} classe="person-modal" fechar={c.fechar} rodape={<div className="modal-footer"><button type="button" className="btn" onClick={c.fechar}>Cancelar</button>
        <button form="form-modal-pessoa" type="submit" className="btn primary" disabled={acao.salvando || processandoFoto}><Icone nome="check" />
          {acao.salvando ? 'Salvando…' : atual ? 'Salvar alterações' : 'Cadastrar pessoa'}</button></div>}>
    <form id="form-modal-pessoa" onSubmit={enviar}><div className="modal-body">
      <p className="form-intro">Organize as informações da pessoa em um só lugar. Preencha os campos marcados com *.</p>
      {atual?.cpfPendente && <p className="form-intro">CPF pendente. Confira o número no documento da pessoa e salve o cadastro.</p>}
      <fieldset className="person-section"><legend><Icone nome="users" />Dados pessoais e contatos</legend>
        <div className="cadastro-pessoa-identidade">
          <FotoCadastroPessoa atual={atual?.fotoUrl} valor={foto} escolher={definirFoto}
            processando={processandoFoto} definirProcessando={definirProcessandoFoto} bloqueado={acao.salvando} />
          <div className="cadastro-pessoa-linhas">
            {campo(dadosPessoa[0])}
            <div className="cadastro-pessoa-linha">
              {campo(dadosPessoa[1])}
              <Selecao name="sexo" rotulo="Sexo" initial={janela.rascunho?.sexo ?? atual?.sexo ?? 'NAO_INFORMADO'}>
                {Object.entries(sexosPessoa).map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}
              </Selecao>
              {plano.permiteLiderancas && <div className="person-leadership"><SeletorLideranca
                idBotao="cadastro-pessoa-lideranca"
                valor={lideranca} escolher={item => { definirLideranca(item); definirErroLideranca(false) }}
                obrigatorio={exigeLideranca} erro={erroLideranca}
                rodape={c.podeGerir && <button type="button" className="inline-create" onClick={e =>
                  c.abrir({ tipo: 'lideranca', voltar: {
                    ...janela, fotoRascunho: foto, rascunho: e.currentTarget.form ? campos(e.currentTarget.form) : undefined,
                  } })}>+ Nova liderança</button>} />
                {erroLideranca && <p className="person-field-error" role="alert">Selecione uma liderança.</p>}</div>}
            </div>
            <div className="cadastro-pessoa-linha">{dadosPessoa.slice(2, 5).map(campo)}</div>
          </div>
        </div>
        {atual && <label><input type="checkbox" name="ativo" defaultChecked={janela.rascunho ? Boolean(janela.rascunho.ativo) : atual.ativo} /> Cadastro ativo</label>}
      </fieldset>
      <fieldset className="person-section"><legend><Icone nome="shield" />Documentos</legend><div className="person-fields">{dadosPessoa.slice(5, 9).map(campo)}</div></fieldset>
      <fieldset className="person-section"><legend><Icone nome="pin" />Endereço</legend><div className="person-fields">
        {dadosPessoa.slice(9).filter(([nome]) => nome !== 'municipio' && nome !== 'bairro').map(campo)}
        <CamposLocalidadePessoa cidadeInicial={janela.rascunho?.municipio ?? atual?.municipio ?? ''}
          bairroInicial={janela.rascunho?.bairro ?? atual?.bairro ?? ''} cidadeObrigatoria={obrigatorios.includes('municipio')}
          bairroObrigatorio={obrigatorios.includes('bairro')} />
      </div></fieldset>
    </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
      </form>
  </Modal>
}

export function EscolhaAtividadesEvento({ evento, selecionadas = [] }: {
  evento: Pick<Evento, 'atividades' | 'permiteMultiplasAtividades'>; selecionadas?: string[]
}) {
  return <fieldset className="event-choices"><legend><RotuloCampo texto="Atividades" obrigatorio /></legend>
    {evento.atividades.map(atividade => <label key={atividade.id}>
      <input type={evento.permiteMultiplasAtividades ? 'checkbox' : 'radio'} name="atividade" value={atividade.id}
        defaultChecked={selecionadas.includes(atividade.id)} required={!evento.permiteMultiplasAtividades} />
      {atividade.nome}
    </label>)}
  </fieldset>
}

export function CadastroEtiqueta({ janela, contexto: c }: { janela: Extract<Janela, { tipo: 'cadastroEtiqueta' }>; contexto: ContextoCadastro }) {
  const [tipo, definirTipo] = useState<Natureza | ''>(janela.natureza ?? '')
  const [pessoaSelecionada, definirPessoa] = useState<Identidade | null>(null)
  const [erroPessoa, definirErroPessoa] = useState(false)
  const [eventoEscolhido, definirEvento] = useState('')
  const eventoId = janela.evento?.id ?? eventoEscolhido
  const [responsavelId, definirResponsavel] = useState(c.membro.id)
  const eventoConsulta = useEvento(tipo === 'PARTICIPACAO' ? eventoId || undefined : undefined)
  const pessoaId = janela.origem?.pessoa.id ?? pessoaSelecionada?.id ?? janela.pessoaId
  const pessoaConsulta = usePessoa(pessoaId)
  const pessoa = pessoaConsulta.data?.pessoa?.id === pessoaId ? pessoaConsulta.data?.pessoa : null
  const evento = eventoConsulta.data?.evento?.id === eventoId ? eventoConsulta.data?.evento : null
  const acao = useAcaoApi(c.aviso)
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!tipo) return
    if (!pessoaId) {
      definirErroPessoa(true)
      e.currentTarget.querySelector<HTMLButtonElement>('#cadastro-etiqueta-pessoa')?.focus()
      return
    }
    const fd = new FormData(e.currentTarget)
    const v = campos(e.currentTarget)
    const dados = { pessoaId, titulo: v.titulo || undefined, descricao: v.descricao || null, responsavelId, etiquetaOrigemId: janela.origem?.id }
    const input = { dados, ...(
      tipo === 'SOLICITACAO' ? { prazoEm: paraApi(v.prazoEm), encaminhamento: v.encaminhamento || null } :
      tipo === 'AGENDAMENTO' ? { inicioEm: paraApi(v.inicioEm), fimEm: paraApi(v.fimEm), local: v.local || null } :
      tipo === 'PARTICIPACAO' ? { eventoId, atividadeIds: fd.getAll('atividade').map(String) } :
      { canal: v.canal || null }
    ) }
    const resultado = await acao.executar<{ id: string; protocolo: string }>(
      SALVAR_ETIQUETA[tipo], { input }, janela.evento ? 'Participação registrada.' : 'Etiqueta criada.')
    if (resultado) {
      if (janela.evento) c.fechar()
      else c.abrir({ tipo: 'etiqueta', id: resultado.valor.id })
    }
  }
  return <Modal titulo={janela.evento ? 'Nova participação' : 'Nova etiqueta'} pessoa={janela.origem?.pessoa ?? pessoaSelecionada ?? pessoa}
    fechar={c.fechar} rodape={<div className="modal-footer"><button type="button" className="btn" onClick={c.fechar}>Cancelar</button>
      <button form="form-modal-etiqueta" className="btn primary" disabled={!tipo || acao.salvando || (tipo === 'PARTICIPACAO' && !evento)}>
        {janela.evento ? 'Registrar participação' : 'Criar etiqueta'}</button></div>}><form id="form-modal-etiqueta" onSubmit={enviar}>
    <div className="modal-body">
      {janela.evento ? <p className="form-intro">{janela.evento.titulo}</p> : <p className="form-intro">
        {janela.origem ? 'Continuação de ' + janela.origem.protocolo : 'Escolha a natureza para ver os campos do cadastro.'}
      </p>}
      <div className="fields">
        {janela.evento ? null : janela.natureza ? <div className="field full">Natureza <strong>{naturezas[janela.natureza].nome}</strong></div> :
          <Selecao rotulo="Natureza" name="tipo" classe="full" initial={tipo} required onChange={v => { definirTipo(v as Natureza | ''); definirEvento('') }}>
            <option value="">Selecione a natureza</option>{c.naturezasDisponiveis.map(n => <option key={n} value={n}>{naturezas[n].nome}</option>)}
          </Selecao>}
        {tipo && <fieldset className="tag-dependent full"><div className="fields">
          {!janela.origem && <div className="field full">
            <SeletorPessoa idBotao="cadastro-etiqueta-pessoa" valor={pessoaSelecionada ?? pessoa ?? null}
              escolher={item => { definirPessoa(item); definirErroPessoa(false) }} obrigatorio somenteAtivas erro={erroPessoa} />
            {erroPessoa && <p className="person-field-error" role="alert">Selecione uma pessoa.</p>}
            {pessoa?.lideranca && <small>Liderança: {pessoa.lideranca.nome}</small>}
            <button type="button" className="inline-create" onClick={() => c.abrir({ tipo: 'cadastroPessoa', paraEtiqueta: { ...janela, natureza: tipo } })}>+ Cadastrar pessoa</button>
          </div>}
          <Campo name="titulo" rotulo="Título da etiqueta (opcional)" classe="full" maxLength={180} />
          {c.podeGerir && <div className="field full"><EscolherRegistro<Membro> name="responsavel" rotulo="Responsável" consulta={EQUIPE}
            valor={responsavelId} escolher={definirResponsavel} inicial={c.membro} filtrar={m => m.ativo} pesquisavel={false} required /></div>}
          <label className="field full">Descrição<textarea name="descricao" maxLength={2000} /></label>
          {tipo === 'ATENDIMENTO' && <CampoCanalAtendimento podeGerir={c.podeGerir} aviso={c.aviso} />}
          {tipo === 'SOLICITACAO' && <><Campo name="prazoEm" rotulo="Prazo de resposta" type="date" />
            <Campo name="encaminhamento" rotulo="Encaminhamento" /></>}
          {tipo === 'AGENDAMENTO' && <><Campo name="inicioEm" rotulo="Data e hora" type="datetime-local" /><Campo name="fimEm" rotulo="Término" type="datetime-local" />
            <Campo name="local" rotulo="Local" maxLength={255} classe="full" /></>}
          {tipo === 'PARTICIPACAO' && <div className="field full">
            {!janela.evento && <EscolherRegistro<Identidade & { status: string }> name="eventoId" rotulo="Evento" consulta={OPCOES_EVENTOS} valor={eventoId}
              escolher={definirEvento} filtrar={item => !['CANCELADO', 'REALIZADO'].includes(item.status)} required />}
            <EstadoConsulta loading={eventoConsulta.loading && !evento} error={eventoConsulta.error} />
            {evento && evento.atividades.length > 0 && <EscolhaAtividadesEvento key={evento.id} evento={evento} />}
          </div>}
          <small className="full">Situação inicial: {rotulo(naturezas[tipo].etapas[0])}.</small>
        </div></fieldset>}
      </div>
    </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}

  </form></Modal>
}

export function CadastroEntidade({ janela, contexto: c }: { janela: Extract<Janela, { tipo: 'lideranca' | 'evento' | 'flag' | 'membro' }>; contexto: ContextoCadastro }) {
  const consulta = useEvento(janela.tipo === 'evento' ? janela.id : undefined)
  const evento = consulta.data?.evento
  const atual = janela.tipo !== 'evento' ? janela.atual : undefined
  const edicao = Boolean(atual || evento)
  const acao = useAcaoApi(c.aviso)
  const titulos = { lideranca: edicao ? 'Editar liderança' : 'Nova liderança', evento: edicao ? 'Editar evento' : 'Novo evento',
    flag: edicao ? 'Editar Flag' : 'Nova Flag', membro: edicao ? 'Editar usuário' : 'Novo usuário' }
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const v = campos(e.currentTarget)
    if (janela.tipo === 'evento') {
      const input = { titulo: v.nome, descricao: v.descricao || null, local: v.local || null, inicioEm: paraApi(v.inicioEm), fimEm: paraApi(v.fimEm),
        atividades: v.atividades.split(/\r?\n/).map(a => a.trim()).filter(Boolean), permiteMultiplasAtividades: v.limite === 'many',
        ...(evento ? { status: v.status } : {}) }
      const resultado = await acao.executar<{ id: string }>(evento ? SALVAR_EVENTO.editar : SALVAR_EVENTO.criar, { input, ...(evento ? { id: evento.id } : {}) }, 'Evento salvo.')
      if (resultado) c.abrirEvento(resultado.valor.id)
      return
    }
    if (janela.tipo === 'lideranca') {
      const input = { nome: v.nome, telefone: v.telefone || null, telefoneSecundario: v.telefoneSecundario || null, email: v.email || null, bairro: v.bairro || null }
      const resultado = await acao.executar<Identidade>(atual ? SALVAR_LIDERANCA.editar : SALVAR_LIDERANCA.criar, { input, ...(atual ? { id: atual.id } : {}) }, 'Liderança salva.')
      if (!resultado) return
      if (janela.voltar) c.abrir({ ...janela.voltar, lideranca: resultado.valor })
      else c.fechar()
      return
    }
    if (janela.tipo === 'flag') {
      const resultado = await acao.executar(atual ? SALVAR_FLAG.editar : SALVAR_FLAG.criar,
        { nome: v.nome, cor: v.cor, ...(atual ? { id: atual.id } : {}) }, 'Flag salva.')
      if (resultado) c.abrir({ tipo: 'flags' })
      return
    }
    const senha = new FormData(e.currentTarget).get('senha')
    const input = { nome: v.nome, email: v.email, papel: v.papel }
    if (await acao.executar(atual ? ALTERAR_MEMBRO : SALVAR_MEMBRO,
      atual ? { id: atual.id, input } : { input: { ...input, senha } }, 'Usuário salvo.')) c.fechar()
  }
  if (janela.tipo === 'evento' && janela.id && !evento) return <Modal titulo="Editar evento" fechar={c.fechar}>
    <EstadoConsulta loading={consulta.loading} error={consulta.error || (!consulta.loading ? new Error('Evento não encontrado.') : undefined)} />
  </Modal>
  return <Modal titulo={titulos[janela.tipo]} fechar={c.fechar} rodape={<RodapeModal formulario="form-modal-entidade" fechar={c.fechar} salvar="Salvar" salvando={acao.salvando} />}><form id="form-modal-entidade" onSubmit={enviar}>
    <div className="modal-body fields"><Campo name="nome" rotulo={janela.tipo === 'evento' ? 'Nome do evento' : janela.tipo === 'flag' ? 'Nome da Flag' : 'Nome completo'}
      defaultValue={evento?.titulo ?? atual?.nome} classe="full" required maxLength={janela.tipo === 'flag' ? 100 : janela.tipo === 'evento' ? 180 : 150} />
      {janela.tipo === 'lideranca' && <><Campo name="telefone" rotulo={rotulosContato.telefone} type="tel" maxLength={30} defaultValue={janela.atual?.telefone ?? undefined} />
        <Campo name="telefoneSecundario" rotulo={rotulosContato.telefoneSecundario} type="tel" maxLength={30} defaultValue={janela.atual?.telefoneSecundario ?? undefined} />
        <Campo name="email" rotulo="E-mail" type="email" defaultValue={janela.atual?.email ?? undefined} /><Campo name="bairro" rotulo="Bairro" maxLength={100} defaultValue={janela.atual?.bairro ?? undefined} /></>}
      {janela.tipo === 'evento' && <>
        <Campo name="inicioEm" rotulo="Início" type="datetime-local" defaultValue={dataFormulario(evento?.inicioEm)} required />
        <Campo name="fimEm" rotulo="Término" type="datetime-local" defaultValue={dataFormulario(evento?.fimEm)} />
        <Campo name="local" rotulo="Local" defaultValue={evento?.local ?? undefined} maxLength={255} classe="full" />
        <label className="field full">Descrição<textarea name="descricao" defaultValue={evento?.descricao ?? undefined} /></label>
        <label className="field full">Atividades opcionais<textarea name="atividades" placeholder="Uma atividade por linha" defaultValue={evento?.atividades.map(a => a.nome).join('\n')} /></label>
        <Selecao rotulo="Seleção por pessoa" name="limite" initial={evento?.permiteMultiplasAtividades ? 'many' : 'one'}>
          <option value="one">Uma atividade</option><option value="many">Uma ou mais atividades</option></Selecao>
        {evento && <Selecao rotulo="Situação" name="status" initial={evento.status}>{['PLANEJADO','CONFIRMADO','REALIZADO','CANCELADO'].map(s => <option key={s} value={s}>{rotulo(s)}</option>)}</Selecao>}
      </>}
      {janela.tipo === 'flag' && <Campo name="cor" rotulo="Cor da Flag" type="color" defaultValue={janela.atual?.cor ?? '#009a6b'} />}
      {janela.tipo === 'membro' && <><Campo name="email" rotulo="E-mail" type="email" defaultValue={janela.atual?.email} required />
        {!janela.atual && <Campo name="senha" rotulo="Senha inicial" type="password" {...atributosNovaSenha} required />}
        <Selecao rotulo="Papel" name="papel" initial={janela.atual?.papel ?? 'ASSESSOR'} required>
          {(Object.keys(papeis) as Papel[]).filter(papel => janela.atual?.id !== c.membro.id || papel === 'LIDER')
            .map(papel => <option key={papel} value={papel}>{papeis[papel]}</option>)}</Selecao></>}
    </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
      </form></Modal>
}
