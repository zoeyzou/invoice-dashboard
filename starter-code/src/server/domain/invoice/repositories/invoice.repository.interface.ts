import type { Invoice } from "../entities/invoice.entity";
import type { InvoiceId } from "../value-objects/invoice-id.vo";
import type { Result } from "../../_core/result";
import type { NotFoundError } from "../../_core/errors";

/**
 * Invoice Repository Interface
 * Defines the contract for invoice data access
 */
export interface InvoiceRepository {
  /**
   * Find invoice by ID
   */
  findById(id: InvoiceId): Promise<Result<Invoice, NotFoundError>>;

  /**
   * Find all invoices
   */
  findAll(): Promise<Result<Invoice[]>>;

  /**
   * Find invoices by status
   */
  findByStatus(status: "draft" | "pending" | "paid"): Promise<Result<Invoice[]>>;

  /**
   * Save invoice (create or update)
   */
  save(invoice: Invoice): Promise<Result<Invoice>>;

  /**
   * Delete invoice
   */
  delete(id: InvoiceId): Promise<Result<void, NotFoundError>>;

  /**
   * Check if invoice exists
   */
  exists(id: InvoiceId): Promise<Result<boolean>>;
}
