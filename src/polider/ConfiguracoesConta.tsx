import { useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { atributosNovaSenha } from '../componentes/atributosNovaSenha'
import { useAcaoApi } from '../hooks/useGabinete'
import { ALTERAR_SENHA, DEFINIR_PAINEL_FILA, DEFINIR_MENSAGEM_ANIVERSARIO, DEFINIR_VALIDACAO_ATENDIMENTO, TOTAL_ETIQUETAS_EMITIDAS } from '../hooks/operacoesGabinete'
import type { ContextoCadastro } from './Cadastros'
import { ALTERAR_LOGO_GABINETE, ALTERAR_MINHA_FOTO, ConfigurarImagem } from './ConfigurarImagem'
import { dataTexto, fraseFilaPadrao, mensagemAniversarioPadrao, papeis, rotulo } from './dados'
import { Avatar, Campo, EstadoConsulta } from './interface'

function idYoutube(link: string) {
  try {
    const url = new URL(link)
    if (!['https:', 'http:'].includes(url.protocol)) return null
    const host = url.hostname.replace(/^(www|m|music)\./, '')
    const [, tipo, codigo] = url.pathname.split('/')
    const id = host === 'youtu.be' ? tipo : host !== 'youtube.com' ? null
      : tipo === 'watch' ? url.searchParams.get('v')
      : ['embed', 'shorts', 'live'].includes(tipo) ? codigo : null
    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

export function ConfiguracoesConta({ contexto: c }: { contexto: ContextoCadastro }) {
  const { membro, gabinete } = c
  const lider = membro.papel === 'LIDER'
  const etiquetas = useQuery<{ totalEtiquetasEmitidas: number }>(TOTAL_ETIQUETAS_EMITIDAS, { fetchPolicy: 'cache-and-network' })
  const fila = useAcaoApi(c.aviso)
  const [video, definirVideo] = useState(gabinete.videoFilaAtivo)
  const senha = useAcaoApi(c.aviso)
  const validacao = useAcaoApi(c.aviso)
  const aniversario = useAcaoApi(c.aviso)
  const mensagem = gabinete.mensagemAniversario ?? mensagemAniversarioPadrao

  return <div className="configuracoes-conta">
    <div className="page-heading"><h1>Configurações da conta</h1></div>
    <section className="panel configuracoes-conta-resumo" aria-label="Resumo da conta">
      <div className="configuracoes-conta-identidade">
        <Avatar nome={membro.nome} fotoUrl={membro.fotoUrl} />
        <div><h2>{membro.nome}</h2><p>{membro.email} · {papeis[membro.papel]}</p></div>
      </div>
      <dl className="detail-grid">
        <div><dt>Status da conta</dt><dd>{membro.ativo ? 'Ativa' : 'Inativa'}</dd></div>
        <div><dt>Gabinete</dt><dd>{gabinete.nome}</dd></div>
        <div><dt>Plano</dt><dd>{gabinete.plano.nome}</dd></div>
        <div><dt>Status do gabinete</dt><dd>{rotulo(gabinete.status)}</dd></div>
        {gabinete.licenca && <div><dt>Status da licença</dt><dd>{rotulo(gabinete.licenca.status)}</dd></div>}
        {gabinete.licenca?.expiraEm && <div><dt>Validade da licença</dt><dd>{dataTexto(gabinete.licenca.expiraEm, { dateStyle: 'medium' })}</dd></div>}
        <div><dt>Etiquetas emitidas pelo gabinete</dt><dd>{etiquetas.data?.totalEtiquetasEmitidas.toLocaleString('pt-BR') ?? '—'}</dd></div>
      </dl>
      <EstadoConsulta loading={etiquetas.loading && !etiquetas.data} error={etiquetas.error} repetir={() => void etiquetas.refetch()} />
    </section>
    <div className="configuracoes-conta-grade">
      <section className="panel configuracoes-conta-secao">
        <h2>Perfil e segurança</h2>
        <ConfigurarImagem rotulo="Minha foto de perfil" atual={membro.fotoUrl} mutacao={ALTERAR_MINHA_FOTO} aviso={c.aviso} />
        <form className="configuracoes-conta-form" onSubmit={async evento => {
          evento.preventDefault()
          const form = evento.currentTarget
          const dados = new FormData(form)
          if (await senha.executar(ALTERAR_SENHA, { atual: dados.get('atual'), nova: dados.get('nova') }, 'Senha alterada.')) form.reset()
        }}>
          <Campo name="atual" rotulo="Senha atual" type="password" autoComplete="current-password" required />
          <Campo name="nova" rotulo="Nova senha" type="password" {...atributosNovaSenha} required />
          {senha.erro && <p className="form-error" role="alert">{senha.erro}</p>}
          <button className="btn" disabled={senha.salvando}>Alterar senha</button>
        </form>
      </section>
      <section className="panel configuracoes-conta-secao">
        <h2>Mensagem de aniversário</h2>
        {lider ? <form className="configuracoes-conta-form" onSubmit={async evento => {
          evento.preventDefault()
          const campo = evento.currentTarget.elements.namedItem('mensagem')
          if (!(campo instanceof HTMLTextAreaElement)) return
          const resultado = await aniversario.executar<{ mensagemAniversario: string | null }>(
            DEFINIR_MENSAGEM_ANIVERSARIO, { mensagem: campo.value }, 'Mensagem de aniversário atualizada.',
          )
          if (resultado) campo.value = resultado.valor.mensagemAniversario ?? mensagemAniversarioPadrao
        }}>
          <label className="field">Texto padrão do gabinete
            <textarea key={mensagem} name="mensagem" rows={4} maxLength={500} defaultValue={mensagem} disabled={aniversario.salvando} />
          </label>
          <small>Use <code>{'{nome}'}</code> para inserir o primeiro nome. Deixe em branco para voltar ao texto original.</small>
          {aniversario.erro && <p className="form-error" role="alert">{aniversario.erro}</p>}
          <button className="btn primary" disabled={aniversario.salvando}>Salvar mensagem</button>
        </form> : <p className="configuracoes-conta-mensagem">{mensagem}</p>}
      </section>
      {lider && <section className="panel configuracoes-conta-secao">
        <h2>Gabinete</h2>
        <ConfigurarImagem rotulo="Logo do gabinete" atual={gabinete.logoUrl} mutacao={ALTERAR_LOGO_GABINETE} aviso={c.aviso} />
        <form className="configuracoes-conta-form" onSubmit={async evento => {
          evento.preventDefault()
          const exigir = new FormData(evento.currentTarget).has('exigir')
          await validacao.executar(DEFINIR_VALIDACAO_ATENDIMENTO, { exigir }, 'Regra de validação atualizada.')
        }}>
          <div className="campos-pessoa-config"><label>
            <input type="checkbox" name="exigir" defaultChecked={gabinete.exigeValidacaoAtendimento} />
            Exigir validação do líder para desdobrar atendimentos
          </label></div>
          <small>A regra vale para agendamentos, solicitações, marcações e participações gerados a partir de um atendimento.</small>
          {validacao.erro && <p className="form-error" role="alert">{validacao.erro}</p>}
          <button className="btn" disabled={validacao.salvando}>Salvar regra de atendimento</button>
        </form>
      </section>}
      {lider && gabinete.plano.limiteAtendimentosMensais !== 0 && <section className="panel configuracoes-conta-secao">
        <h2>Fila de espera</h2>
        <form className="configuracoes-conta-form" onSubmit={async evento => {
          evento.preventDefault()
          const form = evento.currentTarget
          const dados = new FormData(form)
          const link = form.elements.namedItem('link') as HTMLInputElement
          const id = idYoutube(link.value.trim())
          if (video && !id) {
            link.setCustomValidity('Informe um link de vídeo do YouTube válido.')
            link.reportValidity()
            return
          }
          const frase = form.elements.namedItem('frase') as HTMLTextAreaElement
          const resultado = await fila.executar(DEFINIR_PAINEL_FILA, {
            bip: dados.has('bip'), voz: dados.has('voz'), frase: frase.value.trim(), ativo: video, video: id,
          }, 'Fila de espera atualizada.')
          if (resultado) frase.value = frase.value.trim() || fraseFilaPadrao
        }}>
          <div className="campos-pessoa-config">
            <label><input type="checkbox" name="bip" defaultChecked={gabinete.bipFila} /> Bip de chamada</label>
            <label><input type="checkbox" name="voz" defaultChecked={gabinete.vozFila} /> Chamada de voz</label>
          </div>
          <label className="field">Frase da chamada de voz
            <textarea name="frase" rows={3} maxLength={500} defaultValue={gabinete.fraseFila || fraseFilaPadrao} />
          </label>
          <small>Use <code>{'{nome}'}</code> para inserir o nome completo. Deixe em branco para restaurar a frase original.</small>
          <div className="campos-pessoa-config"><label>
            <input type="checkbox" checked={video} onChange={e => definirVideo(e.target.checked)} /> Exibir vídeo do YouTube
          </label></div>
          <label className="field">Link do vídeo
            <input type="url" name="link" required={video} disabled={!video} onChange={e => e.target.setCustomValidity('')}
              placeholder="https://www.youtube.com/watch?v=…" defaultValue={gabinete.videoFilaId ? 'https://youtu.be/' + gabinete.videoFilaId : ''} />
          </label>
          <small>O vídeo se repete com volume de 30%. Cada chamada aparece sobre ele por 10 segundos.</small>
          {fila.erro && <p className="form-error" role="alert">{fila.erro}</p>}
          <button className="btn primary" disabled={fila.salvando}>Salvar fila de espera</button>
        </form>
      </section>}
    </div>
  </div>
}
