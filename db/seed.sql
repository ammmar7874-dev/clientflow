-- ClientFlow seed data (fictional demo agency: Copperline Studio)
with ws as (
  insert into workspaces (name, currency, invoice_prefix, payment_terms)
  values ('Copperline Studio', 'USD', 'CL', 'Net 14')
  returning id
)
insert into members (workspace_id, name, email, role, workload)
select id, v.name, v.email, v.role, v.workload from ws, (values
  ('Ammar Amjad', 'demo@clientflow.app', 'Owner', 79),
  ('Freya Nilsen', 'freya@copperlinestudio.com', 'Project lead', 71),
  ('Jonah Whitaker', 'jonah@copperlinestudio.com', 'Developer', 63),
  ('Anaïs Petit', 'anais@copperlinestudio.com', 'Designer', 57),
  ('Yusuf Adeyemi', 'yusuf@copperlinestudio.com', 'Finance', 31),
  ('Clara Johansson', 'clara@copperlinestudio.com', 'Admin', 44)
) as v(name, email, role, workload);

-- Clients/projects/invoices mirror src/lib/seed.ts; insert clients first,
-- then reference them by company name when adding projects and invoices.
-- Example:
-- insert into clients (workspace_id, company, contact, email, industry, stage, value_cents, location)
-- select id, 'Pemberton & Voss Solicitors', 'Ruth Pemberton', 'ruth@pembertonvoss.co.uk',
--        'Legal services', 'Retainer', 4175000, 'Leeds, UK' from workspaces limit 1;
