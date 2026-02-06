import { describe, it, expect } from "vitest";
import { Invoice } from "~/domains/invoice/domain/entities/invoice.entity";
import { InvoiceId } from "~/domains/invoice/domain/value-objects/invoice-id.vo";
import { Address } from "~/domains/invoice/domain/value-objects/address.vo";
import { InvoiceItem } from "~/domains/invoice/domain/value-objects/invoice-item.vo";

describe("Invoice Entity", () => {
  const senderAddress = new Address(
    "19 Union Terrace",
    "London",
    "E1 3EZ",
    "United Kingdom"
  );

  const clientAddress = new Address(
    "106 Kendell Street",
    "Sharrington",
    "NR24 5WQ",
    "United Kingdom"
  );

  const items = [
    new InvoiceItem("Brand Guidelines", 1, 1800.9),
    new InvoiceItem("Email Design", 2, 200.0),
  ];

  it("should create an invoice with valid data", () => {
    const invoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "paid",
      senderAddress,
      clientAddress,
      items
    );

    expect(invoice.id.toString()).toBe("RT3080");
    expect(invoice.description).toBe("Re-branding");
    expect(invoice.total).toBe(2200.9);
  });

  it("should calculate total correctly from items", () => {
    const invoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "paid",
      senderAddress,
      clientAddress,
      items
    );

    expect(invoice.total).toBe(2200.9);
  });

  it("should mark invoice as paid", () => {
    const invoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "pending",
      senderAddress,
      clientAddress,
      items
    );

    const paidInvoice = invoice.markAsPaid();
    expect(paidInvoice.status).toBe("paid");
  });

  it("should throw error when marking already paid invoice as paid", () => {
    const invoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "paid",
      senderAddress,
      clientAddress,
      items
    );

    expect(() => invoice.markAsPaid()).toThrow("Invoice is already paid");
  });

  it("should check if invoice can be edited", () => {
    const draftInvoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "draft",
      senderAddress,
      clientAddress,
      items
    );

    const pendingInvoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "pending",
      senderAddress,
      clientAddress,
      items
    );

    const paidInvoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "paid",
      senderAddress,
      clientAddress,
      items
    );

    expect(draftInvoice.canBeEdited()).toBe(true);
    expect(pendingInvoice.canBeEdited()).toBe(true);
    expect(paidInvoice.canBeEdited()).toBe(false);
  });

  it("should require all fields for pending/paid invoices", () => {
    const draftInvoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "draft",
      senderAddress,
      clientAddress,
      items
    );

    const pendingInvoice = new Invoice(
      InvoiceId.create("RT3080"),
      new Date("2021-08-18"),
      new Date("2021-08-19"),
      "Re-branding",
      1,
      "Jensen Huang",
      "jensenh@mail.com",
      "pending",
      senderAddress,
      clientAddress,
      items
    );

    expect(draftInvoice.requiresAllFields()).toBe(false);
    expect(pendingInvoice.requiresAllFields()).toBe(true);
  });
});
