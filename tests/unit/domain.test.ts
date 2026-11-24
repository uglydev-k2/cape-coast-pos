import { describe, expect, it } from "vitest";
import { formatGHS, parseCedis, quickTenders } from "@/lib/money";
import { itemLabel, receivePreview, stockBreakdown, unitLabel } from "@/lib/units";
import { addToBasket, basketTotal, changeDue, findShortages, resolveLines } from "@/lib/basket";
import type { Product } from "@/lib/types";

const water: Product = {
  id: "w", name: "Water", variant: "500 ml", category: "Drinks", base_unit: "bottle", low_stock_threshold: 0,
  stock_on_hand: 25, favourite: true, archived: false,
  units: [
    { id: "b", name: "bottle", base_qty: 1, is_base: true, sort_order: 1, active: true, prices: { retail: 300, wholesale: 270 } },
    { id: "p", name: "pack", base_qty: 6, is_base: false, sort_order: 2, active: true, prices: { retail: 1700 } },
    { id: "c", name: "carton", base_qty: 24, is_base: false, sort_order: 3, active: true, prices: { retail: 6000 } },
  ],
};

describe("money", () => {
  it("formats pesewas as GH₵ with two decimals", () => {
    expect(formatGHS(6900)).toBe("GH₵69.00");
    expect(formatGHS(5)).toBe("GH₵0.05");
    expect(formatGHS(-500)).toBe("−GH₵5.00");
    expect(formatGHS(123456)).toBe("GH₵1,234.56");
  });
  it("parses typed cedi amounts into integer pesewas", () => {
    expect(parseCedis("20")).toBe(2000);
    expect(parseCedis("3.5")).toBe(350);
    expect(parseCedis("0.10")).toBe(10);
    expect(parseCedis("1,200.00")).toBe(120000);
    expect(parseCedis("1.234")).toBeNull();
    expect(parseCedis("-1")).toBeNull();
    expect(parseCedis("abc")).toBeNull();
  });
  it("suggests quick tenders at or above the total", () => {
    expect(quickTenders(1200)).toEqual([1200, 1500, 2000, 5000, 10000]);
    expect(changeDue(1200, 2000)).toBe(800);
    expect(changeDue(1200, 1000)).toBeNull();
  });
});

describe("units", () => {
  it("makes carton and single readable at a glance", () => {
    expect(itemLabel(water, water.units[2])).toBe("Water 500 ml · carton of 24");
    expect(itemLabel(water, water.units[0])).toBe("Water 500 ml · 1 bottle");
    expect(unitLabel(water.units[1], "bottle")).toBe("pack of 6");
  });
  it("previews receiving in base units", () => {
    expect(receivePreview(3, water.units[2], "bottle")).toBe("3 cartons × 24 = 72 bottles added");
    expect(receivePreview(5, water.units[0], "bottle")).toBe("5 bottles added");
  });
  it("breaks stock into the largest unit", () => {
    expect(stockBreakdown(water, 45)).toBe("1 carton + 21 bottles");
    expect(stockBreakdown(water, 48)).toBe("2 cartons");
    expect(stockBreakdown(water, 5)).toBe("5 bottles");
  });
});

describe("basket", () => {
  it("adds demand across units of the same product", () => {
    let lines = addToBasket([], "w", "c", "retail", "k1");
    lines = addToBasket(lines, "w", "b", "retail", "k2");
    lines = addToBasket(lines, "w", "b", "retail", "k3"); // merges
    expect(lines).toHaveLength(2);
    const resolved = resolveLines(lines, [water]);
    expect(basketTotal(resolved)).toBe(6000 + 600);
    expect(findShortages(resolved)).toEqual([
      { product_id: "w", name: "Water 500 ml", base_unit: "bottle", available: 25, requested: 26 },
    ]);
  });
  it("keeps retail and wholesale as separate lines for the same unit", () => {
    let lines = addToBasket([], "w", "b", "retail", "k1");
    lines = addToBasket(lines, "w", "b", "wholesale", "k2");
    const r = resolveLines(lines, [water]);
    expect(r.map((x) => x.unitPrice)).toEqual([300, 270]);
  });
});
