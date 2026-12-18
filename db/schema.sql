-- ClientFlow PostgreSQL schema (Neon / Supabase free tier ready)
-- Run this, then db/seed.sql, in your free database's SQL editor.
create extension if not exists pgcrypto;

create table if not exists workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  currency text not null default 'USD',
  invoice_prefix text not null default 'CF',
  payment_terms text not null default 'Net 14',
  created_at timestamptz not null default now()
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null check (role in ('Owner','Admin','Project lead','Designer','Developer','Finance')),
  workload int not null default 0 check (workload between 0 and 100)
);

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  company text not null,
  contact text not null,
  email text not null,
  industry text,
  stage text not null default 'Lead' check (stage in ('Lead','Qualified','Proposal','Active','Retainer')),
  value_cents bigint not null default 0,
  location text,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  name text not null,
  status text not null default 'Discovery' check (status in ('Discovery','In progress','Review','Delivered')),
  progress int not null default 0 check (progress between 0 and 100),
  budget_cents bigint not null default 0,
  lead text,
  due_date date
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  status text not null default 'To do' check (status in ('To do','Doing','Review','Done')),
  priority text not null default 'Medium' check (priority in ('Low','Medium','High')),
  assignee text,
  due_date date
);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  number text not null unique,
  description text not null,
  amount_cents bigint not null check (amount_cents > 0),
  status text not null default 'Draft' check (status in ('Draft','Sent','Paid','Overdue')),
  issued_on date not null default current_date,
  due_on date not null
);

create table if not exists activity (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  kind text not null check (kind in ('invoice','client','project','task')),
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_clients_stage on clients(workspace_id, stage);
create index if not exists idx_projects_client on projects(client_id);
create index if not exists idx_tasks_project_status on tasks(project_id, status);
create index if not exists idx_invoices_status on invoices(workspace_id, status);
