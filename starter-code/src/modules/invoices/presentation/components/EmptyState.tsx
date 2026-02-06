"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "~/modules/_shared/presentation/components/ui";
import { Card, CardContent } from "~/modules/_shared/presentation/components/ui";

export function EmptyState() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <Image
          src="/assets/illustration-empty.svg"
          alt="No invoices"
          width={241}
          height={200}
          className="mb-10"
        />
        <h2 className="mb-2 text-2xl font-semibold">There is nothing here</h2>
        <p className="mb-6 max-w-md text-muted-foreground">
          Create an invoice by clicking the <strong>New Invoice</strong> button
          and get started
        </p>
        <Button asChild>
          <Link href="/invoices/new">New Invoice</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
