import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { RotuloCampo } from './RotuloCampo'
import { atributosNovaSenha } from './atributosNovaSenha'

export type Valores = Record<string, string>
export type Campo = { nome: string; rotulo: string; tipo?: string; opcional?: boolean; opcoes?: readonly string[] }

export function Formulario({ titulo, campos, salvar, acao = 'Salvar' }: { titulo: string; campos: Campo[]; acao?: string; salvar: (valores: Valores) => Promise<unknown> }) {
  const [estado, setEstado] = useState({ enviando: false, erro: '', sucesso: false })
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const valores = Object.fromEntries(Array.from(new FormData(formulario), ([nome, valor]) => [nome, String(valor)]))
    setEstado({ enviando: true, erro: '', sucesso: false })
    try {
      await salvar(valores)
      formulario.reset()
      setEstado({ enviando: false, erro: '', sucesso: true })
    } catch (erro) {
      setEstado({ enviando: false, erro: erro instanceof Error ? erro.message : String(erro), sucesso: false })
    }
  }

  return <form className="painel formulario" onSubmit={enviar}>
    <h2>{titulo}</h2>
    {campos.map(campo => <label key={campo.nome}><RotuloCampo texto={campo.rotulo} obrigatorio={!campo.opcional} />
      {campo.opcoes ? <select name={campo.nome} required={!campo.opcional}>
        <option value="">Selecione</option>
        {campo.opcoes.map(opcao => <option key={opcao}>{opcao}</option>)}
      </select> : <input name={campo.nome} type={campo.tipo ?? 'text'} required={!campo.opcional}
        {...(campo.tipo === 'password' ? atributosNovaSenha : {})} />}
    </label>)}
    <button disabled={estado.enviando}>{estado.enviando ? 'Enviando…' : acao}</button>
    {estado.erro && <p role="alert">{estado.erro}</p>}
    {estado.sucesso && <p role="status">Alteração salva.</p>}
  </form>
}

export function Lista<T extends { id: string }>({ titulo, itens, carregando, erro, renderizar }: {
  titulo: string; itens: readonly T[]; carregando: boolean; erro?: string | undefined; renderizar: (item: T) => ReactNode
}) {
  return <section className="painel">
    <h2>{titulo}</h2>
    {carregando && <p role="status">Carregando…</p>}
    {erro && <p role="alert">{erro}</p>}
    {!carregando && !erro && (itens.length ? <ul>{itens.map(item => <li key={item.id}>{renderizar(item)}</li>)}</ul> : <p>Nenhum registro encontrado.</p>)}
  </section>
}


