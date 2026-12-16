import { useState } from 'react'

export async function compactarImagem(arquivo: Blob) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type) || arquivo.size > 12 * 1024 * 1024)
    throw new Error('Selecione um JPEG, PNG ou WebP de até 12 MB.')
  const imagem = await createImageBitmap(arquivo)
  try {
    const canvas = document.createElement('canvas')
    const proporcao = Math.min(1, 640 / Math.max(imagem.width, imagem.height))
    const contexto = canvas.getContext('2d', { alpha: false })
    if (!contexto) throw new Error('O navegador não conseguiu processar a imagem.')
    for (const escala of [1, 0.8, 0.65, 0.5]) {
      canvas.width = Math.max(1, Math.round(imagem.width * proporcao * escala))
      canvas.height = Math.max(1, Math.round(imagem.height * proporcao * escala))
      contexto.fillStyle = '#ffffff'
      contexto.fillRect(0, 0, canvas.width, canvas.height)
      contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height)
      for (const qualidade of [0.88, 0.78, 0.68]) {
        const url = canvas.toDataURL('image/jpeg', qualidade)
        const base64 = url.slice('data:image/jpeg;base64,'.length)
        const bytes = base64.length * 3 / 4 - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0)
        if (bytes <= 100 * 1024) return base64
      }
    }
    throw new Error('A imagem excede o limite de 100 KB após a compactação.')
  } finally {
    imagem.close()
  }
}

export function CampoImagem({ rotulo, atual, valor, escolher, processando, definirProcessando, bloqueado }: {
  rotulo: string; atual?: string | null; valor?: string | null
  escolher: (valor: string | null) => void
  processando: boolean; definirProcessando: (valor: boolean) => void; bloqueado?: boolean
}) {
  const [erro, definirErro] = useState('')
  const previa = valor === undefined ? atual : valor && 'data:image/jpeg;base64,' + valor
  return <div className="campo-imagem field full">
    <label className="field">{rotulo}<input type="file" accept="image/jpeg,image/png,image/webp"
      disabled={processando || bloqueado} onChange={async evento => {
        const arquivo = evento.currentTarget.files?.[0]
        evento.currentTarget.value = ''
        if (!arquivo) return
        definirProcessando(true)
        definirErro('')
        try {
          escolher(await compactarImagem(arquivo))
        } catch (falha) {
          definirErro(falha instanceof Error ? falha.message : 'Não foi possível ler a imagem.')
        } finally {
          definirProcessando(false)
        }
      }} /></label>
    {processando && <small role="status">Processando imagem…</small>}
    {previa && <div className="campo-imagem-previa"><img src={previa} alt={rotulo} />
      <button type="button" className="btn" disabled={processando || bloqueado} onClick={() => escolher(null)}>Remover imagem</button>
    </div>}
    {erro && <p className="form-error" role="alert">{erro}</p>}
  </div>
}
