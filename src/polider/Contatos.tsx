import { rotulosContato } from './dados'
import type { Pessoa } from './dados'

export function Contatos({ telefone, telefoneSecundario, email }: Pick<Pessoa, 'telefone' | 'telefoneSecundario'> & { email?: string | null }) {
  if (!telefone && !telefoneSecundario) return <>{email || '—'}</>
  return <div className="contatos-lista">
    {telefone && <span>{rotulosContato.telefone} · {telefone}</span>}
    {telefoneSecundario && <span>{rotulosContato.telefoneSecundario} · {telefoneSecundario}</span>}
  </div>
}
