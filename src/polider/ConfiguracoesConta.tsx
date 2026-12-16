import { useQuery } from '@apollo/client/react'
import { atributosNovaSenha } from '../componentes/atributosNovaSenha'
import { useAcaoApi } from '../hooks/useGabinete'
import { ALTERAR_SENHA, DEFINIR_MENSAGEM_ANIVERSARIO, DEFINIR_VALIDACAO_ATENDIMENTO, TOTAL_ETIQUETAS_EMITIDAS } from '../hooks/operacoesGabinete'
import type { ContextoCadastro } from './Cadastros'
import { ALTERAR_LOGO_GABINETE, ALTERAR_MINHA_FOTO, ConfigurarImagem } from './ConfigurarImagem'
import { dataTexto, mensagemAniversarioPadrao, papeis, rotulo } from './dados'
import { Avatar, Campo, EstadoConsulta } from './interface'

export function ConfiguracoesConta({ contexto: c }: { contexto: ContextoCadastro }) {
  const { membro, gabinete } = c
  const lider = membro.papel === 'LIDER'
  const etiquetas = useQuery<{ totalEtiquetasEmitidas: number }>(TOTAL_ETIQUETAS_EMITIDAS, { fetchPolicy: 'cache-and-network' })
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
    </div>
  </div>
}
