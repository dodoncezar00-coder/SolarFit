import type { Lang } from '../i18n/translations'

const LOCALE: Record<Lang, string> = { en: 'en-GB', ro: 'ro-RO', ru: 'ru-RU' }

export function fmt(lang: Lang, value: number, digits = 0): string {
  return new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value)
}

/** Rounds lei to a readable figure: 183,412 → "183,400". */
export function lei(lang: Lang, value: number): string {
  const step = Math.abs(value) >= 10_000 ? 100 : 10
  return fmt(lang, Math.round(value / step) * step)
}
