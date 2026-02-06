import { describe, it, expect } from "vitest";
import { InvoiceCalculatorService } from "~/domains/invoice/domain/services/invoice-calculator.service";
import { InvoiceItem } from "~/domains/invoice/domain/value-objects/invoice-item.vo";

describe("InvoiceCalculatorService", () => {
  describe("calculateTotal", () => {
    it("should return 0 for empty items", () => {
      expect(InvoiceCalculatorService.calculateTotal([])).toBe(0);
    });

    it("should sum item totals correctly", () => {
      const items = [
        new InvoiceItem("Item 1", 2, 10.5),
        new InvoiceItem("Item 2", 1, 25.0),
      ];
      expect(InvoiceCalculatorService.calculateTotal(items)).toBe(46.0);
    });

    it("should round to two decimal places", () => {
      const items = [new InvoiceItem("Item", 3, 10.333)];
      expect(InvoiceCalculatorService.calculateTotal(items)).toBe(31);
    });
  });

  describe("calculatePaymentDue", () => {
    it("should add payment terms days to createdAt", () => {
      const createdAt = new Date("2021-08-18");
      const due = InvoiceCalculatorService.calculatePaymentDue(createdAt, 30);
      expect(due.getFullYear()).toBe(2021);
      expect(due.getMonth()).toBe(8); // September (0-indexed)
      expect(due.getDate()).toBe(17); // 18 + 30 = 48, then month rollover
    });

    it("should handle Net 1 Day", () => {
      const createdAt = new Date("2021-08-18");
      const due = InvoiceCalculatorService.calculatePaymentDue(createdAt, 1);
      expect(due.getDate()).toBe(19);
    });

    it("should handle Net 7 Days", () => {
      const createdAt = new Date("2021-08-18");
      const due = InvoiceCalculatorService.calculatePaymentDue(createdAt, 7);
      expect(due.getDate()).toBe(25);
    });
  });
});
