import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAcaoApi } from '../hooks/useGabinete'
import { EXCLUIR_GABINETE, LIMPAR_GABINETE } from '../hooks/usePlataformaApi'
import type { Gabinete } from './dados'
import { Campo, Modal, RodapeModal } from './interface'

const opcoes = {
  limpar: {
    titulo: 'Limpar dados do gabinete',
    descricao: 'Apaga pessoas, acessos, usuários, lideranças, etiquetas, eventos, marcações e os demais dados do gabinete. Mantém o cadastro do gabinete, o plano e a licença. Para voltar a acessar o gabinete, provisione um novo líder.',
    mutacao: LIMPAR_GABINETE,
    mensagem: 'Dados do gabinete apagados.',
  },
  excluir: {
    titulo: 'Excluir gabinete',
    descricao: 'Apaga todos os dados, a licença e o próprio cadastro do gabinete na plataforma.',
    mutacao: EXCLUIR_GABINETE,
    mensagem: 'Gabinete excluído.',
  },
} as const

type Operacao = keyof typeof opcoes

export function ZonaPerigosaGabinete({ gabinete, fechar, aviso, aposExcluir }: {
  gabinete: Gabinete
  fechar: () => void
  aviso: (mensagem: string) => void
  aposExcluir: () => void
}) {
  const [operacao, definirOperacao] = useState<Operacao | null>(null)
  if (operacao) return <ConfirmarAcaoGabinete gabinete={gabinete} operacao={operacao} aviso={aviso}
    voltar={() => definirOperacao(null)} concluir={() => {
      if (operacao === 'excluir') aposExcluir()
      fechar()
    }} />

  return <Modal titulo={gabinete.nome} legenda="ZONA PERIGOSA" classe="gabinete-zona-perigosa" fechar={fechar} rodape={<RodapeModal fechar={fechar} />}>
    <div className="modal-body gabinete-perigo-corpo">
      <p className="gabinete-perigo-alerta">As duas ações são irreversíveis e exigem a senha do Owner.</p>
      {(Object.keys(opcoes) as Operacao[]).map(chave => <div key={chave} className="gabinete-perigo-opcao">
        <p>{opcoes[chave].descricao}</p>
        <button type="button" className="btn gabinete-perigo" onClick={() => definirOperacao(chave)}>{opcoes[chave].titulo}</button>
      </div>)}
    </div>

  </Modal>
}

function ConfirmarAcaoGabinete({ gabinete, operacao, aviso, voltar, concluir }: {
  gabinete: Gabinete
  operacao: Operacao
  aviso: (mensagem: string) => void
  voltar: () => void
  concluir: () => void
}) {
  const acao = useAcaoApi(aviso)
  const [slug, definirSlug] = useState('')
  const opcao = opcoes[operacao]

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (slug !== gabinete.slug) return
    const senha = new FormData(e.currentTarget).get('senha')
    if (typeof senha !== 'string' || !senha) return
    const confirmacao = await acao.executar<boolean>(opcao.mutacao, { input: { tenantId: gabinete.id, slug, senha } }, opcao.mensagem)
    if (confirmacao?.valor) concluir()
  }

  return <Modal titulo={opcao.titulo} legenda="ZONA PERIGOSA" classe="gabinete-zona-perigosa"
    fechar={() => { if (!acao.salvando) voltar() }} rodape={<div className="modal-footer">
      <button className="btn" type="button" onClick={voltar} disabled={acao.salvando}>Voltar</button>
      <button form="form-modal-confirmar-gabinete" className="btn gabinete-perigo gabinete-perigo-confirmar" type="submit" disabled={acao.salvando || slug !== gabinete.slug}>
        {acao.salvando ? 'Processando…' : opcao.titulo}
      </button>
    </div>}><form id="form-modal-confirmar-gabinete" onSubmit={enviar}>
    <div className="modal-body gabinete-perigo-corpo">
      <div className="gabinete-perigo-alerta">
        <strong>Esta ação é irreversível.</strong>
        <p>{opcao.descricao}</p>
      </div>
      <p>Para confirmar a ação em <strong>{gabinete.nome}</strong>, digite o slug <code>{gabinete.slug}</code> e sua senha atual da Plataforma.</p>
      <Campo rotulo="Slug do gabinete" name="slug" value={slug} onChange={e => definirSlug(e.target.value)}
        autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} required autoFocus disabled={acao.salvando} />
      <Campo rotulo="Senha do Owner" name="senha" type="password" autoComplete="current-password" required disabled={acao.salvando} />
      {acao.erro && <p className="gabinete-perigo-alerta" role="alert">{acao.erro}</p>}
    </div>

  </form></Modal>
}
