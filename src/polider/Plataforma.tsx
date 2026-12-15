import { useState } from 'react'
import { campos } from './formulario'
import { Link } from 'react-router-dom'
import type { FormEvent } from 'react'
import { atributosNovaSenha } from '../componentes/atributosNovaSenha'
import {
  ATIVAR, BLOQUEAR, CRIAR_GABINETE, CRIAR_LIDER, CRIAR_SELLER, EDITAR_GABINETE, EDITAR_SELLER, GRAVAR_PLANO, MUDAR_PLANO,
  OPCOES_PLANOS, STATUS_SELLER, useGabinetesApi, useIdentidadePlataforma, usePlanosApi, useSellersApi,
} from '../hooks/usePlataformaApi'
import type { ContaPlataforma } from '../hooks/usePlataformaApi'
import { useAcaoApi } from '../hooks/useGabinete'
import { dataTexto, paraApi, rotulo, rotulosContato } from './dados'
import type { Gabinete, Plano } from './dados'
import { EscolherRegistro } from './EscolherRegistro'
import { Campo, EstadoConsulta, Logo, Modal, Paginacao, RodapeModal, Tabela, Vazio } from './interface'
import { ZonaPerigosaGabinete } from './ZonaPerigosaGabinete'

const recursos = [
  ['permiteAgenda', 'Agenda e agendamentos'], ['permiteMarcacoes', 'Marcações'],
  ['permiteEventos', 'Eventos e participação'], ['permiteLiderancas', 'Lideranças'],
  ['exigeLideranca', 'Exige liderança'], ['permiteUploads', 'Envio de arquivos'], ['permiteRelatorios', 'Relatórios'],
] as const
type AcaoGabinete = 'dados' | 'plano' | 'licenca' | 'bloquear' | 'lider'
const numero = new Intl.NumberFormat('pt-BR')

function PlanoForm({ item, fechar, aviso }: { item?: Plano; fechar: () => void; aviso: (texto: string) => void }) {
  const acao = useAcaoApi(aviso)
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const v = campos(e.currentTarget)
    const input = {
      nome: v.nome, ...(item ? {} : { codigo: v.codigo }), limiteUsuarios: Number(v.limiteUsuarios),
      limitePessoas: v.limitePessoas ? Number(v.limitePessoas) : null,
      limiteAtendimentosMensais: v.limiteAtendimentosMensais ? Number(v.limiteAtendimentosMensais) : null,
      limiteArmazenamentoMB: Number(v.limiteArmazenamentoMB),
      ...Object.fromEntries(recursos.map(([chave]) => [chave, Boolean(v[chave])])),
    }
    const variaveis = item ? {
      id: item.id,
      input: Object.fromEntries(Object.entries(input).filter(([campo, valor]) => item[campo as keyof Plano] !== valor)),
    } : { input }
    if (await acao.executar(item ? GRAVAR_PLANO.editar : GRAVAR_PLANO.novo, variaveis, 'Plano salvo.')) fechar()
  }
  return <Modal titulo={item ? 'Editar plano' : 'Cadastrar plano'} fechar={fechar} rodape={<RodapeModal formulario="form-modal-plano" fechar={fechar} salvar="Salvar plano" salvando={acao.salvando} />}><form id="form-modal-plano" onSubmit={enviar}>
    <div className="modal-body fields"><Campo name="nome" rotulo="Nome" defaultValue={item?.nome} required maxLength={100} />
      {!item && <Campo name="codigo" rotulo="Código" maxLength={50} required />}
      <Campo name="limiteUsuarios" rotulo="Limite de usuários" type="number" min={1} defaultValue={item?.limiteUsuarios} required />
      <Campo name="limitePessoas" rotulo="Limite de pessoas" type="number" min={0} defaultValue={item?.limitePessoas ?? undefined} />
      <Campo name="limiteAtendimentosMensais" rotulo="Limite mensal de atendimentos" type="number" min={0} defaultValue={item?.limiteAtendimentosMensais ?? undefined} />
      <Campo name="limiteArmazenamentoMB" rotulo="Armazenamento em MB" type="number" min={0} defaultValue={item?.limiteArmazenamentoMB} required />
      <fieldset className="event-choices full"><legend>Recursos</legend>{recursos.map(([chave, texto]) =>
        <label key={chave}><input type="checkbox" name={chave} defaultChecked={item?.[chave]} /> {texto}</label>)}</fieldset>
    </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
  </form></Modal>
}

