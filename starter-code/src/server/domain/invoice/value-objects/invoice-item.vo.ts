/**
 * Invoice Item Value Object
 * Represents a single line item on an invoice
 */

export class InvoiceItem {
  public readonly total: number;

  constructor(
    public readonly name: string,
    public readonly quantity: number,
    public readonly price: number
  ) {
    if (!name.trim()) {
      throw new Error("Item name is required");
    }
    if (quantity <= 0) {
      throw new Error("Quantity must be greater than 0");
    }
    if (price < 0) {
      throw new Error("Price cannot be negative");
    }

    this.total = this.calculateTotal();
  }

  private calculateTotal(): number {
    return Number((this.quantity * this.price).toFixed(2));
  }

  toJSON() {
    return {
      name: this.name,
      quantity: this.quantity,
      price: this.price,
      total: this.total,
    };
  }
}
