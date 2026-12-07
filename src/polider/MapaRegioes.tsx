import { useEffect, useRef, useState } from 'react'
import { LngLatBounds, Map as MapLibre, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import type { GeoJSONSource, StyleSpecification } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import type { AreasMapa } from './geografiaPessoas'
import 'maplibre-gl/dist/maplibre-gl.css'

const fonte = 'areas-ibge'
const camada = 'preenchimento-ibge'
const contornoSelecionado = 'selecao-ibge'
const fontesMapa = { Fredoka: import.meta.env.BASE_URL + 'assets/fonts/fredoka-latin.woff2' }
const estiloLocal: StyleSpecification = {
  version: 8, sources: {}, 'font-faces': fontesMapa,
  layers: [{ id: 'fundo', type: 'background', paint: { 'background-color': '#edf3f7' } }],
}

function desenharAreas(mapa: MapLibre, areas: AreasMapa) {
  mapa.getSource<GeoJSONSource>(fonte)?.setData(areas)
  const maior = areas.features.reduce((maximo, area) => Math.max(maximo, area.properties.total), 1)
  mapa.setPaintProperty(camada, 'fill-color', [
    'case', ['==', ['get', 'total'], 0], '#e1e9ef',
    ['interpolate', ['linear'], ['get', 'total'], 0, '#ffffff', maior, '#b0f801'],
  ])

  const limites = new LngLatBounds()
  for (const { geometry } of areas.features) {
    for (const aneis of geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) {
      for (const [longitude, latitude] of aneis[0]) limites.extend([longitude, latitude])
    }
  }
  if (!limites.isEmpty()) mapa.fitBounds(limites, { padding: 28, maxZoom: 12, duration: 0 })
}

export function MapaRegioes({ areas, selecionado, selecionar, rotulo }: {
  areas: AreasMapa; selecionado: string; selecionar: (codigo: string) => void; rotulo: string
}) {
  const container = useRef<HTMLDivElement>(null)
  const mapa = useRef<MapLibre>(null)
  const ultimoEstado = useRef({ areas, selecionado, selecionar })
  const [erro, definirErro] = useState(false)

  useEffect(() => {
    ultimoEstado.current = { areas, selecionado, selecionar }
  }, [areas, selecionado, selecionar])

  useEffect(() => {
    const elemento = container.current
    if (!elemento) return
    let instancia: MapLibre
    try {
      setWorkerUrl(workerUrl)
      instancia = new MapLibre({
        container: elemento, style: estiloLocal, center: [-38.5, -12.95], zoom: 8,
        cooperativeGestures: true, attributionControl: { compact: true, customAttribution: 'IBGE / CONDER · Malhas territoriais' },
        locale: {
          'Map.Title': 'Mapa',
          'NavigationControl.ZoomIn': 'Ampliar',
          'NavigationControl.ZoomOut': 'Reduzir',
          'AttributionControl.ToggleAttribution': 'Alternar créditos',
          'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl e role para ampliar o mapa',
          'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ e role para ampliar o mapa',
          'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa',
        },
      })
    } catch {
      const quadro = requestAnimationFrame(() => definirErro(true))
      return () => cancelAnimationFrame(quadro)
    }

    mapa.current = instancia
    instancia.addControl(new NavigationControl({ showCompass: false }))
    instancia.on('style.load', () => {
      instancia.addSource(fonte, { type: 'geojson', data: ultimoEstado.current.areas })
      instancia.addLayer({ id: camada, source: fonte, type: 'fill', paint: { 'fill-opacity': .78 } })
      instancia.addLayer({
        id: 'contornos-ibge', source: fonte, type: 'line',
        paint: { 'line-color': '#415a6e', 'line-width': 1, 'line-opacity': .65 },
      })
      instancia.addLayer({
        id: contornoSelecionado, source: fonte, type: 'line',
        filter: ['==', ['get', 'codigo'], ultimoEstado.current.selecionado],
        paint: { 'line-color': '#0b364e', 'line-width': 0.5 },
      })
      instancia.addLayer({
        id: 'nomes-dos-bairros', source: fonte, type: 'symbol', minzoom: 11,
        filter: ['has', 'municipio'],
        layout: {
          'symbol-placement': 'point',
          'text-anchor': 'center',
          'text-field': ['get', 'nome'],
          'text-font': ['Fredoka'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 13, 12, 17, 16],
          'text-padding': 4,
        },
        paint: { 'text-color': '#17364a', 'text-halo-color': '#fff', 'text-halo-width': 1.5 },
      })
      desenharAreas(instancia, ultimoEstado.current.areas)
    })
    instancia.on('mouseenter', camada, () => { instancia.getCanvas().style.cursor = 'pointer' })
    instancia.on('mouseleave', camada, () => { instancia.getCanvas().style.cursor = '' })
    instancia.on('click', camada, evento => {
      const codigo = evento.features?.[0]?.properties.codigo
      if (typeof codigo === 'string') ultimoEstado.current.selecionar(codigo)
    })

    const fundo = new AbortController()
    fetch('https://tiles.openfreemap.org/styles/positron', { signal: fundo.signal }).then(async resposta => {
      if (!resposta.ok) return
      const estilo: StyleSpecification = await resposta.json()
      if (estilo.version === 8 && !fundo.signal.aborted) {
        instancia.setStyle({ ...estilo, 'font-faces': { ...estilo['font-faces'], ...fontesMapa } }, { diff: false })
      }
    }).catch(() => {})
    const redimensionar = new ResizeObserver(() => instancia.resize())
    redimensionar.observe(elemento)

    return () => {
      fundo.abort()
      redimensionar.disconnect()
      instancia.remove()
      mapa.current = null
    }
  }, [])

  useEffect(() => {
    const atual = mapa.current
    if (atual?.getSource(fonte)) desenharAreas(atual, areas)
  }, [areas])

  useEffect(() => {
    const atual = mapa.current
    if (atual?.getLayer(contornoSelecionado)) atual.setFilter(contornoSelecionado, ['==', ['get', 'codigo'], selecionado])
  }, [selecionado])

  return <>
    <div ref={container} className="mapa-regioes" role="region" aria-label={rotulo} hidden={erro} />
    {erro && <p className="mapa-pessoas-aviso" role="status">Mapa indisponível neste navegador. Consulte as contagens na lista de regiões.</p>}
  </>
}
