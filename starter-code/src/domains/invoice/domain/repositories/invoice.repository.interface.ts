import type { Invoice } from "../entities/invoice.entity";
import type { InvoiceId } from "../value-objects/invoice-id.vo";
import type { Result } from "~/shared/domain/result";
import type { NotFoundError } from "~/shared/domain/errors";

export interface InvoiceRepository {
  findById(id: InvoiceId): Promise<Result<Invoice, NotFoundError>>;
  findAll(): Promise<Result<Invoice[]>>;
  findByStatus(status: "draft" | "pending" | "paid"): Promise<Result<Invoice[]>>;
  save(invoice: Invoice): Promise<Result<Invoice>>;
  delete(id: InvoiceId): Promise<Result<void, NotFoundError>>;
  exists(id: InvoiceId): Promise<Result<boolean>>;
}
