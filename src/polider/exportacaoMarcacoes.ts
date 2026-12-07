import type { Marcacao } from '../hooks/useMarcacoes'
import { dia, rotulosContato } from './dados'
import { dataMarcacao, statusMarcacao } from './formatosMarcacao'

function baixar(arquivo: Blob, nome: string) {
  const url = URL.createObjectURL(arquivo)
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const comoData = (dia?: string | null) => dia ? new Date(dia + 'T00:00:00Z') : null
const formaData = 'dd/mm/yyyy'

async function excel(registros: Marcacao[]) {
  const { default: ExcelJS } = await import('exceljs')
  const livro = new ExcelJS.Workbook()
  const aba = livro.addWorksheet('Marcações', { views: [{ state: 'frozen', ySplit: 1 }] })
  aba.columns = [
    { header: 'Atendimento', width: 18, style: { numFmt: '@' } },
    { header: 'Pessoa', width: 36 },
    { header: 'Nº SUS', width: 20, style: { numFmt: '@' } },
    { header: 'CPF', width: 18, style: { numFmt: '@' } },
    { header: 'Data nasc.', width: 16, style: { numFmt: formaData } },
    { header: 'Especialidade', width: 23 },
    { header: 'Tipo de exame', width: 32 },
    { header: rotulosContato.telefone, width: 20, style: { numFmt: '@' } },
    { header: rotulosContato.telefoneSecundario, width: 23, style: { numFmt: '@' } },
    { header: 'Liderança', width: 26 },
    { header: 'Data do atendimento', width: 23, style: { numFmt: formaData } },
    { header: 'Status', width: 16 },
    { header: 'Retorno', width: 12 },
    { header: 'Data da consulta anterior', width: 27, style: { numFmt: formaData } },
    { header: 'Médico', width: 32 },
    { header: 'CRM-BA', width: 14, style: { numFmt: '@' } },
    { header: 'Observações', width: 52, style: { alignment: { wrapText: true, vertical: 'top' } } },
  ]
  for (const registro of registros) {
    const p = registro.pessoa
    aba.addRow([
      registro.protocolo, p.nome, p.numeroSus, p.cpf, comoData(p.dataNascimento),
      registro.especialidade.nome, registro.tipoExame, p.telefone, p.telefoneSecundario,
      p.lideranca?.nome, comoData(registro.dataAtendimento), statusMarcacao[registro.status],
      registro.retorno ? 'Sim' : 'Não', comoData(registro.dataConsulta), registro.medico?.nome,
      registro.medico?.crmBa, registro.observacao,
    ])
  }
  aba.autoFilter = { from: 'A1', to: { row: aba.rowCount, column: aba.columnCount } }
  const cabecalho = aba.getRow(1)
  cabecalho.height = 23
  cabecalho.font = { color: { argb: 'FFFFFFFF' }, bold: true }
  cabecalho.alignment = { vertical: 'middle' }
  cabecalho.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF415A6E' } }
  const conteudo = await livro.xlsx.writeBuffer()
  return new Blob([conteudo], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

async function pdf(registros: Marcacao[], gabinete: string) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true })
  doc.setProperties({ title: 'Marcações · Políder' })
  autoTable(doc, {
    head: [['Pessoa e nascimento', 'Documentos', 'Contatos', 'Liderança', 'Atendimento e exame', 'Status', 'Retorno', 'Observações']],
    body: registros.map(r => {
      const p = r.pessoa
      return [
        [p.nome, dataMarcacao(p.dataNascimento)].filter(Boolean).join('\n'),
        ['SUS: ' + (p.numeroSus || '-'), 'CPF: ' + (p.cpf || '-')].join('\n'),
        [p.telefone && rotulosContato.telefone + '\n' + p.telefone,
          p.telefoneSecundario && rotulosContato.telefoneSecundario + '\n' + p.telefoneSecundario].filter(Boolean).join('\n'),
        p.lideranca?.nome || '',
        [r.especialidade.nome, r.tipoExame, dataMarcacao(r.dataAtendimento), r.protocolo].filter(Boolean).join('\n'),
        statusMarcacao[r.status],
        r.retorno ? ['Sim · ' + dataMarcacao(r.dataConsulta), r.medico?.nome, r.medico && 'CRM-BA ' + r.medico.crmBa]
          .filter(Boolean).join('\n') : 'Não',
        r.observacao || '',
      ]
    }),
    margin: { top: 27, bottom: 12, left: 10, right: 10 },
    styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak' },
    headStyles: { fillColor: [65, 90, 110] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    rowPageBreak: 'avoid',
    columnStyles: {
      0: { cellWidth: 39 }, 1: { cellWidth: 34 }, 2: { cellWidth: 25 }, 3: { cellWidth: 26 },
      4: { cellWidth: 45 }, 5: { cellWidth: 17 }, 6: { cellWidth: 40 }, 7: { cellWidth: 51 },
    },
    didDrawPage({ pageNumber }) {
      doc.setTextColor(65, 90, 110)
      doc.setFontSize(15)
      doc.text('Marcações · Políder', 10, 13)
      doc.setFontSize(9)
      doc.text(doc.splitTextToSize(gabinete, 270).slice(0, 2), 10, 19)
      doc.text('Página ' + pageNumber, 287, 203, { align: 'right' })
    },
  })
  return doc.output('blob')
}

export async function baixarMarcacoes(formato: 'PDF' | 'XLSX', registros: Marcacao[], gabinete: string) {
  const arquivo = await (formato === 'PDF' ? pdf(registros, gabinete) : excel(registros))
  baixar(arquivo, 'marcacoes-' + dia() + '.' + formato.toLowerCase())
}
