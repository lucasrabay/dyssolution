// Small text helpers shared by the result screen and the PDF report.

import { fill, type Lang } from '../../i18n/index.tsx'
import type { AssessmentRecord } from '../assessment/types.ts'
import { num } from './format.ts'
import { QUALITY } from './references.ts'
import type { InconclusiveReason, QualityItem } from './scoring.ts'
import type { ResultStrings } from './strings.ts'

/** Why a reading could not be measured, in plain words with its numbers. */
export function reasonText(r: InconclusiveReason, record: AssessmentRecord, t: ResultStrings, lang: Lang): string {
  switch (r) {
    case 'calibration': {
      const deg = record.modules.calibration?.accuracyDeg
      return deg == null
        ? t.reason_calibration_none
        : fill(t.reason_calibration, { deg: num(deg, 1, lang), max: num(QUALITY.calibrationMaxDeg, 1, lang) })
    }
    case 'camera':
      return t.reason_camera
    case 'lines':
      return fill(t.reason_lines, { pct: num(record.modules.silentReading?.assignableLinePct ?? 0, 0, lang), min: QUALITY.linesMinPct })
    case 'too-few-modules':
      return t.reason_too_few
  }
}

export function qualityValue(i: QualityItem, t: ResultStrings, lang: Lang): string {
  if (i.value === null) return '—'
  switch (i.key) {
    case 'accuracyDeg':
    case 'precisionDeg':
      return `${num(i.value, 1, lang)}°`
    case 'hz':
      return `${num(i.value, 0, lang)} Hz`
    case 'linesPct':
      return `${num(i.value, 0, lang)}%`
    case 'light':
    case 'face':
    case 'mic':
      return i.value ? t.yes : t.no
    default:
      return i.of !== undefined ? fill(t.ofN, { n: i.value, of: i.of }) : String(i.value)
  }
}
