import { useState } from 'react'
import { ETIQUETAS } from '../hooks/operacoesGabinete'
import { usePagina, usePessoa } from '../hooks/useGabinete'
import type { ContextoCadastro } from './Cadastros'
import { dadosPessoa, dataTexto, naturezas } from './dados'
import type { Etiqueta } from './dados'
import { FlagsPessoa } from './FlagsPessoa'
import { Avatar, Estado, EstadoConsulta, Icone, Paginacao, Tabela, Vazio } from './interface'

export function PerfilPessoa({ id, contexto: c, voltar }: {
  id: string; contexto: ContextoCadastro; voltar: () => void
}) {
  const consulta = usePessoa(id)
  const pessoa = consulta.data?.pessoa
  const [pagina, definirPagina] = useState(0)
  const etiquetas = usePagina<Etiqueta>(ETIQUETAS, pagina, { pessoaId: id }, pessoa?.id === id)

  const dados: { rotulo: string; valor: string | null }[] = pessoa ? dadosPessoa.slice(1).map(([campo, rotulo]) => ({
    rotulo, valor: campo === 'dataNascimento'
      ? dataTexto(pessoa.dataNascimento?.slice(0, 10), { dateStyle: 'short' })
      : pessoa[campo],
  })) : []
  if (pessoa && c.gabinete.plano.permiteLiderancas) dados.push({ rotulo: 'Liderança', valor: pessoa.lideranca?.nome ?? null })

  return <div className="perfil-pessoa">
    <button type="button" className="btn perfil-pessoa-voltar" onClick={voltar}>
      <Icone nome="chevron" />Voltar para Pessoas
    </button>
    {!pessoa || pessoa.id !== id ? <EstadoConsulta loading={consulta.loading}
      error={consulta.error || (!consulta.loading ? new Error('Pessoa não encontrada.') : undefined)}
      repetir={() => void consulta.refetch()} /> : <>
      <header className="panel perfil-pessoa-cabecalho">
        <div className="perfil-pessoa-topo">
          <div className="perfil-pessoa-identidade">
            <Avatar nome={pessoa.nome} />
            <div>
              <h1>{pessoa.nome}</h1>
              <div className="perfil-pessoa-selos">
                <span className={`status-pill ${pessoa.ativo ? 'success' : 'warn'}`}>{pessoa.ativo ? 'Ativa' : 'Inativa'}</span>
                {pessoa.cpfPendente && <span className="status-pill warn">CPF pendente</span>}
                {pessoa.flags.length > 0 && <FlagsPessoa flags={pessoa.flags} />}
              </div>
            </div>
          </div>
          <div className="perfil-pessoa-acoes">
            {c.podeGerir && pessoa.ativo && <button type="button" className="btn" onClick={() => c.abrir({ tipo: 'acessoPessoa', id })}>Acesso ao app</button>}
            <button type="button" className="btn" onClick={() => c.abrir({ tipo: 'cadastroPessoa', id })}>Editar pessoa</button>
            {pessoa.ativo && <button type="button" className="btn primary" onClick={() => c.abrir({ tipo: 'cadastroEtiqueta', pessoaId: id })}>
              <Icone nome="plus" />Nova etiqueta
            </button>}
          </div>
        </div>
        <dl className="detail-grid perfil-pessoa-dados">
          {dados.map(({ rotulo, valor }) => <div key={rotulo}><dt>{rotulo}</dt><dd>{valor || 'Não informado'}</dd></div>)}
        </dl>
      </header>
      <section className="panel perfil-pessoa-etiquetas" aria-labelledby="perfil-pessoa-etiquetas">
        <div className="panel-heading"><h2 id="perfil-pessoa-etiquetas">Etiquetas da pessoa</h2></div>
        <EstadoConsulta loading={etiquetas.loading && !etiquetas.data} error={etiquetas.error}
          repetir={() => void etiquetas.refetch()} />
        {etiquetas.itens.length > 0 && <Tabela colunas={['Etiqueta', 'Situação', 'Emissão']}>
          {etiquetas.itens.map(etiqueta => <tr key={etiqueta.id}>
            <td><button type="button" className="table-link" onClick={() => c.abrir({ tipo: 'etiqueta', id: etiqueta.id })}>
              {naturezas[etiqueta.tipo].nome}<small>Protocolo {etiqueta.protocolo}</small>
            </button></td>
            <td><div className="etiqueta-situacao"><Estado etiqueta={etiqueta} />
              {etiqueta.atendimento?.validadoEm && <span className="status-pill success">Validado</span>}
            </div></td>
            <td>{dataTexto(etiqueta.criadoEm, { dateStyle: 'short' })}</td>
          </tr>)}
        </Tabela>}
        {!etiquetas.loading && !etiquetas.error && !etiquetas.itens.length && <Vazio titulo="Nenhuma etiqueta emitida para esta pessoa." />}
        <Paginacao pagina={pagina} definir={definirPagina} temMais={etiquetas.temMais} loading={etiquetas.loading} />
      </section>
    </>}
  </div>
}
