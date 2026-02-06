import type { Invoice } from "~/domains/invoice/ui/types";
import { InvoiceForm } from "~/domains/invoice/ui/components/InvoiceForm";
import { api } from "~/shared/api/trpc-client/server";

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
