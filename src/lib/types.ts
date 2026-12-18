export type ClientStage = "Lead" | "Qualified" | "Proposal" | "Active" | "Retainer";
export type ProjectStatus = "Discovery" | "In progress" | "Review" | "Delivered";
export type TaskStatus = "To do" | "Doing" | "Review" | "Done";
export type InvoiceStatus = "Draft" | "Sent" | "Paid" | "Overdue";
export type Role = "Owner" | "Admin" | "Project lead" | "Designer" | "Developer" | "Finance";

export interface Client {
  id: string; company: string; contact: string; email: string; industry: string;
  stage: ClientStage; value: number; location: string; since: string; note: string;
  lastTouch: string; tags: string[]; handNote?: string;
}
export interface Project {
  id: string; name: string; clientId: string; status: ProjectStatus; progress: number;
  due: string; budget: number; lead: string; nextStep: string;
}
export interface Task { id: string; title: string; projectId: string; status: TaskStatus; due: string; assignee: string; priority: "Low" | "Medium" | "High"; }
export interface Invoice { id: string; number: string; clientId: string; description: string; amount: number; status: InvoiceStatus; issued: string; due: string; }
export interface Member { id: string; name: string; email: string; role: Role; workload: number; }
export interface Activity { id: string; text: string; when: string; kind: "invoice" | "client" | "project" | "task" | "system"; }
export interface Workspace {
  name: string; currency: string; invoicePrefix: string; paymentTerms: string;
  density: "comfortable" | "compact"; reminders: boolean; handNotes: boolean;
}
export interface State {
  clients: Client[]; projects: Project[]; tasks: Task[]; invoices: Invoice[];
  members: Member[]; activity: Activity[]; workspace: Workspace; snoozed: string[];
}

export const currencySymbol = (code: string) =>
  ({ USD: "$", EUR: "€", GBP: "£", PKR: "Rs " } as Record<string, string>)[code] ?? "$";
export const money = (n: number, sym = "$") => sym + n.toLocaleString("en-US");
export const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const uid = () => Math.random().toString(36).slice(2, 9);
export const initials = (name: string) => name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

/** Real CSV download — builds a Blob and clicks a temporary anchor. */
export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const csv = [headers, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 800);
}
