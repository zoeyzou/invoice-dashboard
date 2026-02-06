import type { InvoiceRepository } from "~/server/domain/invoice/repositories/invoice.repository.interface";
import { Invoice } from "~/server/domain/invoice/entities/invoice.entity";
import { InvoiceId } from "~/server/domain/invoice/value-objects/invoice-id.vo";
import { Address } from "~/server/domain/invoice/value-objects/address.vo";
import { InvoiceItem } from "~/server/domain/invoice/value-objects/invoice-item.vo";
import { type Result, ok, err } from "~/server/domain/_core/result";
import { NotFoundError } from "~/server/domain/_core/errors";
import { db } from "~/server/db";
import { InvoiceStatus as PrismaInvoiceStatus, type Prisma } from "~generated/prisma";

/**
 * Prisma implementation of InvoiceRepository
 * Maps between Prisma models and domain entities
 */
export class PrismaInvoiceRepository implements InvoiceRepository {
  async findById(id: InvoiceId): Promise<Result<Invoice, NotFoundError>> {
    const invoiceData = await db.invoice.findUnique({
      where: { id: id.toString() },
      include: { items: true },
    });

    if (!invoiceData) {
      return err(new NotFoundError("Invoice", id.toString()));
    }

    return ok(this.toDomainEntity(invoiceData as Parameters<typeof this.toDomainEntity>[0]));
  }

  async findAll(): Promise<Result<Invoice[]>> {
    const invoices = await db.invoice.findMany({
      include: { items: true },
      orderBy: { createdAtTimestamp: "desc" },
    });

    return ok(invoices.map((invoice) => this.toDomainEntity(invoice as Parameters<typeof this.toDomainEntity>[0])));
  }

  async findByStatus(
    status: "draft" | "pending" | "paid"
  ): Promise<Result<Invoice[]>> {
    const prismaStatus = this.toPrismaStatus(status);
    const invoices = await db.invoice.findMany({
      where: { status: prismaStatus },
      include: { items: true },
      orderBy: { createdAtTimestamp: "desc" },
    });

    return ok(invoices.map((invoice) => this.toDomainEntity(invoice as Parameters<typeof this.toDomainEntity>[0])));
  }

  async save(invoice: Invoice): Promise<Result<Invoice>> {
    const invoiceData = this.toPrismaModel(invoice);

    await db.invoice.upsert({
      where: { id: invoice.id.toString() },
      create: {
        ...invoiceData,
        items: {
          create: invoiceData.items,
        },
      },
      update: {
        ...invoiceData,
        items: {
          deleteMany: {},
          create: invoiceData.items,
        },
      },
    });

    return ok(invoice);
  }

  async delete(id: InvoiceId): Promise<Result<void, NotFoundError>> {
    const result = await db.invoice.delete({
      where: { id: id.toString() },
    });

    if (!result) {
      return err(new NotFoundError("Invoice", id.toString()));
    }

    return ok(undefined);
  }

  async exists(id: InvoiceId): Promise<Result<boolean>> {
    const count = await db.invoice.count({
      where: { id: id.toString() },
    });

    return ok(count > 0);
  }

  /**
   * Maps Prisma model to domain entity
   */
  private toDomainEntity(invoiceData: {
    id: string;
    createdAt: Date;
    paymentDue: Date;
    description: string;
    paymentTerms: number;
    clientName: string;
    clientEmail: string;
    status: PrismaInvoiceStatus;
    total: Prisma.Decimal;
    senderStreet: string;
    senderCity: string;
    senderPostCode: string;
    senderCountry: string;
    clientStreet: string;
    clientCity: string;
    clientPostCode: string;
    clientCountry: string;
    items: Array<{
      name: string;
      quantity: number;
      price: Prisma.Decimal;
      total: Prisma.Decimal;
    }>;
  }): Invoice {
    const emptyFallback = (s: string | null | undefined) =>
      s?.trim() ? s.trim() : "—";

    const senderAddress = new Address(
      emptyFallback(invoiceData.senderStreet),
      emptyFallback(invoiceData.senderCity),
      emptyFallback(invoiceData.senderPostCode),
      emptyFallback(invoiceData.senderCountry)
    );

    const clientAddress = new Address(
      emptyFallback(invoiceData.clientStreet),
      emptyFallback(invoiceData.clientCity),
      emptyFallback(invoiceData.clientPostCode),
      emptyFallback(invoiceData.clientCountry)
    );

    const items = invoiceData.items.map(
      (item) => new InvoiceItem(
        item.name,
        item.quantity,
        Number(item.price)
      )
    );

    return new Invoice(
      InvoiceId.create(invoiceData.id),
      invoiceData.createdAt,
      invoiceData.paymentDue,
      invoiceData.description,
      invoiceData.paymentTerms,
      invoiceData.clientName,
      invoiceData.clientEmail,
      this.toDomainStatus(invoiceData.status),
      senderAddress,
      clientAddress,
      items
    );
  }

  /**
   * Maps domain entity to Prisma model
   */
  private toPrismaModel(invoice: Invoice) {
    return {
      id: invoice.id.toString(),
      createdAt: invoice.createdAt,
      paymentDue: invoice.paymentDue,
      description: invoice.description,
      paymentTerms: invoice.paymentTerms,
      clientName: invoice.clientName,
      clientEmail: invoice.clientEmail,
      status: this.toPrismaStatus(invoice.status),
      total: invoice.total,
      senderStreet: invoice.senderAddress.street,
      senderCity: invoice.senderAddress.city,
      senderPostCode: invoice.senderAddress.postCode,
      senderCountry: invoice.senderAddress.country,
      clientStreet: invoice.clientAddress.street,
      clientCity: invoice.clientAddress.city,
      clientPostCode: invoice.clientAddress.postCode,
      clientCountry: invoice.clientAddress.country,
      items: invoice.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
      })),
    };
  }

  private toPrismaStatus(
    status: "draft" | "pending" | "paid"
  ): PrismaInvoiceStatus {
    switch (status) {
      case "draft":
        return PrismaInvoiceStatus.DRAFT;
      case "pending":
        return PrismaInvoiceStatus.PENDING;
      case "paid":
        return PrismaInvoiceStatus.PAID;
    }
  }

  private toDomainStatus(status: PrismaInvoiceStatus): "draft" | "pending" | "paid" {
    switch (status) {
      case PrismaInvoiceStatus.DRAFT:
        return "draft";
      case PrismaInvoiceStatus.PENDING:
        return "pending";
      case PrismaInvoiceStatus.PAID:
        return "paid";
    }
  }
}
