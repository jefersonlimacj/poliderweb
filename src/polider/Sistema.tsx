import { useEffect, useState } from 'react'
import { ApolloProvider } from '@apollo/client/react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { chaveSessao, eventoSessaoExpirada, lerSessao, apollo } from '../services/apollo'
import { mensagemErroLogin, useEntrar } from '../hooks/useSessao'
import type { Sessao } from '../hooks/useSessao'
import { useIdentidadeGabinete } from '../hooks/useGabinete'
import { Campo, EstadoConsulta, EstilosSistema, Logo } from './interface'
import { Gabinete } from './Gabinete'
import { caminhoPainelFila } from './navegacao'
import { Plataforma } from './Plataforma'

function Entrada({ tipo, destino, gravar, aviso }: {
  tipo: Sessao['tipo']; destino: string; gravar: (nova: Sessao) => Promise<void>; aviso: string
}) {
  const navigate = useNavigate()
  const { entrar, carregando } = useEntrar()
  const [erro, definirErro] = useState('')
  const equipe = tipo === 'equipe'
  useEffect(() => { document.title = (equipe ? 'Entrar' : 'Área da Plataforma') + ' · Políder' }, [equipe])
  return <div className={equipe ? 'login-page gabinete-login' : 'login-page plataforma-login'}><main className="login-card"><Logo />
    <h1>{equipe ? 'Entre no Políder' : 'Área da Plataforma'}</h1>
    <p>{equipe ? 'Acesse o seu gabinete.' : 'Acesse a administração da plataforma.'}</p>
    <form onSubmit={async e => {
      e.preventDefault()
      if (carregando) return
      definirErro('')
      const dados = new FormData(e.currentTarget)
      try {
        const nova = await entrar(tipo, String(dados.get('email') ?? '').trim(), String(dados.get('senha') ?? ''),
          String(dados.get('tenantSlug') ?? '').trim().toLowerCase())
        await gravar(nova)
        navigate(destino, { replace: true })
      } catch (falha) {
        definirErro(mensagemErroLogin(falha))
      }
    }}>
      {equipe && <Campo name="tenantSlug" rotulo="Identificador do gabinete" placeholder="nome-do-gabinete" autoCapitalize="none" spellCheck={false} required />}
      <Campo name="email" rotulo="E-mail" type="email" autoComplete="username" required />
      <Campo name="senha" rotulo="Senha" type="password" autoComplete="current-password" required />
      {(erro || aviso) && <p className="form-error" role="alert">{erro || aviso}</p>}
      <button className="btn primary" disabled={carregando}>{carregando ? 'Entrando…' : 'Entrar'}</button>
    </form>
    <Link to="/">Voltar ao site</Link> · <Link to={equipe ? '/sistema/plataforma' : '/sistema/entrar'}>
      {equipe ? 'Área da plataforma' : 'Acesso do gabinete'}
    </Link>
  </main></div>
}

function AreaGabinete({ fila = false, sair }: { fila?: boolean; sair: () => void }) {
  const consulta = useIdentidadeGabinete()
  const gabinete = consulta.data?.meuGabinete
  const membro = consulta.data?.minhaContaEquipe
  useEffect(() => {
    if (fila) document.title = 'Painel de chamada · Políder'
  }, [fila])
  if (!membro || !gabinete || consulta.error) return <div className="login-page gabinete-login"><main className="login-card"><Logo />
    <EstadoConsulta loading={consulta.loading} error={consulta.error} repetir={() => void consulta.refetch()} />
    <button className="btn" onClick={sair}>Voltar ao acesso</button></main></div>
  if (fila) return gabinete.plano.limiteAtendimentosMensais !== 0 ? <Navigate to={caminhoPainelFila(gabinete.slug)} replace /> :
    <Navigate to="/sistema/" replace />
  return <Gabinete key={gabinete.id + ':' + membro.id} membro={membro} gabinete={gabinete} sair={sair} />
}

function RotasSistema() {
  const [sessao, definirSessao] = useState(lerSessao)
  const [aviso, definirAviso] = useState('')
  const navigate = useNavigate()
  const { state } = useLocation()
  useEffect(() => {
    function expirar() {
      definirSessao(null)
      definirAviso('Sua sessão expirou. Entre novamente.')
      void apollo.clearStore().catch(() => undefined)
    }
    window.addEventListener(eventoSessaoExpirada, expirar)
    return () => window.removeEventListener(eventoSessaoExpirada, expirar)
  }, [])
  async function gravar(nova: Sessao) {
    await apollo.clearStore()
    sessionStorage.setItem(chaveSessao, JSON.stringify(nova))
    definirAviso('')
    definirSessao(nova)
  }
  function sair(destino: string) {
    sessionStorage.removeItem(chaveSessao)
    definirAviso('')
    definirSessao(null)
    void apollo.clearStore().catch(() => undefined)
    navigate(destino, { replace: true })
  }
  const equipe = sessao?.tipo === 'equipe'
  const destinoEquipe = state?.retornoPainel === true ? '/sistema/painel-fila' : '/sistema/'
  const sairGabinete = () => sair('/sistema/entrar')
  return <><EstilosSistema /><Routes>
    <Route index element={equipe ? <AreaGabinete sair={sairGabinete} /> : <Navigate to="/sistema/entrar" replace />} />
    <Route path="entrar" element={equipe ? <Navigate to={destinoEquipe} replace /> :
      <Entrada key="equipe" tipo="equipe" destino={destinoEquipe} gravar={gravar} aviso={aviso} />} />
    <Route path="plataforma" element={sessao?.tipo === 'plataforma' ? <Plataforma sair={() => sair('/sistema/plataforma')} /> :
      <Entrada key="plataforma" tipo="plataforma" destino="/sistema/plataforma" gravar={gravar} aviso={aviso} />} />
    <Route path="painel-fila" element={equipe ? <AreaGabinete fila sair={sairGabinete} /> :
      <Navigate to="/sistema/entrar" state={{ retornoPainel: true }} replace />} />
    <Route path="login.html" element={<Navigate to="/sistema/entrar" replace />} />
    <Route path="plataforma.html" element={<Navigate to="/sistema/plataforma" replace />} />
    <Route path="painel-fila.html" element={<Navigate to="/sistema/painel-fila" replace />} />
    <Route path="*" element={<Navigate to="/sistema/" replace />} />
  </Routes></>
}
export default function Sistema() {
  return <ApolloProvider client={apollo}><RotasSistema /></ApolloProvider>
}
