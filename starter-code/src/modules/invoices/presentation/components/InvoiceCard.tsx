"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "~/modules/_shared/presentation/components/ui";
import type { Invoice } from "~/modules/invoices/domain/entities/invoice";
import { cn } from "~/lib/utils";

interface InvoiceCardProps {
  invoice: Invoice;
}

const statusColors = {
  draft: "bg-secondary text-secondary-foreground",
  pending: "bg-yellow-500/10 text-yellow-500",
  paid: "bg-green-500/10 text-green-500",
};

export function InvoiceCard({ invoice }: InvoiceCardProps) {
  return (
    <Link href={`/invoices/${invoice.id}`}>
      <div className="group rounded-lg border bg-card p-6 transition-colors hover:border-primary">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-muted-foreground">
              <span className="text-foreground">#</span>
              {invoice.id}
            </span>
            <span className="text-sm text-muted-foreground">
              {invoice.clientName}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end gap-1">
              <span className="font-semibold">
                £{invoice.total.toFixed(2)}
              </span>
              <span className="text-sm text-muted-foreground">
                Due {new Date(invoice.paymentDue).toLocaleDateString()}
              </span>
            </div>
            <Badge
              className={cn(
                statusColors[invoice.status],
                "capitalize"
              )}
            >
              {invoice.status}
            </Badge>
            <ArrowRight className="h-4 w-4 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
        </div>
      </div>
    </Link>
  );
}
