"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import AppShell, { StatusBadge } from "@/components/AppShell";
import { Counter, toast } from "@/components/motion";
import { monthlyRevenue } from "@/lib/seed";
import { clientName, projectName, useStore } from "@/lib/store";
import { currencySymbol, fmtDate, money, uid } from "@/lib/types";

const WEEK = [
  { day: "Mon", date: "2026-12-14" }, { day: "Tue", date: "2026-12-15" },
  { day: "Wed", date: "2026-12-16" }, { day: "Thu", date: "2026-12-17" },
  { day: "Fri", date: "2026-12-18" }, { day: "Sat", date: "2026-12-19" },
  { day: "Sun", date: "2026-12-20" },
];

export default function Dashboard() {
  const { state, setState } = useStore();
  const sym = currencySymbol(state.workspace.currency);
  const [range, setRange] = useState<3 | 6 | 12>(6);
  const [hover, setHover] = useState<number | null>(null);

  const activeClients = state.clients.filter((c) => c.stage === "Active" || c.stage === "Retainer").length;
  const liveProjects = state.projects.filter((p) => p.status !== "Delivered");
  const overdue = state.invoices.filter((i) => i.status === "Overdue" && !state.snoozed.includes(i.id));
  const snoozedCount = state.invoices.filter((i) => i.status === "Overdue" && state.snoozed.includes(i.id)).length;
  const overdueTotal = state.invoices.filter((i) => i.status === "Overdue").reduce((a, i) => a + i.amount, 0);
  const paidTotal = state.invoices.filter((i) => i.status === "Paid").reduce((a, i) => a + i.amount, 0);
  const pipeline = state.clients.reduce((a, c) => a + c.value, 0);

  const series = useMemo(() => monthlyRevenue.slice(-range), [range]);
  const max = Math.max(...series.map((m) => m.amount));
  const seriesTotal = series.reduce((a, m) => a + m.amount, 0);
  const seriesAvg = Math.round(seriesTotal / series.length);
  const best = series.reduce((a, m) => (m.amount > a.amount ? m : a), series[0]);

  const stages = ["Lead", "Qualified", "Proposal", "Active", "Retainer"] as const;
  const maxStageVal = Math.max(1, ...stages.map((s) =>
    state.clients.filter((c) => c.stage === s).reduce((a, c) => a + c.value, 0)));

  const markPaid = (id: string) => {
    const inv = state.invoices.find((i) => i.id === id);
    if (!inv) return;
    setState((s) => ({
      ...s,
      invoices: s.invoices.map((i) => (i.id === id ? { ...i, status: "Paid" as const } : i)),
      activity: [{ id: uid(), text: `${clientName(s, inv.clientId)} paid ${inv.number} (${money(inv.amount, sym)})`, when: "Just now", kind: "invoice" as const }, ...s.activity],
    }));
    toast(`${inv.number} paid — ${money(inv.amount, sym)} in from ${clientName(state, inv.clientId)}`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => ({ ...s, invoices: s.invoices.map((i) => (i.id === id ? { ...i, status: "Overdue" as const } : i)) })),
    });
  };
  const snooze = (id: string) => {
    const inv = state.invoices.find((i) => i.id === id);
    if (!inv) return;
    setState((s) => ({ ...s, snoozed: [...s.snoozed, id] }));
    toast(`${inv.number} snoozed until Monday — chase ${clientName(state, inv.clientId)} then`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => ({ ...s, snoozed: s.snoozed.filter((x) => x !== id) })),
    });
  };

  return (
    <AppShell title="Thursday at Copperline" sub={`${state.workspace.name} · 17 December 2026 — retainers in, two invoices still out`}>
      <section className="kpis stagger" aria-label="Key numbers">
        <div className="card kpi"><span>Collected so far</span>
          <b><Counter value={paidTotal} prefix={sym} /></b>
          <small>Ruth paid on the 1st, as ever</small></div>
        <div className="card kpi"><span>Active clients</span>
          <b><Counter value={activeClients} /></b>
          <small>{state.clients.length} tracked · {money(pipeline, sym)} all-in pipeline</small></div>
        <div className="card kpi"><span>Live projects</span>
          <b><Counter value={liveProjects.length} /></b>
          <small>{liveProjects.filter((p) => p.due <= "2026-12-31").length} due before the year turns</small></div>
        <div className="card kpi"><span>Overdue</span>
          <b style={{ color: overdueTotal ? "var(--bad)" : "inherit" }}>
            <Counter value={overdueTotal} prefix={sym} /></b>
          <small>{overdue.length} to chase{snoozedCount ? ` · ${snoozedCount} snoozed` : ""}</small></div>
      </section>

      {/* week strip */}
      <section className="card panel week-panel" aria-label="This week at a glance">
        <div className="panel-head">
          <div><h2>The week, honestly</h2>
            <p className="hint">Deadlines and invoice due dates, Mon 14 – Sun 20 Dec. Today is Thursday.</p></div>
          {state.workspace.handNotes && <span className="hand week-hand">Friday = invoicing, no exceptions</span>}
        </div>
        <div className="week-strip">
          {WEEK.map((d) => {
            const dueTasks = state.tasks.filter((t) => t.due === d.date && t.status !== "Done");
            const dueInvs = state.invoices.filter((i) => i.due === d.date && i.status !== "Paid");
            const today = d.date === "2026-12-17";
            return (
              <div key={d.date} className={`week-day${today ? " today" : ""}`}>
                <b>{d.day}{today && <em> · today</em>}</b>
                <span className="week-date">{Number(d.date.slice(8))} Dec</span>
                {dueTasks.map((t) => (
                  <Link key={t.id} href="/projects" className="week-item task">{t.title}</Link>
                ))}
                {dueInvs.map((i) => (
                  <Link key={i.id} href="/invoices" className="week-item inv">
                    {i.number} due · {money(i.amount, sym)}
                  </Link>
                ))}
                {dueTasks.length === 0 && dueInvs.length === 0 && <span className="week-quiet">quiet</span>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="cols">
        <section className="card panel" aria-label="Revenue chart">
          <div className="panel-head">
            <div><h2>Money in, month by month</h2>
              <p className="hint">Recognised revenue. December is to the 17th, so it is not a fair fight yet.</p></div>
            <div className="chips" role="group" aria-label="Chart range">
              {([3, 6, 12] as const).map((r) => (
                <button key={r} className={`chip${range === r ? " on" : ""}`} onClick={() => { setRange(r); setHover(null); }}>
                  {r} mo
                </button>
              ))}
            </div>
          </div>
          <div className="chart-wrap">
            <svg viewBox="0 0 560 230" width="100%" role="img"
              aria-label={`Bar chart, last ${range} months. Total ${money(seriesTotal, sym)}, best month ${best.month} at ${money(best.amount, sym)}.`}>
              {series.map((m, i) => {
                const slot = 520 / series.length;
                const bw = Math.min(52, slot - 16);
                const x = 20 + i * slot + (slot - bw) / 2;
                const h = Math.round((m.amount / max) * 148);
                const last = i === series.length - 1;
                return (
                  <g key={m.month}
                    onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                    tabIndex={0} role="button" aria-label={`${m.month}: ${money(m.amount, sym)}`}>
                    <title>{m.month}: {money(m.amount, sym)}</title>
                    <rect className="bar-rect" style={{ animationDelay: `${i * 70}ms` }}
                      x={x} y={186 - h} width={bw} height={h} rx="8"
                      fill={last ? "#C7501F" : hover === i ? "#A53E14" : i % 2 ? "#5B6236" : "#E8A33D"} />
                    <text x={x + bw / 2} y={176 - h} textAnchor="middle" fontSize={series.length > 6 ? 11 : 13}
                      fontWeight="700" fill="#1A1512">
                      {sym}{Math.round(m.amount / 100) / 10}k
                    </text>
                    <text x={x + bw / 2} y="210" textAnchor="middle" fontSize="12.5" fill="#6F6257">{m.month}</text>
                  </g>
                );
              })}
              <line x1="14" y1="186" x2="546" y2="186" stroke="#D8C9AE" strokeWidth="2" strokeDasharray="5 5" />
            </svg>
            {hover !== null && series[hover] && (
              <div className="chart-tip" role="status">
                <b>{series[hover].month}</b> · {money(series[hover].amount, sym)}
                <span>{series[hover].amount >= seriesAvg ? "above" : "below"} the {range}-month average of {money(seriesAvg, sym)}</span>
              </div>
            )}
          </div>
          <p className="chart-sum">
            Last {range} months: <b>{money(seriesTotal, sym)}</b> in, averaging <b>{money(seriesAvg, sym)}</b> a month.
            Best was {best.month} ({money(best.amount, sym)}) — two milestones landed in the same week.
          </p>

          <h2 style={{ marginTop: 26 }}>Where the pipeline actually sits</h2>
          <p className="hint">Client count and total value at each stage, live from the board.</p>
          {stages.map((s, i) => {
            const list = state.clients.filter((c) => c.stage === s);
            const val = list.reduce((a, c) => a + c.value, 0);
            return (
              <div className="stage-bar" key={s}>
                <span style={{ minWidth: 118 }}><StatusBadge status={s} /></span>
                <span className="track">
                  <span className="fill" style={{ display: "block", width: `${Math.round((val / maxStageVal) * 100)}%`, transitionDelay: `${i * 120}ms` }} />
                </span>
                <span className="meta" style={{ color: "var(--muted)", fontSize: 13, minWidth: 74 }}>
                  {list.length} client{list.length === 1 ? "" : "s"}</span>
                <b style={{ minWidth: 76, textAlign: "right" }}>{money(val, sym)}</b>
              </div>
            );
          })}
        </section>

        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <section className="card panel" aria-label="Overdue invoices">
            <h2>Needs chasing</h2>
            <p className="hint">Overdue, oldest first. Deal with them here — no page-hopping.</p>
            {overdue.length === 0 && (
              <div className="empty small">
                <span className="hand">all clear — kettle on</span>
                Nothing overdue{snoozedCount ? ` (${snoozedCount} snoozed until Monday)` : ""}.
              </div>
            )}
            {[...overdue].sort((a, b) => a.due.localeCompare(b.due)).map((i) => (
              <div className="chase-row" key={i.id}>
                <div>
                  <b>{i.number} · {clientName(state, i.clientId)}</b>
                  <div className="meta">{i.description} — due {fmtDate(i.due)}</div>
                </div>
                <b style={{ color: "var(--bad)" }}>{money(i.amount, sym)}</b>
                <span className="chase-acts">
                  <button className="mini" onClick={() => markPaid(i.id)}>Mark paid</button>
                  <button className="mini" onClick={() => snooze(i.id)}>Snooze</button>
                </span>
              </div>
            ))}
            <Link href="/invoices" className="btn ghost small" style={{ marginTop: 14 }}>
              Open the ledger <span className="arr">→</span></Link>
          </section>

          <section className="card panel" aria-label="Coming up">
            <h2>Next deadlines</h2>
            <p className="hint">Across live projects, soonest first.</p>
            {[...state.tasks].filter((t) => t.status !== "Done")
              .sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5).map((t) => (
                <div className="list-row" key={t.id}>
                  <div><b>{t.title}</b>
                    <div className="meta">{projectName(state, t.projectId)} · {t.assignee} · due {fmtDate(t.due)}</div></div>
                  <StatusBadge status={t.priority} />
                </div>
              ))}
            <Link href="/projects" className="btn ghost small" style={{ marginTop: 14 }}>
              Open the board <span className="arr">→</span></Link>
          </section>
        </div>
      </div>

      <section className="card panel" aria-label="Recent activity">
        <h2>Studio notebook</h2>
        <p className="hint">Everything that has actually happened here — your own actions land at the top.</p>
        {state.activity.slice(0, 7).map((a) => (
          <div className="list-row" key={a.id}>
            <span><span className={`act-dot ${a.kind}`} aria-hidden="true" />{a.text}</span>
            <span className="meta">{a.when}</span>
          </div>
        ))}
      </section>
    </AppShell>
  );
}
