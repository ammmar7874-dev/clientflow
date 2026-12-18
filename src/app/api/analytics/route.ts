import { NextResponse } from "next/server";
import { monthlyRevenue, seed } from "@/lib/seed";

/** Node.js API route. Demo mode serves seeded aggregates;
 *  production mode reads the same shape from PostgreSQL (db/schema.sql). */
export function GET() {
  const byStatus = (s: string) => seed.invoices.filter((i) => i.status === s).reduce((a, i) => a + i.amount, 0);
  return NextResponse.json({
    workspace: seed.workspace.name,
    activeClients: seed.clients.filter((c) => c.stage === "Active" || c.stage === "Retainer").length,
    pipelineValue: seed.clients.reduce((a, c) => a + c.value, 0),
    liveProjects: seed.projects.filter((p) => p.status !== "Delivered").length,
    invoices: { paid: byStatus("Paid"), sent: byStatus("Sent"), overdue: byStatus("Overdue"), draft: byStatus("Draft") },
    monthlyRevenue,
  });
}
