import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { InvoiceCard } from "~/modules/invoices/presentation/components/InvoiceCard";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

const mockInvoice = {
  id: "RT3080",
  createdAt: "2021-08-18",
  paymentDue: "2021-08-19",
  description: "Re-branding",
  paymentTerms: 1,
  clientName: "Jensen Huang",
  clientEmail: "jensenh@mail.com",
  status: "paid" as const,
  senderAddress: {
    street: "19 Union Terrace",
    city: "London",
    postCode: "E1 3EZ",
    country: "United Kingdom",
  },
  clientAddress: {
    street: "106 Kendell Street",
    city: "Sharrington",
    postCode: "NR24 5WQ",
    country: "United Kingdom",
  },
  items: [
    { name: "Brand Guidelines", quantity: 1, price: 1800.9, total: 1800.9 },
  ],
  total: 1800.9,
};

describe("InvoiceCard", () => {
  it("should render invoice id and client name", () => {
    render(<InvoiceCard invoice={mockInvoice} />);
    expect(screen.getByText(/RT3080/)).toBeInTheDocument();
    expect(screen.getByText("Jensen Huang")).toBeInTheDocument();
  });

  it("should render total and due date", () => {
    render(<InvoiceCard invoice={mockInvoice} />);
    expect(screen.getByText("£1800.90")).toBeInTheDocument();
    expect(screen.getByText(/Due/)).toBeInTheDocument();
  });

  it("should render status badge", () => {
    render(<InvoiceCard invoice={mockInvoice} />);
    expect(screen.getByText("paid")).toBeInTheDocument();
  });

  it("should link to invoice detail page", () => {
    render(<InvoiceCard invoice={mockInvoice} />);
    const link = screen.getByRole("link", { name: /RT3080/i });
    expect(link).toHaveAttribute("href", "/invoices/RT3080");
  });
});
