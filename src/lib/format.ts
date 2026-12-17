import type { Unit } from "@/api/types"

const moneyFormat = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" })
const numberFormat = new Intl.NumberFormat("en-GB")
const decimalFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 })
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" })
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

/** 260 → "€2.60" */
export const formatMoney = (cents: number) => moneyFormat.format(cents / 100)

export const formatNumber = (value: number) => numberFormat.format(value)

/** An ISO timestamp → "14:05", in the browser's time zone. */
export const formatTime = (value: string | Date) => timeFormat.format(new Date(value))

/** → "Thursday 17 December" */
export const formatDay = (date: Date) => dayFormat.format(date)

const LARGER_UNIT: Partial<Record<Unit, string>> = { g: "kg", ml: "l" }

/** 2400 g → "2.4 kg", 1500 ml → "1.5 l", 4 pcs → "4 pcs". */
export function formatQuantity(quantity: number, unit?: Unit) {
  if (!unit) return formatNumber(quantity)
  const larger = LARGER_UNIT[unit]
  if (larger && Math.abs(quantity) >= 1000) {
    return `${decimalFormat.format(quantity / 1000)} ${larger}`
  }
  return `${formatNumber(quantity)} ${unit}`
}

export function greeting(now: Date) {
  const hour = now.getHours()
  if (hour < 5) return "Working late"
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}
