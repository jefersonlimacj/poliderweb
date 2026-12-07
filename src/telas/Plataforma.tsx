import type { Perfil } from '../hooks/useSessao'
import { Tenants } from './Tenants'
import { Planos } from './Planos'
import { Vendedores } from './Vendedores'

export function Plataforma({ papel }: { papel: Perfil }) {
  return <><h1>Administração da plataforma</h1><Tenants papel={papel} /><Planos papel={papel} />
    {papel === 'OWNER' && <Vendedores />}</>
}

