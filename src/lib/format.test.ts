import { describe, expect, it } from "vitest"

import { formatMoney, formatQuantity, greeting } from "@/lib/format"

describe("formatMoney", () => {
  it("formats cents as euros", () => {
    expect(formatMoney(260)).toBe("€2.60")
    expect(formatMoney(123456)).toBe("€1,234.56")
  })
})

describe("formatQuantity", () => {
  it("switches to kg and l from 1000", () => {
    expect(formatQuantity(2400, "g")).toBe("2.4 kg")
    expect(formatQuantity(1000, "ml")).toBe("1 l")
    expect(formatQuantity(999, "ml")).toBe("999 ml")
  })

  it("keeps pieces as they are", () => {
    expect(formatQuantity(1200, "pcs")).toBe("1,200 pcs")
  })

  it("shows just the number when the unit is unknown", () => {
    expect(formatQuantity(5)).toBe("5")
  })
})

describe("greeting", () => {
  it("depends on the time of day", () => {
    expect(greeting(new Date(2026, 0, 1, 3))).toBe("Working late")
    expect(greeting(new Date(2026, 0, 1, 9))).toBe("Good morning")
    expect(greeting(new Date(2026, 0, 1, 14))).toBe("Good afternoon")
    expect(greeting(new Date(2026, 0, 1, 20))).toBe("Good evening")
  })
})