function Planos({ owner, aviso }: { owner: boolean; aviso: (texto: string) => void }) {
  const [pagina, definirPagina] = useState(0)
  const [form, definirForm] = useState<{ plano?: Plano } | null>(null)
  const consulta = usePlanosApi(pagina)
  const acao = useAcaoApi(aviso)
  return <section className="panel event-overview"><h2>Planos e recursos</h2>
    {owner && <button className="btn primary" onClick={() => definirForm({})}>Cadastrar plano</button>}
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    <div className="team-metrics">{consulta.itens.map(p => <div key={p.id}><h3>{p.nome}</h3>
      <p>{p.codigo} · {p.ativo ? 'Ativo' : 'Inativo'}</p><ul><li>{p.limiteUsuarios} usuários</li>
        <li>{p.limiteAtendimentosMensais === null ? 'Atendimentos sem limite mensal' :
          p.limiteAtendimentosMensais === 0 ? 'Atendimentos indisponíveis' : p.limiteAtendimentosMensais + ' atendimentos por mês'}</li>
        {recursos.filter(([chave]) => p[chave]).map(([chave, texto]) => <li key={chave}>{texto}</li>)}</ul>
      {owner && <div className="actions"><button className="btn" onClick={() => definirForm({ plano: p })}>Editar</button>
        <button className="btn" disabled={acao.salvando} onClick={() => void acao.executar(GRAVAR_PLANO.editar, { id: p.id, input: { ativo: !p.ativo } }, 'Disponibilidade do plano atualizada.')}>
          {p.ativo ? 'Desativar' : 'Ativar'}</button></div>}</div>)}</div>
    {!consulta.loading && !consulta.error && !consulta.itens.length && <Vazio titulo="Nenhum plano cadastrado." />}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={consulta.temMais} loading={consulta.loading} />
    {form && <PlanoForm item={form.plano} aviso={aviso} fechar={() => definirForm(null)} />}
  </section>
}

function GabineteForm({ item, tipo, fechar, aviso }: { item?: Gabinete; tipo: AcaoGabinete; fechar: () => void; aviso: (texto: string) => void }) {
  const acao = useAcaoApi(aviso)
  const [planoId, definirPlano] = useState(item?.plano.id ?? '')
  const [emTeste, definirEmTeste] = useState(false)
  const titulos = { dados: item ? 'Editar gabinete' : 'Cadastrar gabinete', plano: 'Alterar plano',
    licenca: 'Liberar licença', bloquear: 'Bloquear licença', lider: 'Provisionar líder' }
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const v = campos(e.currentTarget)
    const senha = new FormData(e.currentTarget).get('senha')
    const id = item?.id
    const dados = { nome: v.nome, emailContato: v.emailContato || null, telefoneContato: v.telefoneContato || null }
    const operacao = tipo === 'dados' ? item ? EDITAR_GABINETE : CRIAR_GABINETE :
      tipo === 'plano' ? MUDAR_PLANO : tipo === 'licenca' ? ATIVAR : tipo === 'bloquear' ? BLOQUEAR : CRIAR_LIDER
    const variaveis = tipo === 'dados' ? item ? { id, input: dados } : { input: { ...dados, slug: v.slug, planoId: planoId || undefined } } :
      tipo === 'plano' ? { tenantId: id, planoId } : tipo === 'licenca' ? { id, expiraEm: paraApi(v.expiraEm), emTeste: Boolean(v.emTeste) } :
      tipo === 'bloquear' ? { id, motivo: v.motivo } : { input: { tenantId: id, nome: v.nome, email: v.email, senha } }
    if (await acao.executar(operacao, variaveis, 'Gabinete atualizado.')) fechar()
  }
  return <Modal titulo={titulos[tipo]} fechar={fechar} rodape={<RodapeModal formulario="form-modal-plataforma" fechar={fechar} salvar="Salvar" salvando={acao.salvando} />}><form id="form-modal-plataforma" onSubmit={enviar}><div className="modal-body fields">
    {tipo === 'dados' && <><Campo name="nome" rotulo="Nome do gabinete" defaultValue={item?.nome} required maxLength={150} />
      {!item && <Campo name="slug" rotulo="Identificador do gabinete" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="nome-do-gabinete" required />}
      <Campo name="emailContato" rotulo="E-mail de contato" type="email" defaultValue={item?.emailContato ?? undefined} />
      <Campo name="telefoneContato" rotulo={rotulosContato.telefone} type="tel" defaultValue={item?.telefoneContato ?? undefined} /></>}
    {(tipo === 'plano' || (tipo === 'dados' && !item)) && <div className="full"><EscolherRegistro consulta={OPCOES_PLANOS} rotulo="Plano"
      name="planoId" valor={planoId} escolher={definirPlano} inicial={item?.plano} pesquisavel={false} required /></div>}
    {tipo === 'licenca' && <><Campo name="expiraEm" rotulo="Data de expiração" type="datetime-local" required={emTeste} />
      <label><input type="checkbox" name="emTeste" checked={emTeste} onChange={e => definirEmTeste(e.target.checked)} /> Licença em teste</label></>}
    {tipo === 'bloquear' && <Campo name="motivo" rotulo="Motivo" maxLength={255} classe="full" required />}
    {tipo === 'lider' && <><Campo name="nome" rotulo="Nome" required /><Campo name="email" rotulo="E-mail" type="email" required />
      <Campo name="senha" rotulo="Senha inicial" type="password" {...atributosNovaSenha} required /></>}
  </div>{acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}</form></Modal>
}
function MetricaGabinete({ rotulo, valor, limite, descricao }: {
  rotulo: string
  valor: number
  limite?: number | null
  descricao?: string
}) {
  return <div className="gabinete-indicador">
    <dt>{rotulo}</dt>
    <dd>
      <strong>{numero.format(valor)}</strong>
      {limite != null && <span> / {numero.format(limite)}</span>}
      {typeof limite === 'number' && limite > 0 && <progress max={limite} value={Math.min(valor, limite)}
        aria-label={rotulo + ': ' + numero.format(valor) + ' de ' + numero.format(limite)}
        className={valor >= limite ? 'gabinete-limite-atingido' : undefined} />}
      {limite === null && <small>Sem limite no plano</small>}
      {descricao && <small>{descricao}</small>}
    </dd>
  </div>
}

