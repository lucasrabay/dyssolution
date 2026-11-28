// The product's mark: a heavy D, the first letter of Dyssolution, with an eye
// inside it looking ahead, the way a reader's eyes move along a line. The same
// in every visual direction; only its colours follow the brand tokens.
// docs/ux/logo.md has the construction and the rules.
//
// Plain data on a 32-unit grid, cubic curves only, so the web app, the
// favicon (apps/web/public/favicon.svg) and the PDF report (pdf-lib) draw the
// same shape.

export const MARK_GRID = 32

/** The D, filled with the text colour. */
export const MARK_D = 'M6 4.5H15.5C21.851 4.5 27 9.649 27 16C27 22.351 21.851 27.5 15.5 27.5H6Z'

/** The eye cut out of the D, filled with the surface colour. */
export const MARK_EYE = 'M10 16C12.2 12.4 14.6 10.7 17 10.7C19.4 10.7 21.8 12.4 24 16C21.8 19.6 19.4 21.3 17 21.3C14.6 21.3 12.2 19.6 10 16Z'

/** The pupil, in the accent colour, a little right of centre: looking ahead. */
export const MARK_PUPIL = { cx: 18, cy: 16, r: 3.3 } as const
