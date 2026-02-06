import type { Invoice } from "~/modules/invoices/domain/entities/invoice";
import { InvoiceForm } from "~/modules/invoices/presentation/components/InvoiceForm";
import { api } from "~/trpc/server";

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await api.invoice.getById(id);

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-muted-foreground">Invoice not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">Edit Invoice</h1>
      <InvoiceForm
        invoice={invoice as Invoice}
        mode="edit"
      />
    </div>
  );
}
