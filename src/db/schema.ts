/**
 * Drizzle-style TypeScript schema mirror of db/schema.sql.
 * Kept dependency-free for the free demo build; when wiring production,
 * install drizzle-orm + pg and swap these descriptors for pgTable() calls
 * with the same table/column names. DATABASE_URL points at Neon/Supabase.
 */
export const tables = {
  workspaces: ["id", "name", "currency", "invoice_prefix", "payment_terms", "created_at"],
  members: ["id", "workspace_id", "name", "email", "role", "workload"],
  clients: ["id", "workspace_id", "company", "contact", "email", "industry", "stage", "value_cents", "location", "note", "created_at"],
  projects: ["id", "workspace_id", "client_id", "name", "status", "progress", "budget_cents", "lead", "due_date"],
  tasks: ["id", "project_id", "title", "status", "priority", "assignee", "due_date"],
  invoices: ["id", "workspace_id", "client_id", "number", "description", "amount_cents", "status", "issued_on", "due_on"],
  activity: ["id", "workspace_id", "kind", "text", "created_at"],
} as const;

export type TableName = keyof typeof tables;
export const databaseMode = () => (process.env.DATABASE_URL ? "postgres" : "demo-seeded");
