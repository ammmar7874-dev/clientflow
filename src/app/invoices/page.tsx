"use client";
import { useMemo, useState, type FormEvent } from "react";
import AppShell, { StatusBadge } from "@/components/AppShell";
import { Counter, toast } from "@/components/motion";
import { clientName, useStore } from "@/lib/store";
import {
  currencySymbol, downloadCsv, fmtDate, money, uid,
  type Invoice, type InvoiceStatus,
} from "@/lib/types";

const STATUSES: InvoiceStatus[] = ["Draft", "Sent", "Paid", "Overdue"];
type SortKey = "issued-desc" | "due-asc" | "amount-desc" | "amount-asc";

export default function Invoices() {
  const { state, setState } = useStore();
  const sym = currencySymbol(state.workspace.currency);
  const [filter, setFilter] = useState<"All" | InvoiceStatus>("All");
  const [sort, setSort] = useState<SortKey>("issued-desc");
  const [adding, setAdding] = useState(false);
  const [printing, setPrinting] = useState<Invoice | null>(null);
  const [form, setForm] = useState({ clientId: "", description: "", amount: "", due: "2026-12-31" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const list = useMemo(() => {
    const rows = state.invoices.filter((i) => filter === "All" || i.status === filter);
    const sorted = [...rows];
    if (sort === "issued-desc") sorted.sort((a, b) => b.issued.localeCompare(a.issued));
    if (sort === "due-asc") sorted.sort((a, b) => a.due.localeCompare(b.due));
    if (sort === "amount-desc") sorted.sort((a, b) => b.amount - a.amount);
    if (sort === "amount-asc") sorted.sort((a, b) => a.amount - b.amount);
    return sorted;
  }, [state.invoices, filter, sort]);

  const sum = (s: InvoiceStatus) => state.invoices.filter((i) => i.status === s).reduce((a, i) => a + i.amount, 0);
  const log = (text: string) => ({ id: uid(), text, when: "Just now", kind: "invoice" as const });

  const setStatus = (id: string, status: InvoiceStatus) => {
    const inv = state.invoices.find((i) => i.id === id);
    if (!inv || inv.status === status) return;
    const prev = inv.status;
    setState((s) => ({
      ...s,
      invoices: s.invoices.map((i) => (i.id === id ? { ...i, status } : i)),
      snoozed: status === "Paid" ? s.snoozed.filter((x) => x !== id) : s.snoozed,
      activity: [log(status === "Paid"
        ? `${clientName(s, inv.clientId)} paid ${inv.number} (${money(inv.amount, sym)})`
        : `Invoice ${inv.number} marked ${status}`), ...s.activity],
    }));
    toast(status === "Paid"
      ? `${inv.number} paid — ${money(inv.amount, sym)} in from ${clientName(state, inv.clientId)}`
      : `${inv.number} marked ${status}`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => ({ ...s, invoices: s.invoices.map((i) => (i.id === id ? { ...i, status: prev } : i)) })),
    });
  };

  const removeInvoice = (inv: Invoice) => {
    const idx = state.invoices.findIndex((i) => i.id === inv.id);
    setState((s) => ({
      ...s,
      invoices: s.invoices.filter((i) => i.id !== inv.id),
      activity: [log(`Invoice ${inv.number} deleted`), ...s.activity],
    }));
    toast(`${inv.number} deleted`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => {
        const invoices = [...s.invoices];
        invoices.splice(Math.min(idx, invoices.length), 0, inv);
        return { ...s, invoices };
      }),
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.clientId) e.clientId = "Pick who this bill is for — future you will thank present you.";
    if (!form.description.trim()) e.description = "One honest line about the work. “Services rendered” helps nobody.";
    const amt = Number(form.amount);
    if (!form.amount || Number.isNaN(amt) || amt <= 0) e.amount = "Amount must be more than zero. Free work goes in the notes, not the ledger.";
    if (!form.due) e.due = "Give it a due date, or it will drift forever.";
    else if (form.due < "2026-12-17") e.due = "That due date is already in the past — brave, but pick a future one.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const add = (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) { toast("A couple of fields need attention first"); return; }
    const nextNum = Math.max(1043, ...state.invoices.map((i) => Number(i.number.split("-")[1]) || 0)) + 1;
    const invoice: Invoice = {
      id: uid(), number: `${state.workspace.invoicePrefix}-${nextNum}`,
      clientId: form.clientId, description: form.description.trim(),
      amount: Math.round(Number(form.amount)), status: "Draft",
      issued: "2026-12-17", due: form.due,
    };
    setState((s) => ({
      ...s, invoices: [invoice, ...s.invoices],
      activity: [log(`Invoice ${invoice.number} drafted for ${clientName(s, invoice.clientId)} (${money(invoice.amount, sym)})`), ...s.activity],
    }));
    setAdding(false);
    setForm({ clientId: "", description: "", amount: "", due: "2026-12-31" });
    setErrors({});
    toast(`Invoice ${invoice.number} saved as a draft — send it on Friday`);
  };

  const exportCsv = () => {
    downloadCsv("copperline-invoices.csv",
      ["Invoice", "Client", "Description", "Amount", "Currency", "Status", "Issued", "Due"],
      list.map((i) => [i.number, clientName(state, i.clientId), i.description, i.amount, state.workspace.currency, i.status, i.issued, i.due]));
    toast(`Exported ${list.length} invoice${list.length === 1 ? "" : "s"} to CSV`);
  };

  const printClient = printing ? state.clients.find((c) => c.id === printing.clientId) : null;

  return (
    <AppShell title="The ledger" sub={`Terms ${state.workspace.paymentTerms} · billed in ${state.workspace.currency} · Friday is invoicing day`}
      action={<button className="btn" onClick={() => setAdding(true)}>+ Create invoice</button>}>
      <section className="kpis stagger" aria-label="Invoice totals">
        <div className="card kpi"><span>Paid</span><b><Counter value={sum("Paid")} prefix={sym} /></b><small>Ruth and Ingrid, punctual as ever</small></div>
        <div className="card kpi"><span>Sent, awaiting</span><b><Counter value={sum("Sent")} prefix={sym} /></b><small>Inside terms — leave them be</small></div>
        <div className="card kpi"><span>Overdue</span><b style={{ color: "var(--bad)" }}><Counter value={sum("Overdue")} prefix={sym} /></b><small>Daniel and Wren — chase kindly</small></div>
        <div className="card kpi"><span>Drafts</span><b><Counter value={sum("Draft")} prefix={sym} /></b><small>Not sent yet</small></div>
      </section>

      <div className="notice">
        <b>How paying works here:</b> “Mark paid” simulates a client settling by card or bank transfer —
        no real money moves and no payment key is needed. The print view below produces a proper
        invoice document you can save as a PDF from your browser.
      </div>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter invoices">
          {([ "All", ...STATUSES ] as const).map((s) => (
            <button key={s} className={`chip${filter === s ? " on" : ""}`} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
        <label className="sort-label">Sort
          <select className="inline" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort invoices">
            <option value="issued-desc">Newest first</option>
            <option value="due-asc">Due date, soonest</option>
            <option value="amount-desc">Amount, high first</option>
            <option value="amount-asc">Amount, low first</option>
          </select>
        </label>
        <button className="btn ghost small" onClick={exportCsv}>Export CSV ↓</button>
      </div>

      {list.length === 0 && (
        <div className="card empty">
          <span className="hand">nothing in this pile</span>
          No {filter.toLowerCase()} invoices. {filter === "Overdue" ? "Enjoy it while it lasts." : "Try another filter."}
        </div>
      )}
      {list.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Invoice</th><th>Client</th><th>What for</th><th>Amount</th><th>Due</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((i) => (
                <tr key={i.id} className={i.status === "Overdue" ? "row-overdue" : ""}>
                  <td><b>{i.number}</b><br /><span style={{ color: "var(--muted)", fontSize: 13 }}>Issued {fmtDate(i.issued)}</span></td>
                  <td>{clientName(state, i.clientId)}</td>
                  <td>{i.description}</td>
                  <td><b>{money(i.amount, sym)}</b></td>
                  <td>{fmtDate(i.due)}</td>
                  <td><StatusBadge status={i.status} /></td>
                  <td>
                    <span className="row-acts">
                      <select className="inline" value={i.status}
                        onChange={(e) => setStatus(i.id, e.target.value as InvoiceStatus)}
                        aria-label={`Change status of ${i.number}`}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button className="mini" onClick={() => setPrinting(i)} aria-label={`Print ${i.number}`}>Print / PDF</button>
                      <button className="mini danger-mini" onClick={() => removeInvoice(i)} aria-label={`Delete ${i.number}`}>Delete</button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adding && (
        <div className="modal-bg" onClick={() => setAdding(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Create invoice">
            <h2>Create invoice</h2>
            <form onSubmit={add} noValidate>
              <div className="field">
                <label htmlFor="ic">Client *</label>
                <select id="ic" value={form.clientId} aria-invalid={!!errors.clientId}
                  onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                  <option value="">Who is this for…</option>
                  {state.clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
                </select>
                {errors.clientId && <p className="field-error">{errors.clientId}</p>}
              </div>
              <div className="field">
                <label htmlFor="idesc">What was the work? *</label>
                <input id="idesc" value={form.description} aria-invalid={!!errors.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. January retainer — insights, fixes, one long call" />
                {errors.description && <p className="field-error">{errors.description}</p>}
              </div>
              <div className="grid2">
                <div className="field">
                  <label htmlFor="iamt">Amount ({state.workspace.currency}) *</label>
                  <input id="iamt" type="number" min="1" value={form.amount} aria-invalid={!!errors.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="e.g. 3479" />
                  {errors.amount && <p className="field-error">{errors.amount}</p>}
                </div>
                <div className="field">
                  <label htmlFor="idue">Due date *</label>
                  <input id="idue" type="date" value={form.due} aria-invalid={!!errors.due}
                    onChange={(e) => setForm({ ...form, due: e.target.value })} />
                  {errors.due && <p className="field-error">{errors.due}</p>}
                </div>
              </div>
              <div className="form-acts">
                <button type="button" className="btn ghost" onClick={() => setAdding(false)}>Cancel</button>
                <button className="btn" type="submit">Save as draft</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {printing && (
        <div className="modal-bg" onClick={() => setPrinting(null)}>
          <div className="modal print-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Invoice ${printing.number}`}>
            <div className="print-doc">
              <div className="print-head">
                <div>
                  <p className="print-studio">{state.workspace.name}</p>
                  <p className="print-sub">Studio for websites, booking systems &amp; the odd long call<br />Leeds, United Kingdom</p>
                </div>
                <div className="print-num">
                  <span>INVOICE</span>
                  <b>{printing.number}</b>
                  <span className={`print-status ${printing.status.toLowerCase()}`}>{printing.status}</span>
                </div>
              </div>
              <div className="print-meta">
                <div><span>Billed to</span>
                  <b>{printClient?.company ?? clientName(state, printing.clientId)}</b>
                  <p>{printClient?.contact}<br />{printClient?.email}<br />{printClient?.location}</p>
                </div>
                <div><span>Issued</span><b>{fmtDate(printing.issued)}</b></div>
                <div><span>Due</span><b>{fmtDate(printing.due)}</b><p>{state.workspace.paymentTerms}</p></div>
              </div>
              <table className="print-table">
                <thead><tr><th>Description</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
                <tbody>
                  <tr><td>{printing.description}</td><td style={{ textAlign: "right" }}>{money(printing.amount, sym)}</td></tr>
                </tbody>
                <tfoot>
                  <tr><td>Total due ({state.workspace.currency})</td>
                    <td style={{ textAlign: "right" }}><b>{money(printing.amount, sym)}</b></td></tr>
                </tfoot>
              </table>
              <p className="print-foot">
                Thank you — genuinely. Questions about this invoice: reply to the email it arrived with,
                or ask for Ammar. {state.workspace.handNotes && <span className="hand">paid on time keeps the studio lights on ✎</span>}
              </p>
            </div>
            <div className="form-acts no-print">
              <button type="button" className="btn ghost" onClick={() => setPrinting(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}>Print / save as PDF <span className="arr">→</span></button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
