import { jsPDF } from 'jspdf'

export function gerarComprovanteCadastro(gabinete: string, dados: { rotulo: string; valor: string | null }[]) {
  const pdf = new jsPDF({ format: 'a4', orientation: 'portrait', unit: 'mm', compress: true })
  pdf.setProperties({ title: 'Comprovante de Cadastro' })

  pdf.setFont('helvetica', 'bold').setFontSize(22).setTextColor('#17364a')
  pdf.text('Comprovante de Cadastro', 16, 24)
  pdf.setFont('helvetica', 'normal').setFontSize(11)
  const nomeGabinete = pdf.splitTextToSize(gabinete, 178) as string[]
  pdf.text(nomeGabinete, 16, 32)
  let y = 38 + (nomeGabinete.length - 1) * 5
  pdf.setDrawColor('#17364a').line(16, y, 194, y)
  y += 8

  for (const { rotulo, valor } of dados) {
    pdf.setFont('helvetica', 'bold').setFontSize(9).setTextColor('#17364a')
    pdf.text(rotulo, 16, y)
    pdf.setFont('helvetica', 'normal').setFontSize(10).setTextColor('#17232c')
    const linhas = pdf.splitTextToSize(valor || 'Não informado', 134) as string[]
    pdf.text(linhas, 60, y, { lineHeightFactor: 1.25 })
    y += 8 + (linhas.length - 1) * 4.5
    pdf.setDrawColor('#d7dfe4').line(16, y - 4, 194, y - 4)
  }

  return pdf
}
