import type { InvoiceItem } from "../value-objects/invoice-item.vo";

/**
 * Invoice Calculator Service
 * Handles invoice calculations
 */
export class InvoiceCalculatorService {
  /**
   * Calculate total from items
   */
  static calculateTotal(items: readonly InvoiceItem[]): number {
    if (items.length === 0) {
      return 0;
    }

    return Number(
      items.reduce((sum, item) => sum + item.total, 0).toFixed(2)
    );
  }

  /**
   * Calculate payment due date
   */
  static calculatePaymentDue(createdAt: Date, paymentTerms: number): Date {
    const dueDate = new Date(createdAt);
    dueDate.setDate(dueDate.getDate() + paymentTerms);
    return dueDate;
  }
}
