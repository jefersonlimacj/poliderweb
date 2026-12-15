import { useState } from 'react'
import { CRIAR_CANAL_ATENDIMENTO } from '../hooks/operacoesGabinete'
import { useAcaoApi, useCanaisAtendimento } from '../hooks/useGabinete'
import type { Identidade } from './dados'
import { Campo, EstadoConsulta } from './interface'

export function CampoCanalAtendimento({ podeGerir, aviso }: {
  podeGerir: boolean
  aviso: (mensagem: string) => void
}) {
  const consulta = useCanaisAtendimento()
  const acao = useAcaoApi(aviso)
  const [canal, definirCanal] = useState('')
  const [cadastrando, definirCadastrando] = useState(false)
  const [nome, definirNome] = useState('')
  const [novos, definirNovos] = useState<Identidade[]>([])
  const cadastrados = consulta.data?.canaisAtendimento ?? []
  const opcoes = [...cadastrados, ...novos.filter(novo => !cadastrados.some(item => item.id === novo.id))]

  async function cadastrar() {
    if (!nome.trim()) return
    const resultado = await acao.executar<Identidade>(CRIAR_CANAL_ATENDIMENTO, { nome }, 'Canal cadastrado.')
    if (!resultado) return
    definirNovos(anteriores => [...anteriores, resultado.valor])
    definirCanal(resultado.valor.nome)
    definirNome('')
    definirCadastrando(false)
  }

  return <div className="field full">
    <label className="field">Canal
      <select name="canal" value={canal} onChange={evento => definirCanal(evento.target.value)}>
        <option value="">Sem canal</option>
        {opcoes.map(item => <option key={item.id} value={item.nome}>{item.nome}</option>)}
      </select>
    </label>
    <EstadoConsulta loading={consulta.loading && !consulta.data} error={consulta.error}
      repetir={() => void consulta.refetch()} />
    {!consulta.loading && !consulta.error && !opcoes.length && <small>Nenhum canal cadastrado.</small>}
    {podeGerir && <button type="button" className="inline-create" aria-expanded={cadastrando}
      disabled={acao.salvando} onClick={() => definirCadastrando(!cadastrando)}>
      {cadastrando ? 'Fechar cadastro de canal' : '+ Cadastrar canal'}
    </button>}
    {cadastrando && <div className="field">
      <Campo rotulo="Nome do novo canal" maxLength={60} value={nome}
        onChange={evento => definirNome(evento.target.value)} onKeyDown={evento => {
          if (evento.key !== 'Enter' || evento.nativeEvent.isComposing) return
          evento.preventDefault()
          void cadastrar()
        }} />
      <button type="button" className="btn" disabled={acao.salvando || !nome.trim()} onClick={() => void cadastrar()}>
        {acao.salvando ? 'Salvando…' : 'Salvar canal'}
      </button>
      {acao.erro && <p className="form-error" role="alert">{acao.erro}</p>}
    </div>}
  </div>
}
