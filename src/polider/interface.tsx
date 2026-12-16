import { useEffect, useId, useRef } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { RotuloCampo } from '../componentes/RotuloCampo'
import { encerrado, iniciais, rotulo, statusEtiqueta, vencido } from './dados'
import type { Etiqueta, Identidade } from './dados'
import estilos from './sistema.css?inline'
import cantos from './cantos.css?inline'
import ajustes from './react.css?inline'
import gabinete from './gabinete.css?inline'
import eventos from './eventos.css?inline'

export function EstilosSistema() { return <style>{estilos + cantos + ajustes + gabinete + eventos}</style> }
export function Icone({ nome, classe }: { nome: string; classe?: string }) {
  return <svg aria-hidden="true" className={classe}><use href={'/assets/icones-polider.svg#' + nome} /></svg>
}
export function Logo({ invertida = false }: { invertida?: boolean }) {
  return <img src={invertida ? '/assets/polider-invertida.svg' : '/assets/polider.svg'} alt="Políder" />
}
export function Avatar({ nome, escuro = false, fotoUrl }: { nome: string; escuro?: boolean; fotoUrl?: string | null }) {
  return <span className={escuro ? 'avatar navy' : 'avatar'} aria-hidden="true">
    {fotoUrl ? <img className="avatar-foto" src={fotoUrl} alt="" /> : iniciais(nome)}
  </span>
}
export function Estado({ etiqueta }: { etiqueta: Etiqueta }) {
  const expirado = etiqueta.atendimento?.expirado
  const estilo = vencido(etiqueta) || expirado ? 'warn' : encerrado(etiqueta) ? 'success' : etiqueta.tipo === 'AGENDAMENTO' ? 'purple' : ''
  return <span className={'status-pill ' + estilo}>{expirado ? 'Expirado' : rotulo(statusEtiqueta(etiqueta))}</span>
}
export function Vazio({ titulo, descricao }: { titulo: string; descricao?: string }) {
  return <div className="empty"><Icone nome="check" /><strong>{titulo}</strong>{descricao && <><br />{descricao}</>}</div>
}
export function Tabela({ colunas, children }: { colunas: string[]; children: ReactNode }) {
  return <div className="table-scroll"><table><thead><tr>{colunas.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
}
export function Campo({ rotulo, classe, ...props }: InputHTMLAttributes<HTMLInputElement> & { rotulo: string; classe?: string }) {
  return <label className={'field ' + (classe ?? '')}><RotuloCampo texto={rotulo} obrigatorio={props.required} /><input {...props} /></label>
}
export function Selecao({ rotulo, name, initial, required, classe, children, onChange }: {
  rotulo: string; name: string; initial?: string; required?: boolean; classe?: string; children: ReactNode; onChange?: (value: string) => void
}) {
  return <label className={'field ' + (classe ?? '')}><RotuloCampo texto={rotulo} obrigatorio={required} />
    <select name={name} defaultValue={initial} required={required} onChange={e => onChange?.(e.target.value)}>{children}</select></label>
}
export function RodapeModal({ fechar, salvar, salvando, formulario, salvarDesabilitado }: {
  fechar: () => void; salvar?: string; salvando?: boolean; formulario?: string; salvarDesabilitado?: boolean
}) {
  return <div className="modal-footer"><button type="button" className="btn" onClick={fechar}>{salvar ? 'Cancelar' : 'Fechar'}</button>
    {salvar && <button type="submit" form={formulario} className="btn primary" disabled={salvando || salvarDesabilitado}>{salvando ? 'Salvando…' : salvar}</button>}</div>
}
export function LinkPerfilPessoa({ pessoa, fechar }: { pessoa: Identidade; fechar: () => void }) {
  return <Link className="link-perfil-pessoa" to={`/sistema/?aba=pessoas&pessoa=${encodeURIComponent(pessoa.id)}`} onClick={evento => {
    if (!evento.defaultPrevented && evento.button === 0 && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey && !evento.altKey) fechar()
  }}>{pessoa.nome}</Link>
}
export function Modal({ titulo, legenda, classe, fechar, children, rodape, pessoa }: {
  titulo: string; legenda?: string; classe?: string; fechar: () => void; children: ReactNode; rodape?: ReactNode; pessoa?: Identidade | null
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const iniciouNoFundo = useRef(false)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  function clicouNoFundo(alvo: EventTarget, dialog: HTMLDialogElement, x: number, y: number) {
    if (alvo !== dialog) return false
    const { left, top, right, bottom } = dialog.getBoundingClientRect()
    return x < left || x >= right || y < top || y >= bottom
  }
  return <dialog ref={ref} className={classe ? `modal-padrao ${classe}` : 'modal-padrao'} aria-labelledby={id}
    onCancel={e => { e.preventDefault(); fechar() }}
    onPointerDown={e => {
      iniciouNoFundo.current = e.isPrimary && e.button === 0 &&
        clicouNoFundo(e.target, e.currentTarget, e.clientX, e.clientY)
    }}
    onPointerCancel={() => { iniciouNoFundo.current = false }}
    onClick={e => {
      const deveFechar = iniciouNoFundo.current && clicouNoFundo(e.target, e.currentTarget, e.clientX, e.clientY)
      iniciouNoFundo.current = false
      if (deveFechar) fechar()
    }}>
    <div className="modal-scroll">
      <div className="modal-top"><div><span className="overline">{legenda || 'CADASTRO'}</span><h2 id={id}>{titulo}</h2>
        {pessoa && <div className="modal-link-pessoa"><LinkPerfilPessoa pessoa={pessoa} fechar={fechar} /></div>}</div>
        <button type="button" className="icon-btn" aria-label="Fechar janela" onClick={fechar}><Icone nome="x" /></button></div>
      {children}
    </div>
    {rodape}
  </dialog>
}

export function EstadoConsulta({ loading, error, repetir }: { loading?: boolean; error?: { message: string }; repetir?: () => void }) {
  if (error) return <div className="empty" role="alert"><p>{error.message}</p>
    {repetir && <button className="btn" type="button" onClick={repetir}>Tentar novamente</button>}</div>
  return loading ? <p className="empty" role="status">Carregando…</p> : null
}

export function Paginacao({ pagina, definir, temMais, loading }: {
  pagina: number; definir: (pagina: number) => void; temMais: boolean; loading: boolean
}) {
  if (!pagina && !temMais) return null
  return <div className="list-filters paginacao" aria-label="Paginação">
    <button className="btn" type="button" disabled={!pagina || loading} onClick={() => definir(pagina - 1)}>Anterior</button>
    <span>Página {pagina + 1}</span>
    <button className="btn" type="button" disabled={!temMais || loading} onClick={() => definir(pagina + 1)}>Próxima</button>
  </div>
}
