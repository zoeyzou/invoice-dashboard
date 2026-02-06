import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { InvoiceId } from "~/server/domain/invoice/value-objects/invoice-id.vo";
import { Address } from "~/server/domain/invoice/value-objects/address.vo";
import { InvoiceItem } from "~/server/domain/invoice/value-objects/invoice-item.vo";
import { Invoice } from "~/server/domain/invoice/entities/invoice.entity";
import { InvoiceCalculatorService } from "~/server/domain/invoice/services/invoice-calculator.service";
import { InvoiceIdGeneratorService } from "~/server/domain/invoice/services/invoice-id-generator.service";
import { PrismaInvoiceRepository } from "~/server/infrastructure/repositories/invoice.prisma.repository";
import { TRPCError } from "@trpc/server";
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  invoiceIdSchema,
  invoiceStatusSchema,
} from "./invoice.schemas";

const repository = new PrismaInvoiceRepository();
const idGenerator = new InvoiceIdGeneratorService(repository);

/**
 * Invoice tRPC router
 * Handles all invoice-related API operations
 */
export const invoiceRouter = createTRPCRouter({
  /**
   * Get all invoices
   */
  getAll: publicProcedure.query(async () => {
    const result = await repository.findAll();
    if (!result.success) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch invoices",
      });
    }
    return result.data.map((invoice) => invoice.toJSON());
  }),

  /**
   * Get invoice by ID
   */
  getById: publicProcedure
    .input(invoiceIdSchema)
    .query(async ({ input }) => {
      const id = InvoiceId.create(input);
      const result = await repository.findById(id);

      if (!result.success) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: result.error.message,
        });
      }

      return result.data.toJSON();
    }),

  /**
   * Get invoices by status
   */
  getByStatus: publicProcedure
    .input(invoiceStatusSchema)
    .query(async ({ input }) => {
      const result = await repository.findByStatus(input);
      if (!result.success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch invoices",
        });
      }
      return result.data.map((invoice) => invoice.toJSON());
    }),

  /**
   * Create invoice
   */
  create: publicProcedure.input(createInvoiceSchema).mutation(async ({ input }) => {
    // Generate invoice ID
    const id = await idGenerator.generate();

    // Determine status
    const status = input.status ?? "draft";

    // For drafts, provide defaults for empty fields
    const description = input.description || "";
    const paymentTerms = input.paymentTerms || 30;
    const clientName = input.clientName || "";
    const clientEmail = input.clientEmail || "";
    const senderAddress = new Address(
      input.senderAddress?.street || "",
      input.senderAddress?.city || "",
      input.senderAddress?.postCode || "",
      input.senderAddress?.country || ""
    );
    const clientAddress = new Address(
      input.clientAddress?.street || "",
      input.clientAddress?.city || "",
      input.clientAddress?.postCode || "",
      input.clientAddress?.country || ""
    );
    const items =
      input.items && input.items.length > 0
        ? input.items.map(
            (item: { name?: string; quantity?: number; price?: number }) =>
              new InvoiceItem(
                item.name || "",
                item.quantity || 0,
                item.price || 0
              )
          )
        : [new InvoiceItem("", 0, 0)];

    // Parse dates
    const createdAt = input.createdAt ? new Date(input.createdAt) : new Date();
    const paymentDue = InvoiceCalculatorService.calculatePaymentDue(
      createdAt,
      paymentTerms
    );

    // Create invoice entity
    const invoice = new Invoice(
      id,
      createdAt,
      paymentDue,
      description,
      paymentTerms,
      clientName,
      clientEmail,
      status,
      senderAddress,
      clientAddress,
      items
    );

    // Save invoice
    const saveResult = await repository.save(invoice);
    if (!saveResult.success) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create invoice",
      });
    }

    return saveResult.data.toJSON();
  }),

  /**
   * Update invoice
   */
  update: publicProcedure.input(updateInvoiceSchema).mutation(async ({ input }) => {
    const id = InvoiceId.create(input.id);

    // Check if invoice exists
    const existingResult = await repository.findById(id);
    if (!existingResult.success) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: existingResult.error.message,
      });
    }

    const existingInvoice = existingResult.data;

    // Parse dates
    const createdAt = input.createdAt
      ? new Date(input.createdAt)
      : existingInvoice.createdAt;
    const paymentDue = InvoiceCalculatorService.calculatePaymentDue(
      createdAt,
      input.paymentTerms
    );

    // Create value objects
    const senderAddress = new Address(
      input.senderAddress.street,
      input.senderAddress.city,
      input.senderAddress.postCode,
      input.senderAddress.country
    );

    const clientAddress = new Address(
      input.clientAddress.street,
      input.clientAddress.city,
      input.clientAddress.postCode,
      input.clientAddress.country
    );

    const items = input.items.map(
      (item: { name: string; quantity: number; price: number }) =>
        new InvoiceItem(item.name, item.quantity, item.price)
    );

    // Determine status: if editing draft, change to pending
    let status = input.status ?? existingInvoice.status;
    if (existingInvoice.status === "draft" && !input.status) {
      status = "pending";
    }

    // Create updated invoice entity
    const updatedInvoice = new Invoice(
      id,
      createdAt,
      paymentDue,
      input.description,
      input.paymentTerms,
      input.clientName,
      input.clientEmail,
      status,
      senderAddress,
      clientAddress,
      items
    );

    // Save invoice
    const saveResult = await repository.save(updatedInvoice);
    if (!saveResult.success) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to update invoice",
      });
    }

    return saveResult.data.toJSON();
  }),

  /**
   * Delete invoice
   */
  delete: publicProcedure
    .input(invoiceIdSchema)
    .mutation(async ({ input }) => {
      const id = InvoiceId.create(input);
      const result = await repository.delete(id);

      if (!result.success) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: result.error.message,
        });
      }

      return { success: true };
    }),

  /**
   * Mark invoice as paid
   */
  markAsPaid: publicProcedure
    .input(invoiceIdSchema)
    .mutation(async ({ input }) => {
      const id = InvoiceId.create(input);
      const result = await repository.findById(id);

      if (!result.success) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: result.error.message,
        });
      }

      const invoice = result.data;
      const paidInvoice = invoice.markAsPaid();

      const saveResult = await repository.save(paidInvoice);
      if (!saveResult.success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to mark invoice as paid",
        });
      }

      return saveResult.data.toJSON();
    }),
});
