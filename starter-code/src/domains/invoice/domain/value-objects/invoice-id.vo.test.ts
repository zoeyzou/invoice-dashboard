import { describe, it, expect } from "vitest";
import { InvoiceId } from "~/domains/invoice/domain/value-objects/invoice-id.vo";

describe("InvoiceId Value Object", () => {
  it("should create InvoiceId from valid string", () => {
    const id = InvoiceId.create("RT3080");
    expect(id.toString()).toBe("RT3080");
  });

  it("should convert to uppercase", () => {
    const id = InvoiceId.create("rt3080");
    expect(id.toString()).toBe("RT3080");
  });

  it("should generate valid InvoiceId format", () => {
    const id = InvoiceId.generate();
    const idString = id.toString();
    expect(idString).toMatch(/^[A-Z]{2}\d{4}$/);
  });

  it("should throw error for invalid format", () => {
    expect(() => InvoiceId.create("invalid")).toThrow();
    expect(() => InvoiceId.create("RT30")).toThrow();
    expect(() => InvoiceId.create("RT30800")).toThrow();
    expect(() => InvoiceId.create("123456")).toThrow();
  });

  it("should compare InvoiceIds correctly", () => {
    const id1 = InvoiceId.create("RT3080");
    const id2 = InvoiceId.create("RT3080");
    const id3 = InvoiceId.create("XM9141");

    expect(id1.equals(id2)).toBe(true);
    expect(id1.equals(id3)).toBe(false);
  });
});
