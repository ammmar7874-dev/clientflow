"use client";
import { useMemo, useState, type FormEvent } from "react";
import AppShell, { StatusBadge } from "@/components/AppShell";
import { toast } from "@/components/motion";
import { useStore } from "@/lib/store";
import {
  currencySymbol, downloadCsv, emailOk, fmtDate, initials, money, uid,
  type Client, type ClientStage,
} from "@/lib/types";

const STAGES: ClientStage[] = ["Lead", "Qualified", "Proposal", "Active", "Retainer"];
type SortKey = "value-desc" | "value-asc" | "name" | "since" | "touch";

export default function Clients() {
  const { state, setState } = useStore();
  const sym = currencySymbol(state.workspace.currency);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<"All" | ClientStage>("All");
  const [view, setView] = useState<"list" | "pipeline">("pipeline");
  const [sort, setSort] = useState<SortKey>("value-desc");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ company: "", contact: "", email: "", industry: "", value: "", location: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<ClientStage | null>(null);

  const selected = state.clients.find((c) => c.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const list = state.clients.filter((c) =>
      (stage === "All" || c.stage === stage) &&
      `${c.company} ${c.contact} ${c.industry} ${c.location} ${c.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
    const sorted = [...list];
    if (sort === "value-desc") sorted.sort((a, b) => b.value - a.value);
    if (sort === "value-asc") sorted.sort((a, b) => a.value - b.value);
    if (sort === "name") sorted.sort((a, b) => a.company.localeCompare(b.company));
    if (sort === "since") sorted.sort((a, b) => b.since.localeCompare(a.since));
    return sorted;
  }, [state.clients, query, stage, sort]);

  const log = (text: string) => ({ id: uid(), text, when: "Just now", kind: "client" as const });

  const moveTo = (id: string, next: ClientStage) => {
    const c = state.clients.find((x) => x.id === id);
    if (!c || c.stage === next) return;
    const prev = c.stage;
    setState((s) => ({
      ...s,
      clients: s.clients.map((x) => (x.id === id ? { ...x, stage: next, lastTouch: "Just now" } : x)),
      activity: [log(`${c.company} moved ${prev} → ${next}`), ...s.activity],
    }));
    toast(`${c.company} moved to ${next}`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => ({ ...s, clients: s.clients.map((x) => (x.id === id ? { ...x, stage: prev } : x)) })),
    });
  };
  const move = (id: string, dir: 1 | -1) => {
    const c = state.clients.find((x) => x.id === id);
    if (!c) return;
    moveTo(id, STAGES[Math.min(STAGES.length - 1, Math.max(0, STAGES.indexOf(c.stage) + dir))]);
  };

  const removeClient = (c: Client) => {
    const idx = state.clients.findIndex((x) => x.id === c.id);
    setState((s) => ({
      ...s,
      clients: s.clients.filter((x) => x.id !== c.id),
      activity: [log(`${c.company} removed from the pipeline`), ...s.activity],
    }));
    setSelectedId(null);
    toast(`${c.company} removed`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => {
        const clients = [...s.clients];
        clients.splice(Math.min(idx, clients.length), 0, c);
        return { ...s, clients };
      }),
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.company.trim()) e.company = "The company needs a name — even a working one.";
    if (!form.contact.trim()) e.contact = "Who do you actually talk to there?";
    if (!emailOk(form.email)) e.email = "That email looks off — check for a missing @ or domain.";
    if (form.value && (Number.isNaN(Number(form.value)) || Number(form.value) < 0)) e.value = "Value cannot be negative. Optimism is fine, minus signs are not.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const add = (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) { toast("A couple of fields need attention first"); return; }
    const client: Client = {
      id: uid(), company: form.company.trim(), contact: form.contact.trim(), email: form.email.trim(),
      industry: form.industry.trim() || "Not said yet", stage: "Lead",
      value: Number(form.value) || 0, location: form.location.trim() || "Somewhere",
      since: "2026-12-17", note: "Added from the workspace. First call still to book.",
      lastTouch: "Just now", tags: ["new lead"],
    };
    setState((s) => ({ ...s, clients: [client, ...s.clients], activity: [log(`${client.company} added as a new lead`), ...s.activity] }));
    setAdding(false);
    setForm({ company: "", contact: "", email: "", industry: "", value: "", location: "" });
    setErrors({});
    toast(`${client.company} added as a lead — book the first call`);
  };

  const exportCsv = () => {
    downloadCsv("copperline-clients.csv",
      ["Company", "Contact", "Email", "Industry", "Stage", "Value", "Location", "Client since", "Last touch", "Tags", "Note"],
      filtered.map((c) => [c.company, c.contact, c.email, c.industry, c.stage, c.value, c.location, c.since, c.lastTouch, c.tags.join("; "), c.note]));
    toast(`Exported ${filtered.length} client${filtered.length === 1 ? "" : "s"} to CSV`);
  };

  const selProjects = selected ? state.projects.filter((p) => p.clientId === selected.id) : [];
  const selInvoices = selected ? state.invoices.filter((i) => i.clientId === selected.id) : [];

  return (
    <AppShell title="Clients" sub="First call to retainer — drag a card, or use the arrows on your phone"
      action={<button className="btn" onClick={() => setAdding(true)}>+ Add client <span className="arr">→</span></button>}>
      <div className="toolbar">
        <input className="search" type="search" placeholder="Search company, person, city, tag…"
          value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search clients" />
        <div className="chips" role="group" aria-label="Filter by stage">
          {([ "All", ...STAGES ] as const).map((s) => (
            <button key={s} className={`chip${stage === s ? " on" : ""}`} onClick={() => setStage(s)}>{s}</button>
          ))}
        </div>
        <label className="sort-label">Sort
          <select className="inline" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort clients">
            <option value="value-desc">Value, high first</option>
            <option value="value-asc">Value, low first</option>
            <option value="name">Company A–Z</option>
            <option value="since">Newest clients</option>
          </select>
        </label>
        <div className="chips" role="group" aria-label="View">
          <button className={`chip${view === "pipeline" ? " on" : ""}`} onClick={() => setView("pipeline")}>Pipeline</button>
          <button className={`chip${view === "list" ? " on" : ""}`} onClick={() => setView("list")}>List</button>
        </div>
        <button className="btn ghost small" onClick={exportCsv}>Export CSV ↓</button>
      </div>

      {filtered.length === 0 && (
        <div className="card empty">
          <span className="hand">nobody by that name…</span>
          No clients match. Clear the search or the stage filter and they will come back.
          <div style={{ marginTop: 16 }}>
            <button className="btn ghost small" onClick={() => { setQuery(""); setStage("All"); }}>Clear filters</button>
          </div>
        </div>
      )}

      {view === "list" && filtered.length > 0 && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Client</th><th>Stage</th><th>Industry</th><th>Value</th><th>Last touch</th></tr></thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.id}>
                  <td>
                    <button className="row-btn" onClick={() => setSelectedId(c.id)}>
                      <span className={`avatar${i % 3 === 1 ? " alt" : i % 3 === 2 ? " alt2" : ""}`}>{initials(c.company)}</span>
                      <span><b>{c.company}</b><br />
                        <span style={{ color: "var(--muted)", fontSize: 13 }}>{c.contact} · {c.location}</span></span>
                    </button>
                  </td>
                  <td><StatusBadge status={c.stage} /></td>
                  <td>{c.industry}</td>
                  <td><b>{money(c.value, sym)}</b></td>
                  <td>{c.lastTouch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === "pipeline" && filtered.length > 0 && (
        <div className="kanban" aria-label="Client pipeline">
          {STAGES.map((s) => {
            const list = filtered.filter((c) => c.stage === s);
            const total = list.reduce((a, c) => a + c.value, 0);
            return (
              <section className={`kcol${overStage === s && dragId ? " drag-over" : ""}`} key={s}
                onDragOver={(e) => { e.preventDefault(); setOverStage(s); }}
                onDragLeave={() => setOverStage((o) => (o === s ? null : o))}
                onDrop={(e) => { e.preventDefault(); if (dragId) moveTo(dragId, s); setDragId(null); setOverStage(null); }}>
                <h3>{s} <span>{list.length}</span></h3>
                <p className="kcol-total">{list.length ? `${money(total, sym)} in this column` : "empty for now"}</p>
                {list.map((c, ci) => (
                  <article className={`kcard tilt-${ci % 3}${dragId === c.id ? " dragging" : ""}`} key={c.id} draggable
                    style={{ animation: `rise .6s var(--ease) ${ci * 70}ms both` }}
                    onDragStart={() => setDragId(c.id)} onDragEnd={() => { setDragId(null); setOverStage(null); }}>
                    <button className="kbtn" onClick={() => setSelectedId(c.id)}><b>{c.company}</b></button>
                    <div className="meta">{c.contact} · {c.location}</div>
                    <div style={{ marginTop: 6 }}><b>{money(c.value, sym)}</b> <span className="meta">· {c.industry}</span></div>
                    <div className="tag-row">
                      {c.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                    </div>
                    <div className="meta touch">Last touch {c.lastTouch}</div>
                    {state.workspace.handNotes && c.handNote && <p className="hand card-hand">{c.handNote}</p>}
                    <div className="acts">
                      <button className="mini" onClick={() => move(c.id, -1)} disabled={s === "Lead"} aria-label={`Move ${c.company} back`}>← Back</button>
                      <button className="mini" onClick={() => move(c.id, 1)} disabled={s === "Retainer"} aria-label={`Move ${c.company} forward`}>Forward →</button>
                    </div>
                  </article>
                ))}
                {list.length === 0 && <p className="meta kcol-empty">Drop a card here when one moves up.</p>}
              </section>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="drawer-bg" onClick={() => setSelectedId(null)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label={`${selected.company} details`}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
              <div>
                <span className="avatar" style={{ marginBottom: 12 }}>{initials(selected.company)}</span>
                <h2>{selected.company}</h2>
                <p style={{ color: "var(--muted)" }}>{selected.industry} · {selected.location}</p>
              </div>
              <button className="mini" onClick={() => setSelectedId(null)} aria-label="Close details">✕ Close</button>
            </div>
            <div className="tag-row" style={{ marginTop: 14 }}>
              {selected.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
            <div style={{ marginTop: 14 }}>
              <div className="kv"><span>Stage</span><StatusBadge status={selected.stage} /></div>
              <div className="kv"><span>Contact</span><b>{selected.contact}</b></div>
              <div className="kv"><span>Email</span><b>{selected.email}</b></div>
              <div className="kv"><span>Account value</span><b>{money(selected.value, sym)}</b></div>
              <div className="kv"><span>Client since</span><b>{fmtDate(selected.since)}</b></div>
              <div className="kv"><span>Last touch</span><b>{selected.lastTouch}</b></div>
            </div>
            <h3 style={{ margin: "22px 0 8px" }}>Notes</h3>
            <p style={{ color: "var(--muted)" }}>{selected.note}</p>
            {state.workspace.handNotes && selected.handNote && (
              <p className="hand drawer-hand">✎ {selected.handNote}</p>
            )}
            <h3 style={{ margin: "22px 0 8px" }}>Projects</h3>
            {selProjects.length === 0 && <p style={{ color: "var(--muted)" }}>No projects yet — win the work first.</p>}
            {selProjects.map((p) => (
              <div className="list-row" key={p.id}>
                <span>{p.name}<span className="meta" style={{ display: "block" }}>Next: {p.nextStep}</span></span>
                <StatusBadge status={p.status} />
              </div>
            ))}
            <h3 style={{ margin: "22px 0 8px" }}>Invoices</h3>
            {selInvoices.length === 0 && <p style={{ color: "var(--muted)" }}>Nothing billed yet.</p>}
            {selInvoices.map((i) => (
              <div className="list-row" key={i.id}>
                <span>{i.number} · {money(i.amount, sym)}</span><StatusBadge status={i.status} />
              </div>
            ))}
            <div className="acts" style={{ display: "flex", gap: 8, marginTop: 24, flexWrap: "wrap" }}>
              <button className="btn ghost small" onClick={() => move(selected.id, -1)}>← Move stage back</button>
              <button className="btn small" onClick={() => move(selected.id, 1)}>Move stage forward →</button>
              <button className="btn danger small" onClick={() => removeClient(selected)}>Remove client</button>
            </div>
          </aside>
        </div>
      )}

      {adding && (
        <div className="modal-bg" onClick={() => setAdding(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Add client">
            <h2>Add a client</h2>
            <form onSubmit={add} noValidate>
              <div className="grid2">
                <div className="field">
                  <label htmlFor="co">Company *</label>
                  <input id="co" value={form.company} aria-invalid={!!errors.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. Marigold Bakery Co." />
                  {errors.company && <p className="field-error">{errors.company}</p>}
                </div>
                <div className="field">
                  <label htmlFor="ct">Contact person *</label>
                  <input id="ct" value={form.contact} aria-invalid={!!errors.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Who picks up the phone?" />
                  {errors.contact && <p className="field-error">{errors.contact}</p>}
                </div>
                <div className="field">
                  <label htmlFor="em">Email *</label>
                  <input id="em" type="email" value={form.email} aria-invalid={!!errors.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@company.com" />
                  {errors.email && <p className="field-error">{errors.email}</p>}
                </div>
                <div className="field">
                  <label htmlFor="ind">Industry</label>
                  <input id="ind" value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Bakeries, clinics, hotels…" />
                </div>
                <div className="field">
                  <label htmlFor="val">Expected value ({state.workspace.currency})</label>
                  <input id="val" type="number" min="0" value={form.value} aria-invalid={!!errors.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 8750 — odd numbers welcome" />
                  {errors.value && <p className="field-error">{errors.value}</p>}
                </div>
                <div className="field">
                  <label htmlFor="loc">Location</label>
                  <input id="loc" value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, Country" />
                </div>
              </div>
              <div className="form-acts">
                <button type="button" className="btn ghost" onClick={() => setAdding(false)}>Cancel</button>
                <button className="btn" type="submit">Add as lead <span className="arr">→</span></button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
