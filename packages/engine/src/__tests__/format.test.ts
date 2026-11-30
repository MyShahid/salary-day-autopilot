import { describe, expect, it } from "vitest";
import { floorToRupees, formatPaise } from "../format";

describe("formatPaise", () => {
  it("shows paise when not .00", () => {
    expect(formatPaise(50037)).toBe("₹500.37");
  });

  it("hides .00", () => {
    expect(formatPaise(64000)).toBe("₹640");
  });

  it("keeps the trailing 0 in paise", () => {
    expect(formatPaise(35090)).toBe("₹350.90");
  });

  it("AirFiber amount", () => {
    expect(formatPaise(70682)).toBe("₹706.82");
  });

  it("under one rupee", () => {
    expect(formatPaise(5)).toBe("₹0.05");
  });

  it("zero", () => {
    expect(formatPaise(0)).toBe("₹0");
  });

  it("Indian grouping with paise", () => {
    expect(formatPaise(12000050)).toBe("₹1,20,000.50");
  });

  it("Indian grouping for one crore", () => {
    expect(formatPaise(1000000000)).toBe("₹1,00,00,000");
  });

  it("negative gives a leading minus", () => {
    expect(formatPaise(-15100)).toBe("-₹151");
  });

  it("negative with paise", () => {
    expect(formatPaise(-50037)).toBe("-₹500.37");
  });

  it("non-integer input is rounded to the nearest paisa", () => {
    expect(formatPaise(50036.6)).toBe("₹500.37");
    expect(formatPaise(50037.4)).toBe("₹500.37");
  });
});

describe("floorToRupees", () => {
  it("rounds down to whole rupees", () => {
    expect(floorToRupees(64025)).toBe(640);
  });

  it("exact rupees stay the same", () => {
    expect(floorToRupees(64000)).toBe(640);
  });

  it("under one rupee gives 0", () => {
    expect(floorToRupees(99)).toBe(0);
  });

  it("zero", () => {
    expect(floorToRupees(0)).toBe(0);
  });

  it("negative gives 0", () => {
    expect(floorToRupees(-15100)).toBe(0);
    expect(floorToRupees(-1)).toBe(0);
  });

  it("non-integer input is rounded to the nearest paisa first", () => {
    expect(floorToRupees(64099.6)).toBe(641);
    expect(floorToRupees(64099.4)).toBe(640);
  });
});
