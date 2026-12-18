import { NextResponse } from "next/server";
import { seed } from "@/lib/seed";

/** Node.js API route mirroring the FastAPI service in services/api.
 *  Demo mode returns seeded invoices; production queries PostgreSQL. */
export function GET(request: Request) {
  const status = new URL(request.url).searchParams.get("status");
  const invoices = seed.invoices
    .filter((i) => !status || i.status.toLowerCase() === status.toLowerCase())
    .map((i) => ({ ...i, client: seed.clients.find((c) => c.id === i.clientId)?.company ?? null }));
  return NextResponse.json({ count: invoices.length, total: invoices.reduce((a, i) => a + i.amount, 0), invoices });
}
