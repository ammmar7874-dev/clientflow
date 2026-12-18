import type { State } from "./types";

/* Copperline Studio — a fictional six-person agency in Leeds.
   Every name, company and figure below is unique to ClientFlow and
   deliberately irregular: retainers that end in odd pounds, clients
   who pay late for human reasons, notes written the way people write. */
export const seed: State = {
  workspace: {
    name: "Copperline Studio", currency: "USD", invoicePrefix: "CL",
    paymentTerms: "Net 14", density: "comfortable", reminders: true, handNotes: true,
  },
  snoozed: [],
  clients: [
    { id: "c1", company: "Pemberton & Voss Solicitors", contact: "Ruth Pemberton", email: "ruth@pembertonvoss.co.uk", industry: "Legal services", stage: "Retainer", value: 41750, location: "Leeds, UK", since: "2025-03-11", note: "Website + monthly insights articles. Ruth reads every draft herself, usually on the train home. Renews 1 Feb.", lastTouch: "Tue 4:12 pm", tags: ["retainer", "pays on the 1st"], handNote: "ask about the conveyancing page" },
    { id: "c2", company: "Ridgeway Physiotherapy", contact: "Daniel Mensah", email: "daniel@ridgewayphysio.co.uk", industry: "Healthcare", stage: "Active", value: 27940, location: "Clifton, Bristol", since: "2026-06-02", note: "Class-pack booking rebuild. Daniel is brilliant with patients and hopeless with invoices — chase gently, after the last evening class.", lastTouch: "Mon 6:48 pm", tags: ["booking app", "slow payer"], handNote: "chase after 7pm class, not before" },
    { id: "c3", company: "Casa Almendra", contact: "Marta Iglesias", email: "marta@casaalmendra.es", industry: "Hospitality", stage: "Active", value: 35620, location: "Granada, ES", since: "2026-04-18", note: "Nine-room hotel, direct-booking site in ES/EN. Marta sent olive oil with the photography drive. Launch before the February almond blossom rush.", lastTouch: "Wed 9:03 am", tags: ["bilingual", "launch: late Jan"] },
    { id: "c4", company: "Holloway Tax Partners", contact: "Nadia Rahman", email: "nadia@hollowaytax.co.uk", industry: "Finance", stage: "Proposal", value: 13875, location: "Sheffield, UK", since: "2026-11-27", note: "Proposal went out 9 Dec. Nadia wants a decision before the January self-assessment crush — her words, not ours.", lastTouch: "Fri 11:26 am", tags: ["proposal out", "decision by Fri"] },
    { id: "c5", company: "Petals by Wren", contact: "Wren Kowalski", email: "wren@petalsbywren.com", industry: "Retail / e-commerce", stage: "Active", value: 9430, location: "Portland, US", since: "2026-09-08", note: "Subscription flower store. Wren writes every product description herself; we just keep the checkout honest. Valentine's prep starts 5 Jan.", lastTouch: "Thu 8:17 am", tags: ["subscriptions", "seasonal peaks"] },
    { id: "c6", company: "Baltic Freight Lines", contact: "Tomasz Nowak", email: "tomasz@balticfreight.pl", industry: "Logistics", stage: "Qualified", value: 48260, location: "Gdańsk, PL", since: "2026-12-01", note: "Discovery done over two long calls. Needs a tracking dashboard their dispatchers will actually open at 5 am. Paper manifests everywhere.", lastTouch: "Tue 7:41 am", tags: ["dashboard", "big one"], handNote: "dispatchers start 5am — keep it simple" },
    { id: "c7", company: "Willowmere Veterinary", contact: "Dr Ingrid Sørensen", email: "ingrid@willowmerevet.dk", industry: "Healthcare", stage: "Retainer", value: 20915, location: "Aarhus, DK", since: "2025-08-19", note: "Three clinic sites, one booking system. Ingrid's only hard rule: the emergency number must be visible without scrolling, on every page, forever.", lastTouch: "Wed 2:05 pm", tags: ["retainer", "48h fix SLA"] },
    { id: "c8", company: "Sastrería Luna", contact: "Carmen Delgado", email: "carmen@sastrerialuna.mx", industry: "Retail / e-commerce", stage: "Lead", value: 16480, location: "Mexico City, MX", since: "2026-12-12", note: "Family tailoring house, third generation. Carmen found us through the Casa Almendra site and asked, very politely, whether we 'do shops that smell of wool'.", lastTouch: "Sat 10:32 am", tags: ["inbound", "quote requested"] },
    { id: "c9", company: "Kestrel Property Group", contact: "Hamish Reid", email: "hamish@kestrelproperty.co.uk", industry: "Real estate", stage: "Proposal", value: 31725, location: "Edinburgh, UK", since: "2026-11-14", note: "Listings portal with map search. Budget signed off by the board; Hamish is still arguing with legal about the terms. Second Christmas this has happened.", lastTouch: "Mon 3:54 pm", tags: ["portal", "terms open"] },
    { id: "c10", company: "Atelier Brume", contact: "Camille Fournier", email: "camille@atelierbrume.fr", industry: "Architecture", stage: "Lead", value: 7260, location: "Lyon, FR", since: "2026-12-15", note: "Portfolio refresh for a two-architect studio. Ruth at Pemberton & Voss passed our name on — she renovated with them in 2024.", lastTouch: "Tue 12:19 pm", tags: ["referral", "small + lovely"], handNote: "thank Ruth for the intro" },
  ],
  projects: [
    { id: "p1", name: "Ridgeway class-pack booking — phase 1", clientId: "c2", status: "In progress", progress: 63, due: "2027-01-22", budget: 27940, lead: "Ammar Amjad", nextStep: "Stripe checkout for 10-class packs" },
    { id: "p2", name: "Casa Almendra direct-booking site", clientId: "c3", status: "Review", progress: 87, due: "2026-12-29", budget: 35620, lead: "Freya Nilsen", nextStep: "Marta reviewing ES copy over Christmas" },
    { id: "p3", name: "Petals by Wren subscription store", clientId: "c5", status: "In progress", progress: 51, due: "2027-01-30", budget: 9430, lead: "Jonah Whitaker", nextStep: "Gift-subscription flow, second pass" },
    { id: "p4", name: "Pemberton & Voss insights hub", clientId: "c1", status: "In progress", progress: 38, due: "2027-02-12", budget: 12180, lead: "Freya Nilsen", nextStep: "Author pages for the two new partners" },
    { id: "p5", name: "Willowmere booking rollout (3 clinics)", clientId: "c7", status: "Delivered", progress: 100, due: "2026-11-20", budget: 20915, lead: "Ammar Amjad", nextStep: "Retainer — monthly checks" },
    { id: "p6", name: "Baltic Freight dispatcher dashboard", clientId: "c6", status: "Discovery", progress: 14, due: "2027-03-05", budget: 48260, lead: "Ammar Amjad", nextStep: "Scope doc from workshop notes" },
    { id: "p7", name: "Kestrel listings portal", clientId: "c9", status: "Discovery", progress: 9, due: "2027-02-26", budget: 31725, lead: "Jonah Whitaker", nextStep: "Map prototype, 200 dummy listings" },
    { id: "p8", name: "Pemberton & Voss maintenance — Q4", clientId: "c1", status: "Delivered", progress: 100, due: "2026-12-10", budget: 6140, lead: "Anaïs Petit", nextStep: "Closed — invoice paid 12 Dec" },
  ],
  tasks: [
    { id: "t1", title: "Wire Stripe checkout for 10-class packs", projectId: "p1", status: "Doing", due: "2026-12-19", assignee: "Ammar Amjad", priority: "High" },
    { id: "t2", title: "Class timetable — timezone edge cases", projectId: "p1", status: "Review", due: "2026-12-18", assignee: "Jonah Whitaker", priority: "High" },
    { id: "t3", title: "Spanish copy pass with Marta (call, not email)", projectId: "p2", status: "Doing", due: "2026-12-20", assignee: "Freya Nilsen", priority: "Medium" },
    { id: "t4", title: "Room availability sync — iCal soak test", projectId: "p2", status: "To do", due: "2026-12-22", assignee: "Ammar Amjad", priority: "High" },
    { id: "t5", title: "Gift subscription flow — Wren's feedback round", projectId: "p3", status: "To do", due: "2026-12-23", assignee: "Freya Nilsen", priority: "Medium" },
    { id: "t6", title: "Bouquet photography — upload + alt text", projectId: "p3", status: "Done", due: "2026-12-15", assignee: "Anaïs Petit", priority: "Low" },
    { id: "t7", title: "Insights template + partner author pages", projectId: "p4", status: "Doing", due: "2026-12-21", assignee: "Anaïs Petit", priority: "Medium" },
    { id: "t8", title: "Baltic workshop notes → scope doc", projectId: "p6", status: "Doing", due: "2026-12-19", assignee: "Ammar Amjad", priority: "High" },
    { id: "t9", title: "Map search prototype with 200 listings", projectId: "p7", status: "To do", due: "2027-01-08", assignee: "Jonah Whitaker", priority: "Medium" },
    { id: "t10", title: "Waitlist text messages — tone pass", projectId: "p1", status: "To do", due: "2026-12-28", assignee: "Freya Nilsen", priority: "Low" },
    { id: "t11", title: "Accessibility audit — booking flow, keyboard only", projectId: "p2", status: "Review", due: "2026-12-19", assignee: "Anaïs Petit", priority: "Medium" },
    { id: "t12", title: "December retainer report for Willowmere", projectId: "p5", status: "Done", due: "2026-12-12", assignee: "Ammar Amjad", priority: "Low" },
  ],
  invoices: [
    { id: "i1", number: "CL-1042", clientId: "c3", description: "Casa Almendra booking site — milestone 3 of 4", amount: 8905, status: "Sent", issued: "2026-12-08", due: "2026-12-22" },
    { id: "i2", number: "CL-1041", clientId: "c2", description: "Ridgeway booking app — sprint 6", amount: 6275, status: "Overdue", issued: "2026-11-24", due: "2026-12-08" },
    { id: "i3", number: "CL-1040", clientId: "c1", description: "December retainer — insights & support", amount: 3479, status: "Paid", issued: "2026-12-01", due: "2026-12-15" },
    { id: "i4", number: "CL-1039", clientId: "c7", description: "December retainer — 3 clinic sites", amount: 1742, status: "Paid", issued: "2026-12-01", due: "2026-12-15" },
    { id: "i5", number: "CL-1038", clientId: "c5", description: "Petals by Wren store — design + build deposit", amount: 4715, status: "Paid", issued: "2026-11-18", due: "2026-12-02" },
    { id: "i6", number: "CL-1037", clientId: "c2", description: "Ridgeway booking app — sprint 5", amount: 6275, status: "Paid", issued: "2026-11-10", due: "2026-11-24" },
    { id: "i7", number: "CL-1036", clientId: "c3", description: "Casa Almendra booking site — milestone 2 of 4", amount: 8905, status: "Paid", issued: "2026-11-03", due: "2026-11-17" },
    { id: "i8", number: "CL-1035", clientId: "c1", description: "November retainer — insights & support", amount: 3479, status: "Paid", issued: "2026-11-01", due: "2026-11-15" },
    { id: "i9", number: "CL-1043", clientId: "c6", description: "Baltic Freight discovery workshop (2 days, Gdańsk)", amount: 2380, status: "Draft", issued: "2026-12-16", due: "2026-12-30" },
    { id: "i10", number: "CL-1034", clientId: "c5", description: "Petals by Wren — autumn brand refresh", amount: 2040, status: "Overdue", issued: "2026-11-06", due: "2026-11-20" },
  ],
  members: [
    { id: "m1", name: "Ammar Amjad", email: "demo@clientflow.app", role: "Owner", workload: 79 },
    { id: "m2", name: "Freya Nilsen", email: "freya@copperlinestudio.com", role: "Project lead", workload: 71 },
    { id: "m3", name: "Jonah Whitaker", email: "jonah@copperlinestudio.com", role: "Developer", workload: 63 },
    { id: "m4", name: "Anaïs Petit", email: "anais@copperlinestudio.com", role: "Designer", workload: 57 },
    { id: "m5", name: "Yusuf Adeyemi", email: "yusuf@copperlinestudio.com", role: "Finance", workload: 31 },
    { id: "m6", name: "Clara Johansson", email: "clara@copperlinestudio.com", role: "Admin", workload: 44 },
  ],
  activity: [
    { id: "a1", text: "Invoice CL-1043 drafted for Baltic Freight Lines ($2,380) — Yusuf to check the Gdańsk expenses first", when: "16 Dec, 4:12 pm", kind: "invoice" },
    { id: "a2", text: "Atelier Brume added as a lead (referral from Ruth Pemberton)", when: "15 Dec, 11:03 am", kind: "client" },
    { id: "a3", text: "Casa Almendra booking site moved to Review at 87%", when: "15 Dec, 9:47 am", kind: "project" },
    { id: "a4", text: "Pemberton & Voss paid CL-1040 ($3,479) — eleven months in a row, on the 1st", when: "12 Dec, 2:20 pm", kind: "invoice" },
    { id: "a5", text: "Task done: bouquet photography upload + alt text", when: "12 Dec, 10:15 am", kind: "task" },
    { id: "a6", text: "Sastrería Luna asked whether we 'do shops that smell of wool'", when: "12 Dec, 8:31 am", kind: "client" },
  ],
};

/* Twelve months, none of them round. December is part-month (to the 17th). */
export const monthlyRevenue = [
  { month: "Jan", amount: 14820 }, { month: "Feb", amount: 16240 }, { month: "Mar", amount: 15610 },
  { month: "Apr", amount: 19375 }, { month: "May", amount: 18940 }, { month: "Jun", amount: 21260 },
  { month: "Jul", amount: 17845 }, { month: "Aug", amount: 20910 }, { month: "Sep", amount: 19320 },
  { month: "Oct", amount: 24175 }, { month: "Nov", amount: 26840 }, { month: "Dec", amount: 23964 },
];
