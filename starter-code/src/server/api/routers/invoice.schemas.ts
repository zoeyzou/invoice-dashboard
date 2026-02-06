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

export const createInvoiceSchema = z
  .object({
    createdAt: z.string().optional(),
    description: z.string().optional(),
    paymentTerms: z.number().int().nonnegative().optional(),
    clientName: z.string().optional(),
    clientEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
    senderAddress: z
      .object({
        street: z.string().optional(),
        city: z.string().optional(),
        postCode: z.string().optional(),
        country: z.string().optional(),
      })
      .optional(),
    clientAddress: z
      .object({
        street: z.string().optional(),
        city: z.string().optional(),
        postCode: z.string().optional(),
        country: z.string().optional(),
      })
      .optional(),
    items: z
      .array(
        z.object({
          name: z.string().optional(),
          quantity: z.number().int().nonnegative().optional(),
          price: z.number().nonnegative().optional(),
        })
      )
      .optional(),
    status: z.enum(["draft", "pending"]).optional().default("draft"),
  })
  .refine(
    (data) => {
      // If status is pending, all fields are required
      if (data.status === "pending") {
        return (
          data.description &&
          data.description.length > 0 &&
          data.paymentTerms &&
          data.paymentTerms > 0 &&
          data.clientName &&
          data.clientName.length > 0 &&
          data.clientEmail &&
          data.clientEmail.length > 0 &&
          data.senderAddress?.street &&
          data.senderAddress?.city &&
          data.senderAddress?.postCode &&
          data.senderAddress?.country &&
          data.clientAddress?.street &&
          data.clientAddress?.city &&
          data.clientAddress?.postCode &&
          data.clientAddress?.country &&
          data.items &&
          data.items.length > 0 &&
          data.items.every(
            (item) => item.name && item.quantity && item.quantity > 0 && item.price !== undefined
          )
        );
      }
      // Drafts can have empty fields
      return true;
    },
    {
      message: "All fields are required when creating a pending invoice",
    }
  );

export const updateInvoiceSchema = createInvoiceSchema.and(
  z.object({
    id: z.string().regex(/^[A-Z]{2}\d{4}$/, "Invalid invoice ID format"),
    status: z.enum(["draft", "pending", "paid"]).optional(),
  })
);

export const invoiceIdSchema = z.string().regex(/^[A-Z]{2}\d{4}$/, "Invalid invoice ID format");

export const invoiceStatusSchema = z.enum(["draft", "pending", "paid"]);
