import { useEffect, useRef, useState } from 'react'
import { fraseFilaPadrao } from './dados'

function tocarChamada(contexto: AudioContext) {
  const inicio = contexto.currentTime
  const volume = contexto.createGain()
  const tom = contexto.createOscillator()
  volume.gain.setValueAtTime(0, inicio)
  volume.gain.linearRampToValueAtTime(0.16, inicio + 0.025)
  volume.gain.setValueAtTime(0.16, inicio + 0.24)
  volume.gain.linearRampToValueAtTime(0, inicio + 0.42)
  tom.frequency.setValueAtTime(660, inicio)
  tom.frequency.setValueAtTime(880, inicio + 0.18)
  tom.connect(volume).connect(contexto.destination)
  tom.start(inicio)
  tom.stop(inicio + 0.42)
  tom.onended = () => { tom.disconnect(); volume.disconnect() }
}

export function SomPainelFila({ protocolo, nome, bip, vozAtiva, frase }: { bip: boolean; vozAtiva: boolean; frase?: string | null; protocolo?: string | null; nome?: string | null }) {
  const [ativo, definirAtivo] = useState(false)
  const [aviso, definirAviso] = useState('')
  const audio = useRef<AudioContext | null>(null)
  const ultimoProtocolo = useRef<string | null>(null)
  const anuncio = useRef<number | undefined>(undefined)
  const fala = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => () => {
    window.clearTimeout(anuncio.current)
    if (fala.current) window.speechSynthesis.cancel()
    void audio.current?.close().catch(() => undefined)
    audio.current = null
  }, [])

  useEffect(() => {
    if (!vozAtiva || !protocolo) {
      window.clearTimeout(anuncio.current)
      if (fala.current) window.speechSynthesis.cancel()
      if (!protocolo) ultimoProtocolo.current = null
    }
    if (!ativo || !protocolo || protocolo === ultimoProtocolo.current || !audio.current) return
    ultimoProtocolo.current = protocolo
    window.clearTimeout(anuncio.current)
    if (fala.current) window.speechSynthesis.cancel()
    if (bip) tocarChamada(audio.current)
    if (!vozAtiva) return
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      definirAviso('Este navegador não oferece anúncio por voz.')
      return
    }
    anuncio.current = window.setTimeout(() => {
      const chamada = new SpeechSynthesisUtterance(
        (frase || fraseFilaPadrao).replaceAll('{nome}', () => nome?.trim() || 'Protocolo ' + protocolo),
      )
      chamada.lang = 'pt-BR'
      chamada.rate = 0.9
      const voz = window.speechSynthesis.getVoices().find(opcao => opcao.lang.toLowerCase() === 'pt-br')
      if (voz) chamada.voice = voz
      chamada.onend = () => { if (fala.current === chamada) fala.current = null }
      chamada.onerror = evento => {
        if (fala.current === chamada) fala.current = null
        if (evento.error !== 'canceled' && evento.error !== 'interrupted')
          definirAviso('O navegador não conseguiu anunciar a chamada por voz.')
      }
      fala.current = chamada
      window.speechSynthesis.speak(chamada)
    }, bip ? 480 : 0)
  }, [ativo, protocolo, nome, bip, vozAtiva, frase])

  async function alternarSom() {
    if (ativo) {
      definirAtivo(false)
      definirAviso('')
      window.clearTimeout(anuncio.current)
      if (fala.current) window.speechSynthesis.cancel()
      fala.current = null
      const contexto = audio.current
      audio.current = null
      void contexto?.close().catch(() => undefined)
      return
    }
    if (audio.current) return
    definirAviso('')
    try {
      const contexto = new AudioContext()
      audio.current = contexto
      await contexto.resume()
      if (audio.current !== contexto) return
      ultimoProtocolo.current = null
      definirAtivo(true)
    } catch {
      const contexto = audio.current
      audio.current = null
      void contexto?.close().catch(() => undefined)
      definirAviso('Não foi possível ativar o som neste navegador.')
    }
  }

  if (!bip && !vozAtiva) return null
  return <div className="queue-som">
    <button type="button" className="btn" onClick={() => void alternarSom()}>{ativo ? 'Desativar som' : 'Ativar som'}</button>
    {aviso && <small role="status">{aviso}</small>}
  </div>
}
