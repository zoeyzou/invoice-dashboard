"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Input } from "~/modules/_shared/presentation/components/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/modules/_shared/presentation/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/modules/_shared/presentation/components/ui/form";
import { useCreateInvoice, useUpdateInvoice } from "../hooks/use-invoices";
import type { Invoice } from "~/modules/invoices/domain/entities/invoice";

const createAddressSchema = (required: boolean) =>
  required
    ? z.object({
        street: z.string().min(1, "Street address is required"),
        city: z.string().min(1, "City is required"),
        postCode: z.string().min(1, "Post code is required"),
        country: z.string().min(1, "Country is required"),
      })
    : z.object({
        street: z.string().optional(),
        city: z.string().optional(),
        postCode: z.string().optional(),
        country: z.string().optional(),
      });

const createInvoiceItemSchema = (required: boolean) =>
  required
    ? z.object({
        name: z.string().min(1, "Item name is required"),
        quantity: z.number().int().positive("Quantity must be greater than 0"),
        price: z.number().nonnegative("Price cannot be negative"),
      })
    : z.object({
        name: z.string().optional(),
        quantity: z.number().int().nonnegative().optional(),
        price: z.number().nonnegative().optional(),
      });

const createInvoiceFormSchema = (isDraft: boolean) =>
  z.object({
    createdAt: z.string().optional(),
    description: isDraft ? z.string().optional() : z.string().min(1, "Description is required"),
    paymentTerms: isDraft
      ? z.number().int().nonnegative().optional()
      : z.number().int().positive("Payment terms must be greater than 0"),
    clientName: isDraft ? z.string().optional() : z.string().min(1, "Client name is required"),
    clientEmail: isDraft
      ? z.string().email("Invalid email address").optional().or(z.literal(""))
      : z.string().email("Invalid email address"),
    senderAddress: createAddressSchema(!isDraft),
    clientAddress: createAddressSchema(!isDraft),
    items: isDraft
      ? z.array(createInvoiceItemSchema(false)).optional()
      : z.array(createInvoiceItemSchema(true)).min(1, "At least one item is required"),
  });

type InvoiceFormData = z.infer<ReturnType<typeof createInvoiceFormSchema>>;

interface InvoiceFormProps {
  invoice?: Invoice;
  mode?: "create" | "edit";
}

export function InvoiceForm({ invoice, mode = "create" }: InvoiceFormProps) {
  const router = useRouter();
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();
  const [isDraft, setIsDraft] = useState(false);

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(createInvoiceFormSchema(isDraft)),
    defaultValues: invoice
      ? {
          createdAt: invoice.createdAt,
          description: invoice.description,
          paymentTerms: invoice.paymentTerms,
          clientName: invoice.clientName,
          clientEmail: invoice.clientEmail,
          senderAddress: invoice.senderAddress,
          clientAddress: invoice.clientAddress,
          items: invoice.items,
        }
      : {
          createdAt: new Date().toISOString().split("T")[0],
          description: "",
          paymentTerms: 30,
          clientName: "",
          clientEmail: "",
          senderAddress: {
            street: "",
            city: "",
            postCode: "",
            country: "",
          },
          clientAddress: {
            street: "",
            city: "",
            postCode: "",
            country: "",
          },
          items: [{ name: "", quantity: 1, price: 0 }],
        },
  });

  const onSubmit = async (data: InvoiceFormData) => {
    try {
      // For draft mode, provide defaults for empty fields
      const submitData = isDraft
        ? {
            ...data,
            description: data.description || "",
            paymentTerms: data.paymentTerms || 30,
            clientName: data.clientName || "",
            clientEmail: data.clientEmail || "",
            senderAddress: {
              street: data.senderAddress?.street || "",
              city: data.senderAddress?.city || "",
              postCode: data.senderAddress?.postCode || "",
              country: data.senderAddress?.country || "",
            },
            clientAddress: {
              street: data.clientAddress?.street || "",
              city: data.clientAddress?.city || "",
              postCode: data.clientAddress?.postCode || "",
              country: data.clientAddress?.country || "",
            },
            items:
              data.items && data.items.length > 0
                ? data.items.map((item) => ({
                    name: item.name || "",
                    quantity: item.quantity || 0,
                    price: item.price || 0,
                  }))
                : [{ name: "", quantity: 0, price: 0 }],
          }
        : data;

      if (mode === "create") {
        await createInvoice.mutateAsync({
          ...submitData,
          status: isDraft ? "draft" : "pending",
        });
      } else if (invoice) {
        await updateInvoice.mutateAsync({
          id: invoice.id,
          ...submitData,
          status: invoice.status === "draft" ? "pending" : invoice.status,
        });
      }
      router.push("/invoices");
    } catch (error) {
      console.error("Failed to save invoice:", error);
    }
  };

  const addItem = () => {
    const items = form.getValues("items");
    form.setValue("items", [...items, { name: "", quantity: 1, price: 0 }]);
  };

  const removeItem = (index: number) => {
    const items = form.getValues("items");
    form.setValue("items", items.filter((_, i) => i !== index));
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Bill From */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-primary">
            Bill From
          </h2>
          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="senderAddress.street"
              render={({ field }) => (
                <FormItem className="col-span-3">
                  <FormLabel>Street Address</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="senderAddress.city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="senderAddress.postCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Post Code</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="senderAddress.country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        {/* Bill To */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-primary">
            Bill To
          </h2>
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="clientName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client's Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="clientEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client's Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="clientAddress.street"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Street Address</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="clientAddress.city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="clientAddress.postCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Post Code</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="clientAddress.country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </section>

        {/* Invoice Details */}
        <section>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="createdAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invoice Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paymentTerms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Terms</FormLabel>
                  <Select
                    value={field.value?.toString()}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment terms" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="1">Net 1 Day</SelectItem>
                      <SelectItem value="7">Net 7 Days</SelectItem>
                      <SelectItem value="14">Net 14 Days</SelectItem>
                      <SelectItem value="30">Net 30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Project Description</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        {/* Item List */}
        <section>
          <h2 className="mb-4 text-lg font-semibold">Item List</h2>
          <div className="space-y-4">
            {form.watch("items").map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-4">
                <FormField
                  control={form.control}
                  name={`items.${index}.name`}
                  render={({ field }) => (
                    <FormItem className="col-span-5">
                      <FormLabel>Item Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.quantity`}
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Qty.</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.price`}
                  render={({ field }) => (
                    <FormItem className="col-span-3">
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="col-span-1 flex items-end">
                  <span className="text-sm font-semibold">
                    £
                    {(
                      item.quantity * item.price
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="col-span-1 flex items-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(index)}
                  >
                    ×
                  </Button>
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={addItem}>
              + Add New Item
            </Button>
          </div>
        </section>

        {/* Actions */}
        <div className="flex justify-end gap-2 border-t pt-6">
          {mode === "create" ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDraft(true);
                  form.handleSubmit(onSubmit)();
                }}
              >
                Save as Draft
              </Button>
              <Button type="submit">Save & Send</Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </>
          )}
        </div>
      </form>
    </Form>
  );
}
