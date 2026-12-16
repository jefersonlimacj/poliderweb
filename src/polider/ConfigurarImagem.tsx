import { useState } from 'react'
import { gql } from '@apollo/client'
import { useAcaoApi } from '../hooks/useGabinete'
import { CampoImagem } from './CampoImagem'

export const ALTERAR_MINHA_FOTO = gql`
  mutation AlterarMinhaFoto($imagem: String) { item: alterarMinhaFoto(fotoBase64: $imagem) { id fotoUrl } }
`
export const ALTERAR_LOGO_GABINETE = gql`
  mutation AlterarLogoGabinete($imagem: String) { item: alterarLogoGabinete(logoBase64: $imagem) { id logoUrl } }
`

export function ConfigurarImagem({ rotulo, atual, mutacao, aviso }: {
  rotulo: string; atual?: string | null; mutacao: typeof ALTERAR_MINHA_FOTO; aviso: (mensagem: string) => void
}) {
  const [valor, escolher] = useState<string | null>()
  const [processando, definirProcessando] = useState(false)
  const acao = useAcaoApi(aviso)

  return <form className="configuracao-imagem" onSubmit={async evento => {
    evento.preventDefault()
    if (valor === undefined || processando) return
    if (await acao.executar(mutacao, { imagem: valor }, 'Imagem atualizada.')) escolher(undefined)
  }}>
    <CampoImagem rotulo={rotulo} atual={atual} valor={valor} escolher={escolher} processando={processando}
      definirProcessando={definirProcessando} bloqueado={acao.salvando} />
    {acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    <button type="submit" className="btn" disabled={valor === undefined || processando || acao.salvando}>
      {acao.salvando ? 'Salvando…' : 'Salvar imagem'}
    </button>
  </form>
}
