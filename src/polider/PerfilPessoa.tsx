import { useState } from 'react'
import { ETIQUETAS } from '../hooks/operacoesGabinete'
import { useFlags, usePagina, usePessoa } from '../hooks/useGabinete'
import type { ContextoCadastro } from './Cadastros'
import { dadosPessoa, dataTexto, naturezas, sexosPessoa } from './dados'
import type { Etiqueta } from './dados'
import { FlagsPessoa, FlagsPessoaNaLinha } from './FlagsPessoa'
import { Avatar, Estado, EstadoConsulta, Icone, Paginacao, Tabela, Vazio } from './interface'

export function PerfilPessoa({ id, contexto: c, voltar }: {
  id: string; contexto: ContextoCadastro; voltar: () => void
}) {
  const consulta = usePessoa(id)
  const pessoa = consulta.data?.pessoa
  const flags = useFlags(c.podeGerir && pessoa?.id === id)
  const [pagina, definirPagina] = useState(0)
  const etiquetas = usePagina<Etiqueta>(ETIQUETAS, pagina, { pessoaId: id }, pessoa?.id === id)

  const dados: { rotulo: string; valor: string | null }[] = pessoa ? dadosPessoa.slice(1).map(([campo, rotulo]) => ({
    rotulo, valor: campo === 'dataNascimento'
      ? dataTexto(pessoa.dataNascimento?.slice(0, 10), { dateStyle: 'short' })
      : pessoa[campo],
  })) : []
  if (pessoa) dados.splice(1, 0, { rotulo: 'Sexo', valor: sexosPessoa[pessoa.sexo ?? 'NAO_INFORMADO'] })
  if (pessoa && c.gabinete.plano.permiteLiderancas) dados.push({ rotulo: 'Liderança', valor: pessoa.lideranca?.nome ?? null })

  async function imprimirComprovante() {
    if (!pessoa || pessoa.id !== id) return
    const janela = window.open('', '_blank')
    if (!janela) {
      c.aviso('Permita a abertura de uma nova janela para imprimir o comprovante.')
      return
    }
    janela.opener = null
    let url: string | undefined
    try {
      const { gerarComprovanteCadastro } = await import('./comprovanteCadastro')
      if (janela.closed) return
      const pdf = gerarComprovanteCadastro(c.gabinete.nome, [
        { rotulo: 'Nome completo', valor: pessoa.nomeCadastro ?? pessoa.nome },
        ...dados,
      ])
      pdf.autoPrint({ variant: 'javascript' })
      const endereco = URL.createObjectURL(pdf.output('blob'))
      url = endereco
      janela.location.replace(endereco)
      const acompanharJanela = window.setInterval(() => {
        if (!janela.closed) return
        window.clearInterval(acompanharJanela)
        URL.revokeObjectURL(endereco)
      }, 1000)
    } catch {
      if (url) URL.revokeObjectURL(url)
      janela.close()
      c.aviso('Não foi possível abrir o comprovante para impressão.')
    }
  }

  return <div className="perfil-pessoa">
    <div className="perfil-pessoa-barra">
      <button type="button" className="btn perfil-pessoa-voltar" onClick={voltar}>
        <Icone nome="chevron" />Voltar para Pessoas
      </button>
      {pessoa?.id === id && <div className="perfil-pessoa-acoes">
        {c.podeGerir && pessoa.ativo && <button type="button" className="btn" onClick={() => c.abrir({ tipo: 'acessoPessoa', id })}>Acesso ao app</button>}
        <button type="button" className="btn" onClick={() => c.abrir({ tipo: 'cadastroPessoa', id })}>Editar pessoa</button>
        {pessoa.ativo && <button type="button" className="btn primary" onClick={() => c.abrir({ tipo: 'cadastroEtiqueta', pessoaId: id })}>
          <Icone nome="plus" />Nova etiqueta
        </button>}
        {pessoa.ativo && c.gabinete.plano.permiteMarcacoes && <button type="button" className="btn"
          onClick={() => c.abrir({ tipo: 'cadastroMarcacao', pessoaInicial: pessoa })}>
          <Icone nome="plus" />Nova marcação
        </button>}
        <button type="button" className="btn" title="Imprimir comprovante de cadastro"
          aria-label="Imprimir comprovante de cadastro" onClick={() => void imprimirComprovante()}>
          <Icone nome="printer" />
        </button>
      </div>}
    </div>
    {!pessoa || pessoa.id !== id ? <EstadoConsulta loading={consulta.loading}
      error={consulta.error || (!consulta.loading ? new Error('Pessoa não encontrada.') : undefined)}
      repetir={() => void consulta.refetch()} /> : <>
      <header className="panel perfil-pessoa-cabecalho">
        <div className="perfil-pessoa-topo">
          <div className="perfil-pessoa-identidade">
            <Avatar nome={pessoa.nome} fotoUrl={pessoa.fotoUrl} />
            <div>
              <h1>{pessoa.nome}</h1>
              <div className="perfil-pessoa-selos">
                <span className={`status-pill ${pessoa.ativo ? 'success' : 'warn'}`}>{pessoa.ativo ? 'Ativa' : 'Inativa'}</span>
                {pessoa.cpfPendente && <span className="status-pill warn">CPF pendente</span>}
                {c.podeGerir
                  ? <FlagsPessoaNaLinha pessoa={pessoa} disponiveis={flags.data?.flagsPessoa} aviso={c.aviso} emModal />
                  : pessoa.flags.length > 0 && <FlagsPessoa flags={pessoa.flags} />}
              </div>
            </div>
          </div>
        </div>
        {c.podeGerir && <EstadoConsulta loading={flags.loading && !flags.data} error={flags.error}
          repetir={() => void flags.refetch()} />}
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
