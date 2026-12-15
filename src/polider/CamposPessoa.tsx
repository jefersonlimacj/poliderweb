import { gql } from '@apollo/client'
import { useApolloClient } from '@apollo/client/react'
import { useAcaoApi } from '../hooks/useGabinete'
import type { ContextoCadastro } from './Cadastros'
import { dadosPessoa, type CampoObrigatorioPessoa } from './dados'
import { Modal, RodapeModal } from './interface'

const DEFINIR_CAMPOS = gql`
  mutation DefinirCamposObrigatoriosPessoa($campos: [CampoObrigatorioPessoa!]!) {
    item: definirCamposObrigatoriosPessoa(campos: $campos)
  }
`

export function CamposPessoa({ contexto: c }: { contexto: ContextoCadastro }) {
  const acao = useAcaoApi(c.aviso)
  const client = useApolloClient()
  const campos: { nome: CampoObrigatorioPessoa; rotulo: string }[] = dadosPessoa.flatMap(
    ([nome, rotulo]) => nome === 'cpf' ? [] : [{ nome, rotulo }],
  )
  if (c.gabinete.plano.permiteLiderancas) campos.push({ nome: 'liderancaId', rotulo: 'Liderança' })
  const obrigatorios = new Set(c.gabinete.camposObrigatoriosPessoa)

  return <Modal titulo="Campos obrigatórios" legenda="CADASTRO DE PESSOAS" fechar={c.fechar} rodape={<RodapeModal formulario="form-modal-campos-pessoa" fechar={c.fechar} salvar="Salvar campos" salvando={acao.salvando} />}>
    <form id="form-modal-campos-pessoa" onSubmit={async e => {
      e.preventDefault()
      const selecionados = new FormData(e.currentTarget).getAll('campos')
      const resultado = await acao.executar<CampoObrigatorioPessoa[]>(DEFINIR_CAMPOS,
        { campos: selecionados }, 'Campos obrigatórios atualizados.')
      if (!resultado) return
      client.cache.modify({ id: client.cache.identify({ __typename: 'Tenant', id: c.gabinete.id }),
        fields: { camposObrigatoriosPessoa: () => resultado.valor } })
      c.fechar()
    }}>
      <div className="modal-body">
        <p className="form-intro">O CPF é sempre obrigatório. Selecione os outros campos que a equipe deve preencher no cadastro e na importação.</p>
        <div className="campos-pessoa-config">
          {campos.map(({ nome, rotulo }) => <label key={nome}>
            <input type="checkbox" name="campos" value={nome} defaultChecked={obrigatorios.has(nome)} /> {rotulo}
          </label>)}
        </div>
      </div>
      {acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}

    </form>
  </Modal>
}
