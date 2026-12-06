/**
 * A one-page PDF receipt, written by hand so the mock needs no PDF library. The real backend
 * returns a signed link to a receipt it generated; this only stands in for that file.
 *
 * Standard PDF fonts can't draw "₦", so amounts read "NGN".
 */
export interface ReceiptLine {
  label: string
  value: string
}

const escape = (text: string) =>
  text.replace(/[\\()]/g, (c) => `\\${c}`).replace(/[^\x20-\x7e]/g, '-')

/** Returns the PDF as a data URL, so it can be downloaded without a server. */
export function receiptPdf(title: string, lines: ReceiptLine[], footer: string): string {
  const ops: string[] = []
  const text = (x: number, y: number, size: number, bold: boolean, value: string) =>
    ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${escape(value)}) Tj ET`)

  text(56, 770, 20, true, 'Buhmol Media')
  text(56, 748, 11, false, 'Digital billboard advertising, Lagos')
  text(56, 700, 16, true, title)
  let y = 664
  for (const line of lines) {
    text(56, y, 11, false, line.label)
    text(240, y, 11, true, line.value)
    y -= 24
  }
  ops.push(`0.8 G 56 ${y + 8} m 539 ${y + 8} l S`)
  text(56, y - 16, 9, false, footer)

  const stream = ops.join('\n')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((body, index) => {
    offsets.push(pdf.length)
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  // The file is plain ASCII (see `escape`), so btoa can encode it directly.
  return `data:application/pdf;base64,${btoa(pdf)}`
}
