"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "~/modules/_shared/presentation/components/ui";
import { useInvoices, useInvoicesByStatus } from "../hooks/use-invoices";
import { InvoiceCard } from "./InvoiceCard";
import { EmptyState } from "./EmptyState";

type FilterStatus = "all" | "draft" | "pending" | "paid";

export function InvoiceList() {
  const [filter, setFilter] = useState<FilterStatus>("all");
  const allInvoices = useInvoices();
  const draftInvoices = useInvoicesByStatus("draft");
  const pendingInvoices = useInvoicesByStatus("pending");
  const paidInvoices = useInvoicesByStatus("paid");

  const invoices =
    filter === "all"
      ? allInvoices.data
      : filter === "draft"
        ? draftInvoices.data
        : filter === "pending"
          ? pendingInvoices.data
          : paidInvoices.data;

  const isLoading =
    allInvoices.isLoading ||
    draftInvoices.isLoading ||
    pendingInvoices.isLoading ||
    paidInvoices.isLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-muted-foreground">Loading invoices...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Invoices</h1>
          <p className="mt-2 text-muted-foreground">
            {invoices?.length ?? 0} invoices
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterStatus)}
            className="rounded-md border border-input bg-background px-4 py-2 text-sm"
          >
            <option value="all">All</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </select>
          <Button asChild>
            <a href="/invoices/new">
              <Plus className="mr-2 h-4 w-4" />
              New Invoice
            </a>
          </Button>
        </div>
      </div>

      {/* Invoice List */}
      {!invoices || invoices.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => (
            <InvoiceCard
              key={invoice.id}
              invoice={invoice as import("~/modules/invoices/domain/entities/invoice").Invoice}
            />
          ))}
        </div>
      )}
    </div>
  );
}
