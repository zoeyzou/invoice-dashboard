import { z } from "zod";

// Your sub-schemas (unchanged)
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

// Optional versions
const optionalAddressSchema = addressSchema.partial().optional();
const optionalItemsSchema = z.array(invoiceItemSchema.partial()).optional();

// BASE (no status)
const baseInvoiceSchema = z.object({
  createdAt: z.string().optional(),
  description: z.string().optional(),
  paymentTerms: z.number().int().nonnegative().optional(),
  clientName: z.string().optional(),
  clientEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
  senderAddress: optionalAddressSchema,
  clientAddress: optionalAddressSchema,
  items: optionalItemsSchema,
});

// === SHARED VALIDATOR (Optional - even DRYER) ===
const validatePendingData = (data: z.infer<typeof baseInvoiceSchema> & { status: string }) => {
  if (data.status !== "pending") return true;
  
  return !!(
    data.description?.length &&
    data.paymentTerms && data.paymentTerms > 0 &&
    data.clientName &&
    data.clientEmail && data.clientEmail !== "" &&
    data.senderAddress?.street &&
    data.clientAddress?.street &&
    data.items?.length &&
    data.items.every(item => !!item.name && !!item.quantity && item.quantity > 0 && !!item.price)
  );
};

// === CREATE Schema ===
export const createInvoiceSchema = baseInvoiceSchema
  .extend({
    status: z.enum(["draft", "pending"]).optional().default("draft"),
  })
  .superRefine((data, ctx) => {
    if (!validatePendingData(data)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "All fields are required when creating a pending invoice",
      });
    }
  });

// === UPDATE Schema ===
export const updateInvoiceSchema = baseInvoiceSchema
  .extend({
    id: z.string(),
    status: z.enum(["draft", "pending", "paid"]).optional().default("draft"),
  })
  .superRefine((data, ctx) => {
    if (!validatePendingData(data)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "All fields are required when setting status to pending",
      });
    }
  });



// Usage in superRefine:
// .superRefine((data, ctx) => {
//   if (!validatePendingData(data)) {
//     ctx.addIssue({ code: "custom", message: "Complete all fields for pending invoice" });
//   }
// });

// Utilities
export const invoiceIdSchema = z.string().regex(/^[A-Z]{2}\d{4}$/, "Invalid invoice ID format");
export const invoiceStatusSchema = z.enum(["draft", "pending", "paid"]);
