import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CLAIMS } from '../../i18n/claims.ts'
import { DEMO_RECORD, DEMO_RECORD_INCONCLUSIVE, DEMO_RECORD_LOW } from './demo.ts'
import { reportContent } from './pdfContent.ts'
import { buildReportPdf, pdfSafe } from './pdfReport.ts'
import { scoreRecord } from './scoring.ts'
import { RESULT_STRINGS } from './strings.ts'
import { buildPayload, summaryText } from './summary.ts'

const DEMOS = { indicators: DEMO_RECORD, none: DEMO_RECORD_LOW, unmeasurable: DEMO_RECORD_INCONCLUSIVE }
const FORBIDDEN = /\b(elevado|baixo|inconclusiv\w*|risco|probabilidade|score|índice|tem dislexia|detectamos|dentro do esperado|sem risco)\b/i

describe('PDF report content (decision 0007)', () => {
  for (const [name, record] of Object.entries(DEMOS)) {
    for (const lang of ['pt', 'en'] as const) {
      it(`${name} / ${lang}: no level, score or reassurance; always "not a diagnosis"`, () => {
        const content = reportContent(record, scoreRecord(record), RESULT_STRINGS[lang], CLAIMS[lang], lang)
        const all = [content.title, content.subtitle, content.footer, ...content.blocks.map((b) => JSON.stringify(b))].join('\n')
        if (lang === 'pt') expect(all).not.toMatch(FORBIDDEN)
        expect(all).toMatch(lang === 'pt' ? /não é diagnóstico|Não constitui diagnóstico|Isto não é um diagnóstico/i : /not a diagnosis/i)
        expect(content.footer).toBe(CLAIMS[lang].footer)
      })
    }
  }
  it('lists the indicators with their numbers, and the readings with total time', () => {
    const c = reportContent(DEMO_RECORD, scoreRecord(DEMO_RECORD), RESULT_STRINGS.pt, CLAIMS.pt, 'pt')
    const text = JSON.stringify(c.blocks)
    expect(text).toContain(CLAIMS.pt.indicatorsHeadline)
    expect(text).toContain(CLAIMS.pt.severalAgree)
    expect(text).toContain('Tempo total')
    expect(text).toContain('Tempo por linha')
  })
  it('says so when the session was the short one, and only then', () => {
    const scored = scoreRecord(DEMO_RECORD_LOW)
    const short = reportContent(DEMO_RECORD_LOW, scored, RESULT_STRINGS.pt, CLAIMS.pt, 'pt', new Date(), { short: true })
    expect(JSON.stringify(short.blocks)).toContain(RESULT_STRINGS.pt.shortNote)
    expect(RESULT_STRINGS.pt.shortNote).not.toMatch(FORBIDDEN)
    const full = reportContent(DEMO_RECORD_LOW, scored, RESULT_STRINGS.pt, CLAIMS.pt, 'pt')
    expect(JSON.stringify(full.blocks)).not.toContain(RESULT_STRINGS.pt.shortNote)
  })
  it('a reading that could not be measured shows reasons, not measures', () => {
    const c = reportContent(DEMO_RECORD_INCONCLUSIVE, scoreRecord(DEMO_RECORD_INCONCLUSIVE), RESULT_STRINGS.pt, CLAIMS.pt, 'pt')
    const headings = c.blocks.filter((b) => b.kind === 'heading').map((b) => (b as { text: string }).text)
    expect(headings).not.toContain(RESULT_STRINGS.pt.rpMeasures)
    expect(JSON.stringify(c.blocks)).toContain(CLAIMS.pt.unmeasurableHeadline)
  })
})

describe('PDF drawing', () => {
  it('maps characters the standard fonts cannot encode', () => {
    expect(pdfSafe('≥ 2° – ok → ≈ ✓')).toBe('>= 2° – ok -> ~ ')
  })
  for (const [name, record] of Object.entries(DEMOS)) {
    it(`builds a valid PDF for ${name}`, async () => {
      const s = scoreRecord(record)
      const t = RESULT_STRINGS.pt
      const content = reportContent(record, s, t, CLAIMS.pt, 'pt')
      const bytes = await buildReportPdf(content, summaryText(buildPayload(record, s), t, CLAIMS.pt, 'pt'))
      expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-')
      expect(bytes.length).toBeGreaterThan(2000)
      if (process.env.PDF_OUT) writeFileSync(`${process.env.PDF_OUT}/report-${name}.pdf`, bytes)
    })
  }
})
