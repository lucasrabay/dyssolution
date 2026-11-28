// Draws the report content (pdfContent.ts) into an A4 PDF, on the device.
// pdf-lib is loaded only when the report is asked for, and uses the PDF
// standard fonts, so nothing is downloaded and nothing leaves the browser.

import type { PDFFont, PDFPage, RGB } from 'pdf-lib'
import { encodeQr } from './qr.ts'
import type { Block, ReportContent } from './pdfContent.ts'
import { MARK_D, MARK_EYE, MARK_GRID, MARK_PUPIL } from '../../ui/brands/mark.ts'

const A4 = { w: 595.28, h: 841.89 }
const M = { x: 50, top: 56, bottom: 64 }
const WIDTH = A4.w - 2 * M.x

/**
 * The standard fonts only encode Windows-1252. Map what our copy uses outside
 * it and drop anything else, so drawing never throws.
 */
export function pdfSafe(text: string): string {
  const mapped = text
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/[−‒]/g, '-')
    .replace(/≈/g, '~')
    .replace(/→/g, '->')
    .replace(/[  ]/g, ' ')
  const extra = new Set('–—‘’“”•…€™'.split(''))
  return [...mapped].filter((ch) => ch.charCodeAt(0) <= 0xff || extra.has(ch)).join('')
}

