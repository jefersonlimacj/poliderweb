import { useState } from 'react'
import { Formulario, Lista } from '../componentes/Fluxo'
import type { Perfil } from '../hooks/useSessao'
import { useTenants, useCriarTenant, useEditarTenant, useAtivarLicenca, useBloquearLicenca, useAlterarPlanoTenant, useCriarLiderInicial } from '../hooks/useTenants'

export function Tenants({ papel }: { papel: Perfil }) {
  const [offset, definirOffset] = useState(0)
  const { data, loading, error, refetch } = useTenants(offset)
  const itens = data?.tenants ?? []
  const [criarTenant] = useCriarTenant()
  const [editarTenant] = useEditarTenant()
  const [ativarLicenca] = useAtivarLicenca()
  const [bloquearLicenca] = useBloquearLicenca()
  const [alterarPlanoTenant] = useAlterarPlanoTenant()
  const [criarLiderInicial] = useCriarLiderInicial()
  return <section>
    <Lista titulo="Organizações" itens={itens} carregando={loading} erro={error?.message}
      renderizar={item => <><small>#{item.id}</small> {<>{item.nome} · {item.slug} · {item.status} · {item.plano.nome} · {item.licenca?.status ?? 'Sem licença'}</>}</>} />
    <div className="acoes">
      <button disabled={offset === 0 || loading} onClick={() => definirOffset(offset - 20)}>Anterior</button>
      <button disabled={itens.length < 20 || loading} onClick={() => definirOffset(offset + 20)}>Próxima</button>
    </div>
    <div className="grade">
      <Formulario titulo="Cadastrar organização" campos={[
        { nome: 'nome', rotulo: 'Nome' },
        { nome: 'slug', rotulo: 'Identificador' },
        { nome: 'emailContato', rotulo: 'E-mail', opcional: true, tipo: 'email' },
        { nome: 'telefoneContato', rotulo: 'Contato 1', opcional: true },
      ]} salvar={async v => {
        await criarTenant({ variables: { input: { nome: v.nome, slug: v.slug, ...(v.emailContato ? { emailContato: v.emailContato } : {}), ...(v.telefoneContato ? { telefoneContato: v.telefoneContato } : {}) } } })
        await refetch()
      }} />
      <Formulario titulo="Editar organização" campos={[
        { nome: 'id', rotulo: 'ID da organização' },
        { nome: 'nome', rotulo: 'Nome', opcional: true },
        { nome: 'emailContato', rotulo: 'E-mail', opcional: true, tipo: 'email' },
        { nome: 'telefoneContato', rotulo: 'Contato 1', opcional: true },
      ]} salvar={async v => {
        await editarTenant({ variables: { id: v.id, input: { ...(v.nome ? { nome: v.nome } : {}), ...(v.emailContato ? { emailContato: v.emailContato } : {}), ...(v.telefoneContato ? { telefoneContato: v.telefoneContato } : {}) } } })
        await refetch()
      }} />
      {papel === 'OWNER' && <Formulario titulo="Ativar licença" campos={[
        { nome: 'tenantId', rotulo: 'ID da organização' },
        { nome: 'expiraEm', rotulo: 'Validade', opcional: true, tipo: 'datetime-local' },
        { nome: 'emTeste', rotulo: 'Em teste', opcional: true, opcoes: ["Sim","Não"] },
      ]} salvar={async v => {
        await ativarLicenca({ variables: { tenantId: v.tenantId, ...(v.expiraEm ? { expiraEm: new Date(v.expiraEm).toISOString() } : {}), ...(v.emTeste ? { emTeste: v.emTeste === 'Sim' } : {}) } })
        await refetch()
      }} />}
      {papel === 'OWNER' && <Formulario titulo="Bloquear licença" campos={[
        { nome: 'tenantId', rotulo: 'ID da organização' },
        { nome: 'motivo', rotulo: 'Motivo' },
      ]} salvar={async v => {
        await bloquearLicenca({ variables: { tenantId: v.tenantId, motivo: v.motivo } })
        await refetch()
      }} />}
      {papel === 'OWNER' && <Formulario titulo="Alterar plano" campos={[
        { nome: 'tenantId', rotulo: 'ID da organização' },
        { nome: 'planoId', rotulo: 'ID do plano' },
      ]} salvar={async v => {
        await alterarPlanoTenant({ variables: { tenantId: v.tenantId, planoId: v.planoId } })
        await refetch()
      }} />}
      {papel === 'OWNER' && <Formulario titulo="Provisionar líder" campos={[
        { nome: 'tenantId', rotulo: 'ID da organização' },
        { nome: 'nome', rotulo: 'Nome' },
        { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
        { nome: 'senha', rotulo: 'Senha', tipo: 'password' },
      ]} salvar={async v => {
        await criarLiderInicial({ variables: { input: { tenantId: v.tenantId, nome: v.nome, email: v.email, senha: v.senha } } })
        await refetch()
      }} />}
    </div>
  </section>
}

