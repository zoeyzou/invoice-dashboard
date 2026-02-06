"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button, Badge } from "~/modules/_shared/presentation/components/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/modules/_shared/presentation/components/ui/dialog";
import { useInvoice, useDeleteInvoice, useMarkAsPaid } from "../hooks/use-invoices";
import { Card, CardContent } from "~/modules/_shared/presentation/components/ui";
import { cn } from "~/lib/utils";

interface InvoiceDetailProps {
  id: string;
}

const statusColors = {
  draft: "bg-secondary text-secondary-foreground",
  pending: "bg-yellow-500/10 text-yellow-500",
  paid: "bg-green-500/10 text-green-500",
};

export function InvoiceDetail({ id }: InvoiceDetailProps) {
  const router = useRouter();
  const { data: invoice, isLoading } = useInvoice(id);
  const deleteInvoice = useDeleteInvoice();
  const markAsPaid = useMarkAsPaid();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-muted-foreground">Loading invoice...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-muted-foreground">Invoice not found</p>
        <Button variant="outline" onClick={() => router.push("/invoices")} className="mt-4">
          Back to Invoices
        </Button>
      </div>
    );
  }

  const handleDelete = async () => {
    await deleteInvoice.mutateAsync(id);
    router.push("/invoices");
  };

  const handleMarkAsPaid = async () => {
    if (invoice.status === "pending") {
      await markAsPaid.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Go back
      </Button>

      {/* Status Bar */}
      <Card>
        <CardContent className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Status</span>
            <Badge
              className={cn(statusColors[invoice.status], "capitalize")}
            >
              {invoice.status}
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push(`/invoices/${id}/edit`)}
            >
              Edit
            </Button>
            {invoice.status === "pending" && (
              <Button onClick={handleMarkAsPaid}>Mark as Paid</Button>
            )}
            <Button
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Invoice Details */}
      <Card>
        <CardContent className="p-8">
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                <span className="text-muted-foreground">#</span>
                {invoice.id}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {invoice.description}
              </p>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <p>{invoice.senderAddress.street}</p>
              <p>{invoice.senderAddress.city}</p>
              <p>{invoice.senderAddress.postCode}</p>
              <p>{invoice.senderAddress.country}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8">
            <div>
              <p className="mb-4 text-sm text-muted-foreground">
                Invoice Date
              </p>
              <p className="font-semibold">
                {invoice.createdAt
                  ? new Date(invoice.createdAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="mb-4 text-sm text-muted-foreground">
                Payment Due
              </p>
              <p className="font-semibold">
                {invoice.paymentDue
                  ? new Date(invoice.paymentDue).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="mb-4 text-sm text-muted-foreground">Bill To</p>
              <p className="font-semibold">{invoice.clientName}</p>
              <div className="mt-2 text-sm text-muted-foreground">
                <p>{invoice.clientAddress.street}</p>
                <p>{invoice.clientAddress.city}</p>
                <p>{invoice.clientAddress.postCode}</p>
                <p>{invoice.clientAddress.country}</p>
              </div>
            </div>
            <div>
              <p className="mb-4 text-sm text-muted-foreground">Sent to</p>
              <p className="font-semibold">{invoice.clientEmail}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mt-8 rounded-lg bg-muted p-6">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-muted-foreground">
                  <th className="pb-4">Item Name</th>
                  <th className="pb-4 text-center">QTY.</th>
                  <th className="pb-4 text-right">Price</th>
                  <th className="pb-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, index) => (
                  <tr key={index} className="border-t">
                    <td className="py-4 font-semibold">{item.name}</td>
                    <td className="py-4 text-center text-muted-foreground">
                      {item.quantity}
                    </td>
                    <td className="py-4 text-right text-muted-foreground">
                      £{item.price.toFixed(2)}
                    </td>
                    <td className="py-4 text-right font-semibold">
                      £{item.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-6 flex items-center justify-between rounded-lg bg-foreground p-6 text-background">
              <span>Amount Due</span>
              <span className="text-2xl font-bold">
                £{invoice.total.toFixed(2)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete invoice #{invoice.id}? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