export async function buildReportPdf(content: ReportContent, qrText: string): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  doc.setTitle(pdfSafe(content.title))
  doc.setSubject(pdfSafe(content.subtitle))
  doc.setProducer('Dyssolution')
  doc.setCreator('Dyssolution')

  const regular = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const ink = rgb(0.106, 0.122, 0.141)
  const muted = rgb(0.36, 0.39, 0.43)
  const accent = rgb(0.043, 0.345, 0.4)
  const line = rgb(0.85, 0.87, 0.89)
  const soft = rgb(0.94, 0.96, 0.96)

  let page: PDFPage = doc.addPage([A4.w, A4.h])
  let y = A4.h - M.top

  const newPage = () => {
    page = doc.addPage([A4.w, A4.h])
    y = A4.h - M.top
  }
  const ensure = (h: number) => {
    if (y - h < M.bottom) newPage()
  }

  const wrap = (text: string, font: PDFFont, size: number, width: number): string[] => {
    const out: string[] = []
    for (const para of pdfSafe(text).split('\n')) {
      let cur = ''
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const next = cur ? `${cur} ${word}` : word
        if (font.widthOfTextAtSize(next, size) <= width) cur = next
        else {
          if (cur) out.push(cur)
          cur = word
        }
      }
      out.push(cur)
    }
    return out
  }

  const write = (text: string, o: { font?: PDFFont; size?: number; color?: RGB; x?: number; width?: number; gap?: number } = {}) => {
    const font = o.font ?? regular
    const size = o.size ?? 10
    const lh = size * 1.4
    const x = o.x ?? M.x
    for (const l of wrap(text, font, size, o.width ?? WIDTH - (x - M.x))) {
      ensure(lh)
      page.drawText(l, { x, y: y - size, size, font, color: o.color ?? ink })
      y -= lh
    }
    y -= o.gap ?? 6
  }

  // ---------- header, first page ----------
  const qr = encodeQr(qrText, 'M')
  const qrSize = 92
  const cell = qrSize / (qr.size + 8)
  const qx = A4.w - M.x - qrSize
  const qy = A4.h - M.top - qrSize
  page.drawRectangle({ x: qx, y: qy, width: qrSize, height: qrSize, color: rgb(1, 1, 1) })
  qr.modules.forEach((row, r) =>
    row.forEach((dark, c) => {
      if (dark) page.drawRectangle({ x: qx + (c + 4) * cell, y: qy + qrSize - (r + 5) * cell, width: cell, height: cell, color: ink })
    }),
  )
  const headWidth = WIDTH - qrSize - 20
  // The mark (ui/brands/mark.ts) beside the name. drawSvgPath puts the path's
  // origin at (x, y) and draws downwards, as in SVG.
  const markPt = 22
  const ms = markPt / MARK_GRID
  page.drawSvgPath(MARK_D, { x: M.x, y, scale: ms, color: ink })
  page.drawSvgPath(MARK_EYE, { x: M.x, y, scale: ms, color: rgb(1, 1, 1) })
  page.drawCircle({ x: M.x + MARK_PUPIL.cx * ms, y: y - MARK_PUPIL.cy * ms, size: MARK_PUPIL.r * ms, color: accent })
  page.drawText('DYSSOLUTION', { x: M.x + markPt + 6, y: y - markPt / 2 - 3.5, size: 10, font: bold, color: ink })
  y -= markPt + 12
  write(content.title, { font: bold, size: 20, width: headWidth, gap: 2 })
  write(content.subtitle, { size: 10, color: muted, width: headWidth, gap: 2 })
  y = Math.min(y, qy - 4)
  write(content.qrCaption, { size: 7, color: muted, x: qx - 40, width: qrSize + 40, gap: 10 })
  page.drawLine({ start: { x: M.x, y }, end: { x: A4.w - M.x, y }, thickness: 1, color: accent })
  y -= 16

  // ---------- blocks ----------
  const drawBlock = (b: Block) => {
    switch (b.kind) {
      case 'heading':
        ensure(40)
        y -= 6
        write(b.text.toUpperCase(), { font: bold, size: 10, color: accent, gap: 4 })
        page.drawLine({ start: { x: M.x, y: y + 2 }, end: { x: A4.w - M.x, y: y + 2 }, thickness: 0.5, color: line })
        y -= 6
        return
      case 'para':
        if (b.tone === 'lead') write(b.text, { font: bold, size: 13, gap: 6 })
        else if (b.tone === 'strong') write(b.text, { font: bold, size: 10 })
        else if (b.tone === 'muted') write(b.text, { size: 9, color: muted })
        else write(b.text)
        return
      case 'bullets':
        for (const item of b.items) {
          ensure(14)
          page.drawCircle({ x: M.x + 4, y: y - 6.5, size: 1.6, color: accent })
          write(item, { x: M.x + 14, gap: 3 })
        }
        y -= 4
        return
      case 'quote': {
        const lines = wrap(b.text, regular, 10, WIDTH - 24)
        const h = 14 + 14 + lines.length * 14 + 8
        ensure(h)
        page.drawRectangle({ x: M.x, y: y - h, width: WIDTH, height: h, color: soft })
        page.drawRectangle({ x: M.x, y: y - h, width: 3, height: h, color: accent })
        y -= 10
        write(b.label, { font: bold, size: 8, color: muted, x: M.x + 14, gap: 2 })
        write(b.text, { x: M.x + 14, width: WIDTH - 24, gap: 0 })
        y -= 12
        return
      }
      case 'meta':
        for (const [k, v] of b.rows) {
          ensure(15)
          page.drawText(pdfSafe(k), { x: M.x, y: y - 10, size: 9, font: regular, color: muted })
          page.drawText(pdfSafe(v), { x: M.x + 110, y: y - 10, size: 10, font: k === b.rows[0][0] ? regular : bold, color: ink })
          y -= 15
        }
        y -= 6
        return
      case 'table': {
        const xs: number[] = []
        let acc = M.x
        for (const col of b.columns) {
          xs.push(acc)
          acc += col.width * WIDTH
        }
        const pad = 4
        const size = 8.5
        const lh = size * 1.35
        const rowOf = (cells: string[], font: PDFFont) => cells.map((cellText, i) => wrap(cellText, font, size, b.columns[i].width * WIDTH - 2 * pad))
        const header = rowOf(b.columns.map((c) => c.label), bold)
        const drawRow = (cells: string[][], font: PDFFont, color: RGB, fill?: RGB, isHeader = false) => {
          const h = Math.max(...cells.map((c) => c.length)) * lh + 2 * pad
          if (y - h < M.bottom) {
            newPage()
            // A table that continues on the next page repeats its header.
            if (!isHeader) drawRow(header, bold, muted, soft, true)
          }
          if (fill) page.drawRectangle({ x: M.x, y: y - h, width: WIDTH, height: h, color: fill })
          cells.forEach((linesOfCell, i) =>
            linesOfCell.forEach((l, j) => page.drawText(l, { x: xs[i] + pad, y: y - pad - size - j * lh + 1.5, size, font, color })),
          )
          y -= h
          page.drawLine({ start: { x: M.x, y }, end: { x: A4.w - M.x, y }, thickness: 0.5, color: line })
        }
        drawRow(header, bold, muted, soft, true)
        b.rows.forEach((r) => drawRow(rowOf(r, regular), regular, ink))
        y -= 6
        if (b.note) write(b.note, { size: 8, color: muted, gap: 8 })
        else y -= 4
        return
      }
    }
  }
  content.blocks.forEach(drawBlock)

  // ---------- footer on every page ----------
  const pages = doc.getPages()
  pages.forEach((p, i) => {
    p.drawLine({ start: { x: M.x, y: 44 }, end: { x: A4.w - M.x, y: 44 }, thickness: 0.5, color: line })
    p.drawText(pdfSafe(content.footer), { x: M.x, y: 32, size: 8, font: bold, color: ink })
    p.drawText(pdfSafe(content.generated), { x: M.x, y: 21, size: 7, font: regular, color: muted })
    const label = `${i + 1} / ${pages.length}`
    p.drawText(label, { x: A4.w - M.x - regular.widthOfTextAtSize(label, 8), y: 32, size: 8, font: regular, color: muted })
  })

  return doc.save()
}

/** Build the PDF and hand it to the browser as a download. */
export async function downloadReportPdf(content: ReportContent, qrText: string, fileName: string): Promise<void> {
  const bytes = await buildReportPdf(content, qrText)
  const blob = new Blob([bytes.slice().buffer], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${fileName}.pdf`
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
