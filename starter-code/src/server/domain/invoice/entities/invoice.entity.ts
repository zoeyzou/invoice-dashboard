import type { InvoiceId } from "../value-objects/invoice-id.vo";
import type { Address } from "../value-objects/address.vo";
import type { InvoiceItem } from "../value-objects/invoice-item.vo";

export type InvoiceStatus = "draft" | "pending" | "paid";

/**
 * Invoice Entity
 * Core domain entity representing an invoice
 */
export class Invoice {
  public readonly total: number;

  constructor(
    public readonly id: InvoiceId,
    public readonly createdAt: Date,
    public readonly paymentDue: Date,
    public readonly description: string,
    public readonly paymentTerms: number,
    public readonly clientName: string,
    public readonly clientEmail: string,
    public readonly status: InvoiceStatus,
    public readonly senderAddress: Address,
    public readonly clientAddress: Address,
    public readonly items: readonly InvoiceItem[]
  ) {
    if (!description.trim()) {
      throw new Error("Description is required");
    }
    if (paymentTerms <= 0) {
      throw new Error("Payment terms must be greater than 0");
    }
    if (!clientName.trim()) {
      throw new Error("Client name is required");
    }
    if (items.length === 0) {
      throw new Error("Invoice must have at least one item");
    }

    this.total = this.calculateTotal();
  }

  private calculateTotal(): number {
    return Number(
      this.items.reduce((sum, item) => sum + item.total, 0).toFixed(2)
    );
  }

  /**
   * Mark invoice as paid
   */
  markAsPaid(): Invoice {
    if (this.status === "paid") {
      throw new Error("Invoice is already paid");
    }
    return new Invoice(
      this.id,
      this.createdAt,
      this.paymentDue,
      this.description,
      this.paymentTerms,
      this.clientName,
      this.clientEmail,
      "paid",
      this.senderAddress,
      this.clientAddress,
      this.items
    );
  }

  /**
   * Check if invoice can be edited
   */
  canBeEdited(): boolean {
    return this.status !== "paid";
  }

  /**
   * Check if invoice requires all fields to be filled
   */
  requiresAllFields(): boolean {
    return this.status === "pending" || this.status === "paid";
  }

  toJSON() {
    return {
      id: this.id.toString(),
      createdAt: this.createdAt.toISOString().split("T")[0],
      paymentDue: this.paymentDue.toISOString().split("T")[0],
      description: this.description,
      paymentTerms: this.paymentTerms,
      clientName: this.clientName,
      clientEmail: this.clientEmail,
      status: this.status,
      senderAddress: this.senderAddress.toJSON(),
      clientAddress: this.clientAddress.toJSON(),
      items: this.items.map((item) => item.toJSON()),
      total: this.total,
    };
  }
}
