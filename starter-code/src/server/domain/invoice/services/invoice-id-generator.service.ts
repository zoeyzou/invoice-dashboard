import { InvoiceId } from "../value-objects/invoice-id.vo";
import type { InvoiceRepository } from "../repositories/invoice.repository.interface";

/**
 * Invoice ID Generator Service
 * Generates unique invoice IDs
 */
export class InvoiceIdGeneratorService {
  constructor(private readonly repository: InvoiceRepository) {}

  async generate(): Promise<InvoiceId> {
    let attempts = 0;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
      const id = InvoiceId.generate();
      const exists = await this.repository.exists(id);

      if (!exists.success || !exists.data) {
        return id;
      }

      attempts++;
    }

    throw new Error("Failed to generate unique invoice ID after multiple attempts");
  }
}
