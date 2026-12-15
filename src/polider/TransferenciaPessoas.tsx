import { gql } from '@apollo/client'
import { useApolloClient, useMutation } from '@apollo/client/react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Identidade } from './dados'
import { Campo, Modal, RodapeModal } from './interface'
import { SeletorLideranca } from './SeletorLideranca'

const EXPORTAR = gql`
  query ExportarPessoasCsv($modelo: Boolean!) { exportarPessoasCsv(modelo: $modelo) }
`
const IMPORTAR = gql`
  mutation ImportarPessoasCsv($csv: String!, $liderancaPadraoId: ID, $confirmar: Boolean!, $recuperarZeroCpf: Boolean!) {
    importarPessoasCsv(csv: $csv, liderancaPadraoId: $liderancaPadraoId, confirmar: $confirmar, recuperarZeroCpf: $recuperarZeroCpf) {
      total novas existentes criadas atualizadas semAlteracao cpfsComZeroRestaurado totalErros colunasIgnoradas
      erros { linha mensagem }
    }
  }
`
type Resultado = {
  total: number; novas: number; existentes: number; criadas: number; atualizadas: number; semAlteracao: number; totalErros: number
  cpfsComZeroRestaurado: number; colunasIgnoradas: string[]; erros: { linha: number | null; mensagem: string }[]
}
type ImportarVariaveis = { csv: string; liderancaPadraoId: string | null; confirmar: boolean; recuperarZeroCpf: boolean }
const limiteArquivo = 2 * 1024 * 1024

function mensagem(erro: unknown) {
  return erro instanceof Error ? erro.message : 'Não foi possível concluir a operação.'
}

