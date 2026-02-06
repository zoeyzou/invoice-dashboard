import { invoiceRouter } from "~/domains/invoice/api/invoice.router";
import { createCallerFactory, createTRPCRouter } from "~/shared/api/trpc";

export const appRouter = createTRPCRouter({
  invoice: invoiceRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
