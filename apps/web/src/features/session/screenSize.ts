// An automatic, approximate estimate of the screen's physical width.
//
// Browsers do not expose the physical size of a screen. They do expose its
// size in CSS pixels, and operating systems pick their display scaling so that
// a CSS pixel has roughly the same physical size on every screen:
//   - Windows (and Linux) aim at about 96-120 CSS px per inch: most
//     panels of 95-110 DPI get 100%, denser ones 125% or 150%, which brings
//     them back near that range (Microsoft, "High DPI and Windows").
//   - A MacBook's built-in Retina screen, at its default "looks like"
//     resolution, has about 127-133 CSS px per inch on every model.
//   - ChromeOS keeps small school Chromebooks (11.6" 1366x768) at 100%, about
//     135 CSS px per inch, and scales 14" 1080p ones to about 126: about 130.
//     The Windows figure was 28% off on the 11.6" one, which the tests caught.
// So the width in CSS px over a density per platform gives the width in cm.
//
// Expected error, worked out for common screens in screenSize.test.ts: within
// about 8% on laptops and Chromebooks at their default scaling, and up to
// about 12% on common monitors. That beats the fixed 30 cm assumed before,
// which was 43-50% off on a 24-27" monitor.
//
// The estimate is off when the person changed the display scaling or the
// browser zoom. A MacBook at a scaled resolution ("More Space") comes out about
// 17% too wide, so a MacBook at a width that is not a default gets a wider
// margin.
//
// The estimate is for the degrees only (engine.ts, sessionGeometry). It never
// goes into the session record, whose screen width means measured or nothing.

export type Platform = 'mac' | 'windows' | 'linux' | 'chromeos' | 'other'

export interface ScreenReading {
  platform: Platform
  /** window.screen.width and height, CSS px. */
  widthPx: number
  heightPx: number
  devicePixelRatio: number
}

export type ScreenSizeSource = 'mac-builtin' | 'chromeos' | 'os-scaling'

export interface ScreenSizeEstimate {
  widthCm: number
  source: ScreenSizeSource
  /** Expected error either way, percent. */
  marginPct: number
}

const CM_PER_INCH = 2.54
/** CSS px per inch of a MacBook's built-in screen at its default resolution. */
export const MAC_BUILTIN_PPI = 128
/** CSS px per inch of a Chromebook screen at ChromeOS's default scaling. */
export const CHROMEOS_PPI = 130
/** CSS px per inch on other screens at the operating system's recommended scaling. */
export const OS_SCALED_PPI = 105

/** Default "looks like" widths of MacBook built-in screens: 13.3", 13.6", 14.2", 15.3" and 16.2". */
const MACBOOK_DEFAULT_WIDTHS = [1440, 1470, 1512, 1710, 1728]

/** MacBook screens are 16:10 or a little taller; external monitors are mostly 16:9 or wider. */
function looksLikeMacBook(r: ScreenReading): boolean {
  const aspect = r.widthPx / r.heightPx
  return r.platform === 'mac' && r.devicePixelRatio >= 2 && aspect >= 1.45 && aspect <= 1.65
}

export function estimateScreenWidth(r: ScreenReading): ScreenSizeEstimate | null {
  if (!(r.widthPx > 0) || !(r.heightPx > 0)) return null
  if (looksLikeMacBook(r)) {
    const atDefault = MACBOOK_DEFAULT_WIDTHS.includes(r.widthPx)
    return { widthCm: round1((r.widthPx / MAC_BUILTIN_PPI) * CM_PER_INCH), source: 'mac-builtin', marginPct: atDefault ? 5 : 20 }
  }
  if (r.platform === 'chromeos') {
    return { widthCm: round1((r.widthPx / CHROMEOS_PPI) * CM_PER_INCH), source: 'chromeos', marginPct: 10 }
  }
  return { widthCm: round1((r.widthPx / OS_SCALED_PPI) * CM_PER_INCH), source: 'os-scaling', marginPct: 15 }
}

export function detectPlatform(userAgent: string, hintPlatform?: string): Platform {
  const p = (hintPlatform ?? '').toLowerCase()
  const ua = userAgent.toLowerCase()
  if (p === 'macos' || ua.includes('macintosh') || ua.includes('mac os x')) return 'mac'
  if (p === 'windows' || ua.includes('windows')) return 'windows'
  if (p === 'chrome os' || p === 'chromeos' || ua.includes('cros')) return 'chromeos'
  if (p === 'linux' || ua.includes('linux')) return 'linux'
  return 'other'
}

/** The screen this page is on, as the browser reports it. Browser only. */
export function readScreen(): ScreenReading {
  const hint = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform
  return {
    platform: detectPlatform(navigator.userAgent, hint),
    widthPx: window.screen.width,
    heightPx: window.screen.height,
    devicePixelRatio: window.devicePixelRatio,
  }
}

function round1(x: number): number {
  return Math.round(x * 10) / 10
}
