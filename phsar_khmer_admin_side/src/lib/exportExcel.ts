import XLSXStyle from 'xlsx-js-style'

const GREEN_DARK = '166534'   // green-800
const GREEN_MID  = '15803D'   // green-700
const WHITE      = 'FFFFFF'
const BORDER_COLOR = 'D1D5DB'

const THIN = { style: 'thin' as const, color: { rgb: BORDER_COLOR } }
const BORDER = { top: THIN, bottom: THIN, left: THIN, right: THIN }

const titleStyle = {
  font: { bold: true, color: { rgb: WHITE }, sz: 13 },
  fill: { fgColor: { rgb: '052E1A' } },
  alignment: { horizontal: 'left', vertical: 'center' },
}

const headerStyle = {
  font: { bold: true, color: { rgb: WHITE }, sz: 11 },
  fill: { fgColor: { rgb: GREEN_DARK } },
  alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
  border: BORDER,
}

const subHeaderStyle = {
  font: { bold: true, color: { rgb: WHITE }, sz: 10 },
  fill: { fgColor: { rgb: GREEN_MID } },
  alignment: { horizontal: 'center', vertical: 'center' },
  border: BORDER,
}

const cellStyle = { border: BORDER, alignment: { vertical: 'center' as const } }
const moneyCellStyle = { ...cellStyle, numFmt: '$#,##0.00', alignment: { horizontal: 'right' as const, vertical: 'center' as const } }
const dateCellStyle  = { ...cellStyle, numFmt: 'yyyy-mm-dd' }

export function exportSheet(
  title: string,
  headers: string[],
  rows: (string | number | Date | null | undefined)[][],
  opts: {
    moneyCols?: number[]
    dateCols?: number[]
    subTitle?: string
    colWidths?: number[]
  } = {}
) {
  const { moneyCols = [], dateCols = [], subTitle, colWidths } = opts
  const totalCols = headers.length

  // Build array-of-arrays
  const aoa: (string | number | Date | null | undefined)[][] = [
    [title],
    ...(subTitle ? [[subTitle]] : []),
    headers,
    ...rows,
  ]

  const ws = XLSXStyle.utils.aoa_to_sheet(aoa)
  const titleRow = subTitle ? 3 : 2 // 0-indexed header row
  const dataStart = titleRow + 1

  // Merge title row
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: totalCols - 1 } }]
  if (subTitle) {
    ws['!merges'].push({ s: { r: 1, c: 0 }, e: { r: 1, c: totalCols - 1 } })
  }

  // Freeze header
  ws['!freeze'] = { xSplit: 0, ySplit: titleRow + 1 }

  // Row heights
  ws['!rows'] = [{ hpx: 28 }, ...(subTitle ? [{ hpx: 20 }] : []), { hpx: 22 }]

  // Column widths
  ws['!cols'] = colWidths
    ? colWidths.map(w => ({ wch: w }))
    : headers.map(h => ({ wch: Math.max(h.length + 4, 14) }))

  // Apply title styles
  for (let c = 0; c < totalCols; c++) {
    const ref = XLSXStyle.utils.encode_cell({ r: 0, c })
    if (!ws[ref]) ws[ref] = { t: 's', v: '' }
    ws[ref].s = titleStyle
  }
  if (subTitle) {
    for (let c = 0; c < totalCols; c++) {
      const ref = XLSXStyle.utils.encode_cell({ r: 1, c })
      if (!ws[ref]) ws[ref] = { t: 's', v: '' }
      ws[ref].s = subHeaderStyle
    }
  }

  // Apply header styles
  for (let c = 0; c < totalCols; c++) {
    const ref = XLSXStyle.utils.encode_cell({ r: titleRow, c })
    if (ws[ref]) ws[ref].s = headerStyle
  }

  // Apply data cell styles
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < totalCols; c++) {
      const ref = XLSXStyle.utils.encode_cell({ r: r + dataStart, c })
      if (!ws[ref]) continue
      if (moneyCols.includes(c)) ws[ref].s = moneyCellStyle
      else if (dateCols.includes(c)) ws[ref].s = dateCellStyle
      else ws[ref].s = cellStyle
    }
  }

  return ws
}

export function downloadWorkbook(wb: ReturnType<typeof XLSXStyle.utils.book_new>, filename: string) {
  XLSXStyle.writeFile(wb, filename)
}

export { XLSXStyle }
