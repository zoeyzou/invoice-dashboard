import { InvoiceForm } from "~/domains/invoice/ui/components/InvoiceForm";

export default function NewInvoicePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold">New Invoice</h1>
      <InvoiceForm mode="create" />
    </div>
  );
}
