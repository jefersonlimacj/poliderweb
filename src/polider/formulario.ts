export function campos(form: HTMLFormElement) {
  return Object.fromEntries(Array.from(new FormData(form), ([chave, valor]) => [chave, String(valor).trim()]))
}
