import { z } from "zod";

/**
 * Zod schemas for invoice tRPC procedures
 */

export const addressSchema = z.object({
  street: z.string().min(1, "Street address is required"),
  city: z.string().min(1, "City is required"),
  postCode: z.string().min(1, "Post code is required"),
  country: z.string().min(1, "Country is required"),
});

export const invoiceItemSchema = z.object({
  name: z.string().min(1, "Item name is required"),
  quantity: z.number().int().positive("Quantity must be greater than 0"),
  price: z.number().nonnegative("Price cannot be negative"),
});

export const createInvoiceSchema = z.object({
  createdAt: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  paymentTerms: z.number().int().positive("Payment terms must be greater than 0"),
  clientName: z.string().min(1, "Client name is required"),
  clientEmail: z.string().email("Invalid email address"),
  senderAddress: addressSchema,
  clientAddress: addressSchema,
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  status: z.enum(["draft", "pending"]).optional().default("draft"),
});

export const updateInvoiceSchema = createInvoiceSchema.extend({
  id: z.string().regex(/^[A-Z]{2}\d{4}$/, "Invalid invoice ID format"),
  status: z.enum(["draft", "pending", "paid"]).optional(),
});

export const invoiceIdSchema = z.string().regex(/^[A-Z]{2}\d{4}$/, "Invalid invoice ID format");

export const invoiceStatusSchema = z.enum(["draft", "pending", "paid"]);
