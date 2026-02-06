import { api } from "~/trpc/react";

/**
 * Hook to fetch all invoices
 */
export function useInvoices() {
  return api.invoice.getAll.useQuery();
}

/**
 * Hook to fetch invoice by ID
 */
export function useInvoice(id: string) {
  return api.invoice.getById.useQuery(id);
}

/**
 * Hook to fetch invoices by status
 */
export function useInvoicesByStatus(status: "draft" | "pending" | "paid") {
  return api.invoice.getByStatus.useQuery(status);
}

/**
 * Hook to create invoice
 */
export function useCreateInvoice() {
  const utils = api.useUtils();
  return api.invoice.create.useMutation({
    onSuccess: () => {
      utils.invoice.getAll.invalidate();
    },
  });
}

/**
 * Hook to update invoice
 */
export function useUpdateInvoice() {
  const utils = api.useUtils();
  return api.invoice.update.useMutation({
    onSuccess: () => {
      utils.invoice.getAll.invalidate();
      utils.invoice.getById.invalidate();
    },
  });
}

/**
 * Hook to delete invoice
 */
export function useDeleteInvoice() {
  const utils = api.useUtils();
  return api.invoice.delete.useMutation({
    onSuccess: () => {
      utils.invoice.getAll.invalidate();
    },
  });
}

/**
 * Hook to mark invoice as paid
 */
export function useMarkAsPaid() {
  const utils = api.useUtils();
  return api.invoice.markAsPaid.useMutation({
    onSuccess: () => {
      utils.invoice.getAll.invalidate();
      utils.invoice.getById.invalidate();
    },
  });
}