function baixarArquivo(conteudo: string, nome: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function TransferenciaPessoas({ permiteLiderancas, exigeLideranca, aoImportar }: {
  permiteLiderancas: boolean; exigeLideranca: boolean; aoImportar: (quantidade: number) => void
}) {
  const client = useApolloClient()
  const [aberta, definirAberta] = useState(false)
  const [baixando, definirBaixando] = useState(false)
  const [erro, definirErro] = useState('')

  async function baixar(modelo: boolean) {
    if (baixando) return
    definirBaixando(true)
    definirErro('')
    try {
      const { data } = await client.query<{ exportarPessoasCsv: string }>({
        query: EXPORTAR, variables: { modelo }, fetchPolicy: 'no-cache',
      })
      if (!data) throw new Error('A API não retornou o CSV.')
      baixarArquivo(data.exportarPessoasCsv, modelo ? 'modelo-pessoas.csv' : 'pessoas.csv')
    } catch (falha) {
      definirErro(mensagem(falha))
    } finally {
      definirBaixando(false)
    }
  }

  return <>
    <button className="btn" type="button" onClick={() => { definirErro(''); definirAberta(true) }}>Importar CSV</button>
    <button className="btn" type="button" disabled={baixando} onClick={() => void baixar(false)}>
      {baixando && !aberta ? 'Gerando CSV…' : 'Exportar CSV'}
    </button>
    {!aberta && erro && <span role="alert" className="form-error">{erro}</span>}
    {aberta && <ImportacaoPessoas permiteLiderancas={permiteLiderancas} exigeLideranca={exigeLideranca}
      fechar={() => { definirAberta(false); definirErro('') }}
      baixarModelo={() => void baixar(true)} baixando={baixando} erroModelo={erro} aoImportar={aoImportar} />}
  </>
}

function ImportacaoPessoas({ permiteLiderancas, exigeLideranca, fechar, baixarModelo, baixando, erroModelo, aoImportar }: {
  permiteLiderancas: boolean; exigeLideranca: boolean
  fechar: () => void; baixarModelo: () => void; baixando: boolean; erroModelo: string
  aoImportar: (quantidade: number) => void
}) {
  const [arquivo, definirArquivo] = useState<File | null>(null)
  const [recuperarZeroCpf, definirRecuperarZeroCpf] = useState(false)
  const [lideranca, definirLideranca] = useState<Identidade | null>(null)
  const [previa, definirPrevia] = useState<{ csv: string; resultado: Resultado } | null>(null)
  const [concluida, definirConcluida] = useState(false)
  const [ocupada, definirOcupada] = useState(false)
  const [erro, definirErro] = useState('')
  const [importar] = useMutation<{ importarPessoasCsv: Resultado }, ImportarVariaveis>(IMPORTAR)
  const resultado = previa?.resultado
  const podeConfirmar = Boolean(resultado && !resultado.totalErros &&
    resultado.novas + resultado.existentes > resultado.semAlteracao)

  function limparPrevia() {
    definirPrevia(null)
    definirErro('')
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!arquivo || ocupada || concluida) return
    const confirmar = previa !== null && podeConfirmar
    definirOcupada(true)
    definirErro('')
    try {
      if (arquivo.size > limiteArquivo) throw new Error('Escolha um arquivo CSV de até 2 MB.')
      let csv = previa?.csv
      if (csv === undefined) {
        const bytes = await arquivo.arrayBuffer()
        try {
          csv = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
        } catch {
          throw new Error('Salve o arquivo como CSV UTF-8 e selecione-o novamente.')
        }
      }
      const { data } = await importar({ variables: { csv, liderancaPadraoId: lideranca?.id ?? null, confirmar, recuperarZeroCpf } })
      const retorno = data?.importarPessoasCsv
      if (!retorno) throw new Error('A API não confirmou a operação.')
      definirPrevia({ csv, resultado: retorno })
      if (confirmar && !retorno.totalErros) {
        definirConcluida(true)
        if (retorno.criadas + retorno.atualizadas) aoImportar(retorno.criadas + retorno.atualizadas)
      }
    } catch (falha) {
      definirErro(mensagem(falha))
    } finally {
      definirOcupada(false)
    }
  }

  return <Modal titulo="Importar pessoas" legenda="CADASTRO" fechar={fechar} rodape={<RodapeModal formulario="form-modal-importacao" fechar={fechar} salvar={concluida ? undefined : podeConfirmar ? 'Confirmar importação' : 'Validar CSV'}
        salvando={ocupada} />}>
    <form id="form-modal-importacao" onSubmit={enviar}>
      <div className="modal-body pessoas-csv">
        {!concluida && <>
          <p className="form-intro">Use um CSV UTF-8 de até 2 MB e 5.000 pessoas. Use DD/MM/AAAA ou AAAA-MM-DD para datas.</p>
          <p className="form-intro">Informe o CPF em cada linha. Os campos preenchidos atualizam os cadastros encontrados pelo CPF.</p>
          <button className="btn" type="button" disabled={baixando} onClick={baixarModelo}>
            {baixando ? 'Gerando modelo…' : 'Baixar modelo CSV'}
          </button>
          <fieldset className="pessoas-csv-campos" disabled={ocupada}>
            <Campo name="arquivo" rotulo="Arquivo CSV" type="file" accept=".csv,text/csv" required
              onChange={e => { definirArquivo(e.target.files?.[0] ?? null); limparPrevia() }} />
            <label><input type="checkbox" checked={recuperarZeroCpf}
              onChange={e => { definirRecuperarZeroCpf(e.target.checked); limparPrevia() }} /> Restaurar o zero inicial dos CPFs com 10 dígitos</label>
            {permiteLiderancas && <div>
              <SeletorLideranca rotulo="Liderança padrão" valor={lideranca} obrigatorio={false} erro={false}
                escolher={item => { definirLideranca(item); limparPrevia() }} />
              <p className="form-intro">{exigeLideranca
                ? 'Cada pessoa precisa de liderança. Use a opção padrão para cadastros sem liderança no arquivo ou no sistema.'
                : 'A liderança padrão é usada quando o arquivo e o cadastro estão sem liderança.'}</p>
            </div>}
          </fieldset>
        </>}
        {resultado && <div className="pessoas-csv-resultado" aria-live="polite">
          {concluida ? <p><strong>{resultado.criadas} pessoa(s) criada(s) e {resultado.atualizadas} atualizada(s).</strong></p>
            : <p>{resultado.total} pessoa(s) no arquivo. <strong>{resultado.novas} nova(s) e {resultado.existentes - resultado.semAlteracao} atualização(ões).</strong></p>}
          {resultado.semAlteracao > 0 && <p>{resultado.semAlteracao} cadastro(s) sem alterações.</p>}
          {resultado.cpfsComZeroRestaurado > 0 && <p>
            CPFs com zero inicial restaurado — {resultado.cpfsComZeroRestaurado}.
          </p>}
          {resultado.colunasIgnoradas.length > 0 && <p>Colunas ignoradas — {resultado.colunasIgnoradas.join(', ')}.</p>}
          {resultado.totalErros > 0 && <>
            <p><strong>{resultado.totalErros} pendência(s).</strong> Corrija os dados e valide o arquivo novamente.</p>
            <ul>{resultado.erros.map((item, indice) => <li key={indice}>
              {item.linha !== null ? `Linha ${item.linha} — ` : ''}{item.mensagem}
            </li>)}</ul>
          </>}
        </div>}
      </div>
      {(erro || erroModelo) && <p className="form-error" role="alert">{erro || erroModelo}</p>}

    </form>
  </Modal>
}
