import "dotenv/config";
import { PrismaClient } from "../generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { readFileSync } from "fs";
import { join } from "path";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

interface InvoiceData {
  id: string;
  createdAt: string;
  paymentDue: string;
  description: string;
  paymentTerms: number;
  clientName: string;
  clientEmail: string;
  status: "draft" | "pending" | "paid";
  senderAddress: {
    street: string;
    city: string;
    postCode: string;
    country: string;
  };
  clientAddress: {
    street: string;
    city: string;
    postCode: string;
    country: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  total: number;
}

async function main() {
  console.log("🌱 Seeding database...");

  // Read data.json
  const dataPath = join(process.cwd(), "data.json");
  const data = JSON.parse(readFileSync(dataPath, "utf-8")) as InvoiceData[];

  // Clear existing data
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();

  // Seed invoices
  for (const invoiceData of data) {
    const statusMap = {
      draft: "DRAFT",
      pending: "PENDING",
      paid: "PAID",
    } as const;

    await prisma.invoice.create({
      data: {
        id: invoiceData.id,
        createdAt: new Date(invoiceData.createdAt),
        paymentDue: new Date(invoiceData.paymentDue),
        description: invoiceData.description,
        paymentTerms: invoiceData.paymentTerms,
        clientName: invoiceData.clientName,
        clientEmail: invoiceData.clientEmail,
        status: statusMap[invoiceData.status],
        total: invoiceData.total,
        senderStreet: invoiceData.senderAddress.street,
        senderCity: invoiceData.senderAddress.city,
        senderPostCode: invoiceData.senderAddress.postCode,
        senderCountry: invoiceData.senderAddress.country,
        clientStreet: invoiceData.clientAddress.street,
        clientCity: invoiceData.clientAddress.city,
        clientPostCode: invoiceData.clientAddress.postCode,
        clientCountry: invoiceData.clientAddress.country,
        items: {
          create: invoiceData.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            total: item.total,
          })),
        },
      },
    });
  }

  console.log(`✅ Seeded ${data.length} invoices`);
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
