export function RotuloCampo({ texto, obrigatorio }: { texto: string; obrigatorio?: boolean }) {
  return <span>{texto}{obrigatorio && <span className="required" aria-hidden="true">{'\u00a0*'}</span>}</span>
}
