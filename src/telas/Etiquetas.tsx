import { useState } from 'react'
import { Formulario, Lista } from '../componentes/Fluxo'
import type { Perfil } from '../hooks/useSessao'
import { useCanaisAtendimento } from '../hooks/useGabinete'
import { useEtiquetas, useCriarEtiquetaAtendimento, useCriarEtiquetaSolicitacao, useCriarEtiquetaAgendamento, useCriarEtiquetaParticipacao, useAlterarStatusEtiqueta, useAtribuirEtiqueta, useDefinirDataAgendamento, useAtualizarDadosSolicitacao, useRegistrarResultadoAtendimento, useRegistrarObservacaoEtiqueta } from '../hooks/useEtiquetas'

export function Etiquetas({ papel }: { papel: Perfil }) {
  const gerenciaAgenda = papel === "LIDER" || papel === "COORDENADOR"
  const [offset, definirOffset] = useState(0)
  const { data, loading, error, refetch } = useEtiquetas(offset)
  const itens = data?.etiquetas ?? []
  const canais = useCanaisAtendimento()
  const [criarEtiquetaAtendimento] = useCriarEtiquetaAtendimento()
  const [criarEtiquetaSolicitacao] = useCriarEtiquetaSolicitacao()
  const [criarEtiquetaAgendamento] = useCriarEtiquetaAgendamento()
  const [criarEtiquetaParticipacao] = useCriarEtiquetaParticipacao()
  const [alterarStatusEtiqueta] = useAlterarStatusEtiqueta()
  const [atribuirEtiqueta] = useAtribuirEtiqueta()
  const [definirDataAgendamento] = useDefinirDataAgendamento()
  const [atualizarDadosSolicitacao] = useAtualizarDadosSolicitacao()
  const [registrarResultadoAtendimento] = useRegistrarResultadoAtendimento()
  const [registrarObservacaoEtiqueta] = useRegistrarObservacaoEtiqueta()
  return <section>
    <Lista titulo="Etiquetas" itens={itens} carregando={loading} erro={error?.message}
      renderizar={item => <><small>#{item.id}</small> {<>{item.titulo} · {item.pessoa.nome} · {item.tipo} · {item.atendimento?.status ?? item.solicitacao?.status ?? item.agendamento?.status ?? item.participacao?.status}<details><summary>Histórico</summary>{item.historicos.map(h => <p key={h.id}>{new Date(h.criadoEm).toLocaleString('pt-BR')} · {h.movimentacao} {h.statusNovo} {h.observacao}</p>)}</details></>}</>} />
    <div className="acoes">
      <button disabled={offset === 0 || loading} onClick={() => definirOffset(offset - 20)}>Anterior</button>
      <button disabled={itens.length < 20 || loading} onClick={() => definirOffset(offset + 20)}>Próxima</button>
    </div>
    <div className="grade">
      <Formulario titulo="Registrar atendimento" campos={[
        { nome: 'pessoaId', rotulo: 'ID da pessoa' },
        { nome: 'titulo', rotulo: 'Título' },
        { nome: 'descricao', rotulo: 'Descrição', opcional: true },
        { nome: 'canal', rotulo: 'Canal', opcional: true, opcoes: canais.data?.canaisAtendimento.map(item => item.nome) ?? [] },
      ]} salvar={async v => {
        await criarEtiquetaAtendimento({ variables: { input: { dados: { pessoaId: v.pessoaId, titulo: v.titulo, ...(v.descricao ? { descricao: v.descricao } : {}) }, ...(v.canal ? { canal: v.canal } : {}) } } })
        await refetch()
      }} />
      <Formulario titulo="Registrar solicitação" campos={[
        { nome: 'pessoaId', rotulo: 'ID da pessoa' },
        { nome: 'titulo', rotulo: 'Título' },
        { nome: 'descricao', rotulo: 'Descrição', opcional: true },
        { nome: 'prazoEm', rotulo: 'Prazo', opcional: true, tipo: 'datetime-local' },
      ]} salvar={async v => {
        await criarEtiquetaSolicitacao({ variables: { input: { dados: { pessoaId: v.pessoaId, titulo: v.titulo, ...(v.descricao ? { descricao: v.descricao } : {}) }, ...(v.prazoEm ? { prazoEm: new Date(v.prazoEm).toISOString() } : {}) } } })
        await refetch()
      }} />
      {gerenciaAgenda && <Formulario titulo="Registrar agendamento" campos={[
        { nome: 'pessoaId', rotulo: 'ID da pessoa' },
        { nome: 'titulo', rotulo: 'Título' },
        { nome: 'descricao', rotulo: 'Descrição', opcional: true },
        { nome: 'inicioEm', rotulo: 'Início', opcional: true, tipo: 'datetime-local' },
        { nome: 'fimEm', rotulo: 'Fim', opcional: true, tipo: 'datetime-local' },
        { nome: 'local', rotulo: 'Local', opcional: true },
      ]} salvar={async v => {
        await criarEtiquetaAgendamento({ variables: { input: { dados: { pessoaId: v.pessoaId, titulo: v.titulo, ...(v.descricao ? { descricao: v.descricao } : {}) }, ...(v.inicioEm ? { inicioEm: new Date(v.inicioEm).toISOString() } : {}), ...(v.fimEm ? { fimEm: new Date(v.fimEm).toISOString() } : {}), ...(v.local ? { local: v.local } : {}) } } })
        await refetch()
      }} />}
      {gerenciaAgenda && <Formulario titulo="Convidar para evento" campos={[
        { nome: 'pessoaId', rotulo: 'ID da pessoa' },
        { nome: 'titulo', rotulo: 'Título' },
        { nome: 'eventoId', rotulo: 'ID do evento' },
      ]} salvar={async v => {
        await criarEtiquetaParticipacao({ variables: { input: { dados: { pessoaId: v.pessoaId, titulo: v.titulo }, eventoId: v.eventoId } } })
        await refetch()
      }} />}
      <Formulario titulo="Alterar situação" campos={[
        { nome: 'etiquetaId', rotulo: 'ID da etiqueta' },
        { nome: 'status', rotulo: 'Situação', opcoes: ['EM_ATENDIMENTO', 'ATENDIDO', 'NAO_ATENDIDO', 'EM_ANALISE', 'AGUARDANDO_RESPOSTA', 'SOLUCIONADA', 'SEM_SOLUCAO', 'AGENDADO', 'CONFIRMADO', 'REALIZADO', 'NAO_COMPARECEU', 'RECUSADO', 'PRESENTE', 'AUSENTE', 'CANCELADO', 'CANCELADA'] },
        { nome: 'observacao', rotulo: 'Observação', opcional: true },
      ]} salvar={async v => {
        await alterarStatusEtiqueta({ variables: { etiquetaId: v.etiquetaId, status: v.status, ...(v.observacao ? { observacao: v.observacao } : {}) } })
        await refetch()
      }} />
      {gerenciaAgenda && <Formulario titulo="Atribuir responsável" campos={[
        { nome: 'etiquetaId', rotulo: 'ID da etiqueta' },
        { nome: 'responsavelId', rotulo: 'ID do responsável' },
      ]} salvar={async v => {
        await atribuirEtiqueta({ variables: { etiquetaId: v.etiquetaId, responsavelId: v.responsavelId } })
        await refetch()
      }} />}
      {gerenciaAgenda && <Formulario titulo="Definir data" campos={[
        { nome: 'etiquetaId', rotulo: 'ID da etiqueta' },
        { nome: 'inicioEm', rotulo: 'Início', tipo: 'datetime-local' },
        { nome: 'fimEm', rotulo: 'Fim', opcional: true, tipo: 'datetime-local' },
        { nome: 'local', rotulo: 'Local', opcional: true },
      ]} salvar={async v => {
        await definirDataAgendamento({ variables: { etiquetaId: v.etiquetaId, inicioEm: new Date(v.inicioEm).toISOString(), ...(v.fimEm ? { fimEm: new Date(v.fimEm).toISOString() } : {}), ...(v.local ? { local: v.local } : {}) } })
        await refetch()
      }} />}
      <Formulario titulo="Atualizar solicitação" campos={[
        { nome: 'etiquetaId', rotulo: 'ID da etiqueta' },
        { nome: 'prazoEm', rotulo: 'Prazo', opcional: true, tipo: 'datetime-local' },
        { nome: 'encaminhamento', rotulo: 'Encaminhamento', opcional: true },
        { nome: 'resposta', rotulo: 'Resposta', opcional: true },
        { nome: 'resultadoFinal', rotulo: 'Resultado', opcional: true },
      ]} salvar={async v => {
        await atualizarDadosSolicitacao({ variables: { etiquetaId: v.etiquetaId, input: { ...(v.prazoEm ? { prazoEm: new Date(v.prazoEm).toISOString() } : {}), ...(v.encaminhamento ? { encaminhamento: v.encaminhamento } : {}), ...(v.resposta ? { resposta: v.resposta } : {}), ...(v.resultadoFinal ? { resultadoFinal: v.resultadoFinal } : {}) } } })
        await refetch()
      }} />
      <Formulario titulo="Registrar resultado" campos={[
        { nome: 'etiquetaId', rotulo: 'ID da etiqueta' },
        { nome: 'resultado', rotulo: 'Resultado' },
      ]} salvar={async v => {
        await registrarResultadoAtendimento({ variables: { etiquetaId: v.etiquetaId, resultado: v.resultado } })
        await refetch()
      }} />
      <Formulario titulo="Registrar observação" campos={[
        { nome: 'etiquetaId', rotulo: 'ID da etiqueta' },
        { nome: 'observacao', rotulo: 'Observação' },
      ]} salvar={async v => {
        await registrarObservacaoEtiqueta({ variables: { etiquetaId: v.etiquetaId, observacao: v.observacao } })
        await refetch()
      }} />
    </div>
  </section>
}


