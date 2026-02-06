import { api } from "~/shared/api/trpc-client/react";
import { useLocalStoragePersistence } from "./use-local-storage";

const INVOICES_STORAGE_KEY = "invoices_cache";

/**
 * Hook to fetch all invoices (no filter).
 * Pass enabled: false when a status filter is active to avoid redundant API calls.
 */
export function useInvoices(enabled = true) {
  return api.invoice.getAll.useQuery(undefined, { enabled });
}

/**
 * Hook to fetch invoice by ID.
 * Skips the query when id is empty to avoid invalid getById requests.
 */
export function useInvoice(id: string) {
  return api.invoice.getById.useQuery(id, {
    enabled: !!id?.trim(),
  });
}

/**
 * Hook to fetch invoices by status (triggers backend refetch with filter).
 * Pass enabled: false when showing "Filter by status" to avoid calling the API with a filter.
 */
export function useInvoicesByStatus(
  status: "draft" | "pending" | "paid",
  enabled = true
) {
  return api.invoice.getByStatus.useQuery(status, { enabled });
}

/**
 * Hook to create invoice
 */
export function useCreateInvoice() {
  const utils = api.useUtils();
  const { saveToLocalStorage, isClient } = useLocalStoragePersistence();

  return api.invoice.create.useMutation({
    onSuccess: (data) => {
      void utils.invoice.getAll.invalidate();
      if (isClient) {
        // Update localStorage with new invoice
        const cached = utils.invoice.getAll.getData();
        if (cached) {
          saveToLocalStorage(INVOICES_STORAGE_KEY, [...cached, data]);
        }
      }
    },
    onError: (error) => {
      console.error("Error creating invoice:", error);
    },
  });
}

/**
 * Hook to update invoice
 */
export function useUpdateInvoice() {
  const utils = api.useUtils();
  const { saveToLocalStorage, isClient } = useLocalStoragePersistence();

  return api.invoice.update.useMutation({
    onSuccess: (data) => {
      void utils.invoice.getAll.invalidate();
      void utils.invoice.getById.invalidate();
      if (isClient) {
        // Update localStorage with updated invoice
        const cached = utils.invoice.getAll.getData();
        if (cached) {
          const updated = cached.map((inv) => (inv.id === data.id ? data : inv));
          saveToLocalStorage(INVOICES_STORAGE_KEY, updated);
        }
      }
    },
    onError: (error) => {
      console.error("Error updating invoice:", error);
    },
  });
}

/**
 * Hook to delete invoice
 */
export function useDeleteInvoice() {
  const utils = api.useUtils();
  const { saveToLocalStorage, isClient } = useLocalStoragePersistence();

  return api.invoice.delete.useMutation({
    onSuccess: (_, variables) => {
      void utils.invoice.getAll.invalidate();
      if (isClient) {
        // Remove from localStorage
        const cached = utils.invoice.getAll.getData();
        if (cached) {
          const filtered = cached.filter((inv) => inv.id !== variables);
          saveToLocalStorage(INVOICES_STORAGE_KEY, filtered);
        }
      }
    },
  });
}

/**
 * Hook to mark invoice as paid
 */
export function useMarkAsPaid() {
  const utils = api.useUtils();
  const { saveToLocalStorage, isClient } = useLocalStoragePersistence();

  return api.invoice.markAsPaid.useMutation({
    onSuccess: (data) => {
      void utils.invoice.getAll.invalidate();
      void utils.invoice.getById.invalidate();
      if (isClient) {
        // Update localStorage with paid invoice
        const cached = utils.invoice.getAll.getData();
        if (cached) {
          const updated = cached.map((inv) => (inv.id === data.id ? data : inv));
          saveToLocalStorage(INVOICES_STORAGE_KEY, updated);
        }
      }
    },
  });
}