function Gabinetes({ owner, aviso }: { owner: boolean; aviso: (texto: string) => void }) {
  const [pagina, definirPagina] = useState(0)
  const [form, definirForm] = useState<{ item?: Gabinete; tipo: AcaoGabinete } | null>(null)
  const [gabineteEmRisco, definirGabineteEmRisco] = useState<Gabinete | null>(null)
  const consulta = useGabinetesApi(pagina)
  return <section className="panel event-overview"><h2>Gabinetes</h2><button className="btn primary" onClick={() => definirForm({ tipo: 'dados' })}>Cadastrar gabinete</button>
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {consulta.itens.length > 0 && <div className="gabinetes-plataforma">
      {consulta.itens.map(({ gabinete: t, uso }) => <article className="gabinete-cartao" aria-labelledby={'gabinete-' + t.id} key={t.id}>
        <header className="gabinete-cartao-topo">
          <div>
            <h3 id={'gabinete-' + t.id}>{t.nome}</h3>
            <p className="gabinete-identificacao">{t.slug} <span className="status-pill">{rotulo(t.status)}</span></p>
          </div>
          <dl className="gabinete-contrato">
            <div><dt>Plano</dt><dd>{t.plano.nome}</dd></div>
            <div>
              <dt>Licença</dt>
              <dd>{t.licenca ? rotulo(t.licenca.status) : 'Sem licença'}</dd>
              {t.licenca?.expiraEm && <dd>Até {dataTexto(t.licenca.expiraEm, { dateStyle: 'medium' })}</dd>}
            </div>
          </dl>
        </header>
        <dl className="gabinete-indicadores">
          <MetricaGabinete rotulo="Usuários ativos" valor={uso.usuariosAtivos} limite={t.plano.limiteUsuarios}
            descricao={numero.format(uso.usuariosCadastrados) + (uso.usuariosCadastrados === 1 ? ' usuário cadastrado' : ' usuários cadastrados')} />
          <MetricaGabinete rotulo="Pessoas ativas" valor={uso.pessoasAtivas} limite={t.plano.limitePessoas} />
          <MetricaGabinete rotulo="Atendimentos no mês" valor={uso.atendimentosNoMes} limite={t.plano.limiteAtendimentosMensais}
            descricao={t.plano.limiteAtendimentosMensais === 0 ? 'Indisponível no plano' : undefined} />
          <MetricaGabinete rotulo="Etiquetas emitidas" valor={uso.etiquetasEmitidas} />
          <MetricaGabinete rotulo="Marcações registradas" valor={uso.marcacoesRegistradas}
            descricao={t.plano.permiteMarcacoes ? undefined : 'Desativadas no plano'} />
        </dl>
        {owner && <footer className="actions gabinete-cartao-acoes">{([
          ['dados', 'Editar'], ['plano', 'Alterar plano'], ['licenca', 'Liberar licença'], ['bloquear', 'Bloquear'], ['lider', 'Provisionar líder'],
        ] as const).map(([tipo, titulo]) => <button key={tipo} type="button" className="btn" onClick={() => definirForm({ item: t, tipo })}>{titulo}</button>)}
          <button type="button" className="btn gabinete-perigo" onClick={() => definirGabineteEmRisco(t)}>Zona perigosa</button>
        </footer>}
      </article>)}
    </div>}
    {!consulta.loading && !consulta.error && !consulta.itens.length && <Vazio titulo="Nenhum gabinete cadastrado." />}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={consulta.temMais} loading={consulta.loading} />
    {form && <GabineteForm item={form.item} tipo={form.tipo} aviso={aviso} fechar={() => definirForm(null)} />}
    {owner && gabineteEmRisco && <ZonaPerigosaGabinete gabinete={gabineteEmRisco} aviso={aviso}
      fechar={() => definirGabineteEmRisco(null)}
      aposExcluir={() => { if (pagina > 0 && consulta.itens.length <= 1) definirPagina(pagina - 1) }} />}
  </section>
}
function Sellers({ aviso }: { aviso: (texto: string) => void }) {
  const [pagina, definirPagina] = useState(0)
  const [form, definirForm] = useState<{ item?: ContaPlataforma } | null>(null)
  const consulta = useSellersApi(pagina)
  const acao = useAcaoApi(aviso)
  const item = form?.item
  return <section className="panel event-overview"><h2>Sellers</h2><button className="btn primary" onClick={() => definirForm({})}>Cadastrar Seller</button>
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error} repetir={() => void consulta.refetch()} />
    {consulta.itens.length ? <Tabela colunas={['Nome', 'E-mail', 'Acesso', 'Ações']}>{consulta.itens.map(s => <tr key={s.id}>
      <td>{s.nome}</td><td>{s.email}</td><td>{s.ativo ? 'Ativo' : 'Inativo'}</td><td><button className="btn" onClick={() => definirForm({ item: s })}>Editar</button>{' '}
        <button className="btn" disabled={acao.salvando} onClick={() => void acao.executar(STATUS_SELLER, { id: s.id, ativo: !s.ativo }, 'Acesso atualizado.')}>
          {s.ativo ? 'Desativar' : 'Ativar'}</button></td></tr>)}</Tabela> : !consulta.loading && !consulta.error && <Vazio titulo="Nenhum Seller cadastrado." />}
    <Paginacao pagina={pagina} definir={definirPagina} temMais={consulta.temMais} loading={consulta.loading} />
    {acao.erro && !form && <p role="alert" className="form-error">{acao.erro}</p>}
    {form && <Modal titulo={item ? 'Editar Seller' : 'Cadastrar Seller'} fechar={() => definirForm(null)} rodape={<RodapeModal formulario="form-modal-seller" fechar={() => definirForm(null)} salvar="Salvar Seller" salvando={acao.salvando} />}><form id="form-modal-seller" onSubmit={async e => {
      e.preventDefault()
      const v = campos(e.currentTarget)
      const input = { nome: v.nome, email: v.email, ...(item ? {} : { senha: new FormData(e.currentTarget).get('senha') }) }
      if (await acao.executar(item ? EDITAR_SELLER : CRIAR_SELLER, { input, ...(item ? { id: item.id } : {}) }, 'Seller salvo.')) definirForm(null)
    }}><div className="modal-body fields"><Campo name="nome" rotulo="Nome" required defaultValue={item?.nome} />
      <Campo name="email" rotulo="E-mail" type="email" required defaultValue={item?.email} />
      {!item && <Campo name="senha" rotulo="Senha inicial" type="password" {...atributosNovaSenha} required />}
    </div>{acao.erro && <p role="alert" className="form-error">{acao.erro}</p>}
      </form></Modal>}
  </section>
}
export function Plataforma({ sair }: { sair: () => void }) {
  const consulta = useIdentidadePlataforma()
  const [mensagem, definirMensagem] = useState('')
  const conta = consulta.data?.meuUsuarioPlataforma
  return <main className="plataforma-web"><header className="plataforma-header">
    <div>
      <Link to="/" className="plataforma-marca" aria-label="Políder, página inicial"><Logo /></Link>
      <h1>Administração da plataforma</h1>
      {conta && <p>{conta.nome} · {conta.papel === 'OWNER' ? 'Owner' : 'Seller'}</p>}
    </div>
    <div className="actions">
      <Link className="btn" to="/sistema/entrar">Acesso do gabinete</Link>
      <button className="btn" onClick={sair}>Sair da plataforma</button>
    </div>
  </header>
    <EstadoConsulta loading={consulta.loading && !conta} error={consulta.error} repetir={() => void consulta.refetch()} />
    {mensagem && <p role="status">{mensagem}</p>}
    {conta && <><Planos owner={conta.papel === 'OWNER'} aviso={definirMensagem} />
      <Gabinetes owner={conta.papel === 'OWNER'} aviso={definirMensagem} />
      {conta.papel === 'OWNER' && <Sellers aviso={definirMensagem} />}</>}
  </main>
}
