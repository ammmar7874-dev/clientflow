"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clientName, projectName, useStore } from "@/lib/store";
import { toast } from "@/components/motion";
import { currencySymbol, downloadCsv, fmtDate, money } from "@/lib/types";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "◧" },
  { href: "/clients", label: "Clients", icon: "◎" },
  { href: "/projects", label: "Projects", icon: "▦" },
  { href: "/invoices", label: "Invoices", icon: "▤" },
  { href: "/team", label: "Team", icon: "◉" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

interface Hit { id: string; group: string; title: string; sub: string; href: string; run?: () => void; }

export default function AppShell({ title, sub, action, children }: {
  title: string; sub: string; action?: ReactNode; children: ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const { state } = useStore();
  const sym = currencySymbol(state.workspace.currency);
  const [palette, setPalette] = useState(false);
  const [bell, setBell] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);

  useEffect(() => { if (!localStorage.getItem("clientflow-session")) router.replace("/login"); }, [router]);
  useEffect(() => {
    try { setReadIds(JSON.parse(localStorage.getItem("clientflow-read") ?? "[]") as string[]); } catch { /* fresh */ }
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const signOut = () => {
    localStorage.removeItem("clientflow-session");
    toast("Signed out — the studio will keep");
    router.push("/");
  };

  /* Notifications are derived from the real data, never invented. */
  const notes = useMemo(() => {
    const out: { id: string; text: string; sub: string; href: string }[] = [];
    if (state.workspace.reminders) {
      state.invoices.filter((i) => i.status === "Overdue" && !state.snoozed.includes(i.id)).forEach((i) =>
        out.push({ id: `inv-${i.id}`, text: `${i.number} is overdue — ${money(i.amount, sym)} from ${clientName(state, i.clientId)}`, sub: `Due ${fmtDate(i.due)}`, href: "/invoices" }));
    }
    state.tasks.filter((t) => t.status !== "Done" && t.due <= "2026-12-20").forEach((t) =>
      out.push({ id: `task-${t.id}`, text: `“${t.title}” is due ${fmtDate(t.due)}`, sub: `${projectName(state, t.projectId)} · ${t.assignee}`, href: "/projects" }));
    state.clients.filter((c) => c.stage === "Proposal").forEach((c) =>
      out.push({ id: `prop-${c.id}`, text: `${c.company} still has your proposal`, sub: `${money(c.value, sym)} · last touch ${c.lastTouch}`, href: "/clients" }));
    state.invoices.filter((i) => i.status === "Draft").forEach((i) =>
      out.push({ id: `draft-${i.id}`, text: `${i.number} is still a draft (${money(i.amount, sym)})`, sub: clientName(state, i.clientId), href: "/invoices" }));
    return out;
  }, [state, sym]);
  const unread = notes.filter((n) => !readIds.includes(n.id)).length;
  const markAllRead = () => {
    const ids = notes.map((n) => n.id);
    setReadIds(ids);
    try { localStorage.setItem("clientflow-read", JSON.stringify(ids)); } catch { /* ignore */ }
    toast("All caught up — nothing left nagging");
  };

  const exportClients = () => {
    downloadCsv("copperline-clients.csv",
      ["Company", "Contact", "Email", "Industry", "Stage", "Value", "Location", "Client since", "Last touch", "Tags", "Note"],
      state.clients.map((c) => [c.company, c.contact, c.email, c.industry, c.stage, c.value, c.location, c.since, c.lastTouch, c.tags.join("; "), c.note]));
    toast(`Exported ${state.clients.length} clients to CSV`);
  };

  return (
    <div className="shell" data-density={state.workspace.density}>
      <aside className="sidebar">
        <Link href="/" className="logo"><span className="logo-mark">C</span> ClientFlow</Link>
        <div className="ws"><b>{state.workspace.name}</b><span>Agency workspace · Demo data</span></div>
        <button type="button" className="cmdk-btn" onClick={() => setPalette(true)} aria-label="Search everything (Command K)">
          <span>⌕&nbsp; Search clients, invoices…</span><kbd>⌘K</kbd>
        </button>
        <nav aria-label="Workspace">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`side-link${path === n.href ? " active" : ""}`}
              aria-current={path === n.href ? "page" : undefined}>
              <span className="ic" aria-hidden="true">{n.icon}</span> {n.label}
              {n.href === "/invoices" && state.invoices.some((i) => i.status === "Overdue") && (
                <span className="nav-dot" aria-label="overdue invoices need attention" />
              )}
            </Link>
          ))}
        </nav>
        <div className="side-foot">
          <div className="me">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
              alt="Signed-in user portrait" />
            <div><b>Ammar Amjad</b>Owner</div>
            <button type="button" className="bell" onClick={() => setBell((v) => !v)}
              aria-label={`Notifications, ${unread} unread`} aria-expanded={bell}>
              🔔{unread > 0 && <span className="bell-count">{unread}</span>}
            </button>
          </div>
          <a href="#" onClick={(e) => { e.preventDefault(); signOut(); }}>Sign out</a>
          {" · "}
          <Link href="/">View site</Link>
          {state.workspace.handNotes && <p className="hand side-hand">retainer day is the 1st — Ruth first, always</p>}
        </div>
      </aside>
      <div>
        <div className="mobile-top">
          <Link href="/" className="logo"><span className="logo-mark">C</span> ClientFlow</Link>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="mini" onClick={() => setPalette(true)} aria-label="Search everything">⌕ Search</button>
            <button type="button" className="bell light" onClick={() => setBell((v) => !v)}
              aria-label={`Notifications, ${unread} unread`} aria-expanded={bell}>
              🔔{unread > 0 && <span className="bell-count">{unread}</span>}
            </button>
            <button className="mini" onClick={signOut}>Sign out</button>
          </span>
        </div>
        <main className="main">
          <div className="page-head" key={`head-${path}`}>
            <div><h1>{title}</h1><p>{sub}</p></div>
            {action}
          </div>
          <div className="page-anim" key={path}>{children}</div>
        </main>
      </div>
      <nav className="bottomnav" aria-label="Workspace">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={path === n.href ? "active" : ""}
            aria-current={path === n.href ? "page" : undefined}>{n.label}</Link>
        ))}
      </nav>

      {bell && (
        <div className="notif-wrap">
          <div className="notif" role="dialog" aria-label="Notifications">
            <div className="notif-head">
              <b>Needs your eye</b>
              <span style={{ display: "flex", gap: 8 }}>
                {unread > 0 && <button className="mini" onClick={markAllRead}>Mark all read</button>}
                <button className="mini" onClick={() => setBell(false)} aria-label="Close notifications">✕</button>
              </span>
            </div>
            {notes.length === 0 && <p className="meta" style={{ padding: "10px 4px" }}>Nothing overdue, nothing due. Put the kettle on.</p>}
            {notes.map((n) => (
              <button key={n.id} type="button" className={`notif-row${readIds.includes(n.id) ? " read" : ""}`}
                onClick={() => { setBell(false); router.push(n.href); }}>
                <span>{n.text}<small>{n.sub}</small></span>
                {!readIds.includes(n.id) && <i aria-hidden="true" />}
              </button>
            ))}
            {!state.workspace.reminders && (
              <p className="meta" style={{ padding: "8px 4px 2px" }}>Overdue reminders are off in Settings, so they are not listed here.</p>
            )}
          </div>
        </div>
      )}

      {palette && (
        <Palette
          onClose={() => setPalette(false)}
          go={(href) => { setPalette(false); router.push(href); }}
          exportClients={exportClients}
        />
      )}
    </div>
  );
}

