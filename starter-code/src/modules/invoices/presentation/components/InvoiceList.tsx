"use client";

import { useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/modules/_shared/presentation/components/ui";
import { useInvoices, useInvoicesByStatus } from "../hooks/use-invoices";
import type { Invoice } from "~/modules/invoices/domain/entities/invoice";
import { InvoiceCard } from "./InvoiceCard";
import { EmptyState } from "./EmptyState";

type FilterStatus = "all" | "draft" | "pending" | "paid";

const FILTER_LABELS: Record<FilterStatus, string> = {
  all: "Filter by status",
  draft: "Draft",
  pending: "Pending",
  paid: "Paid",
};

export function InvoiceList() {
  const [filter, setFilter] = useState<FilterStatus>("all");

  // "Filter by status" (all) = getAll, no filter param. Specific status = getByStatus(status).
  const allQuery = useInvoices(filter === "all");
  const byStatusQuery = useInvoicesByStatus(
    filter === "all" ? "draft" : filter,
    filter !== "all"
  );

  const isFiltered = filter !== "all";
  const invoices = isFiltered ? byStatusQuery.data : allQuery.data;
  const isLoading = isFiltered ? byStatusQuery.isLoading : allQuery.isLoading;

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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="justify-between whitespace-nowrap">
                {FILTER_LABELS[filter]}
                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-(--radix-dropdown-menu-trigger-width)"
            >
              <DropdownMenuItem onClick={() => setFilter("all")}>
                Filter by status
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("draft")}>
                Draft
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("pending")}>
                Pending
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("paid")}>
                Paid
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button asChild variant="brand" size="cta">
            <Link href="/invoices/new">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white [&_svg]:text-brand">
                <Plus strokeWidth={2.5} />
              </span>
              New Invoice
            </Link>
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
              invoice={invoice as Invoice}
            />
          ))}
        </div>
      )}
    </div>
  );
}