function Palette({ onClose, go, exportClients }: {
  onClose: () => void; go: (href: string) => void; exportClients: () => void;
}) {
  const { state } = useStore();
  const sym = currencySymbol(state.workspace.currency);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const hits = useMemo<Hit[]>(() => {
    const needle = q.trim().toLowerCase();
    const all: Hit[] = [
      ...state.clients.map((c) => ({ id: `c-${c.id}`, group: "Clients", title: c.company, sub: `${c.contact} · ${c.stage} · ${money(c.value, sym)}`, href: "/clients" })),
      ...state.projects.map((p) => ({ id: `p-${p.id}`, group: "Projects", title: p.name, sub: `${clientName(state, p.clientId)} · ${p.progress}% · due ${fmtDate(p.due)}`, href: "/projects" })),
      ...state.invoices.map((i) => ({ id: `i-${i.id}`, group: "Invoices", title: `${i.number} — ${clientName(state, i.clientId)}`, sub: `${money(i.amount, sym)} · ${i.status} · due ${fmtDate(i.due)}`, href: "/invoices" })),
      ...state.tasks.map((t) => ({ id: `t-${t.id}`, group: "Tasks", title: t.title, sub: `${t.assignee} · ${t.status} · due ${fmtDate(t.due)}`, href: "/projects" })),
      ...state.members.map((m) => ({ id: `m-${m.id}`, group: "Team", title: m.name, sub: `${m.role} · ${m.email}`, href: "/team" })),
      { id: "act-invoice", group: "Actions", title: "Create an invoice", sub: "Opens the invoices page", href: "/invoices" },
      { id: "act-client", group: "Actions", title: "Add a client", sub: "Opens the clients page", href: "/clients" },
      { id: "act-export", group: "Actions", title: "Export clients to CSV", sub: "Downloads straight away", href: "", run: exportClients },
      { id: "act-settings", group: "Actions", title: "Workspace settings", sub: "Currency, density, reminders", href: "/settings" },
    ];
    if (!needle) return all.slice(0, 9);
    return all.filter((h) => `${h.title} ${h.sub} ${h.group}`.toLowerCase().includes(needle)).slice(0, 12);
  }, [q, state, sym, exportClients]);

  useEffect(() => { setSel(0); }, [q]);
  const choose = (h: Hit) => { if (h.run) { h.run(); onClose(); } else go(h.href); };

  return (
    <div className="palette-bg" onClick={onClose}>
      <div className="palette" role="dialog" aria-label="Search everything" onClick={(e) => e.stopPropagation()}>
        <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search clients, projects, invoices, people…"
          aria-label="Search everything"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            if (e.key === "Enter" && hits[sel]) choose(hits[sel]);
            if (e.key === "Escape") onClose();
          }} />
        <div className="palette-list" role="listbox" aria-label="Results">
          {hits.length === 0 && <p className="palette-empty">Nothing matches “{q}”. Try a company, a person, or an invoice number.</p>}
          {hits.map((h, i) => (
            <button key={h.id} type="button" role="option" aria-selected={i === sel}
              className={`palette-row${i === sel ? " sel" : ""}`}
              onMouseEnter={() => setSel(i)} onClick={() => choose(h)}>
              <span className="palette-group">{h.group}</span>
              <span className="palette-main"><b>{h.title}</b><small>{h.sub}</small></span>
              <span className="arr" aria-hidden="true">→</span>
            </button>
          ))}
        </div>
        <p className="palette-foot">↑ ↓ to move · Enter to open · Esc to close</p>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Paid: "b-green", Active: "b-green", Retainer: "b-teal", Delivered: "b-green", Done: "b-green",
    Sent: "b-blue", "In progress": "b-blue", Doing: "b-blue", Qualified: "b-blue",
    Overdue: "b-red", High: "b-red", Proposal: "b-amber", Review: "b-amber", Medium: "b-amber",
    Lead: "b-grey", Draft: "b-grey", Discovery: "b-grey", "To do": "b-grey", Low: "b-grey",
  };
  return <span className={`badge ${map[status] ?? "b-grey"}`}>{status}</span>;
}
