"use client";
import { useState, type FormEvent } from "react";
import AppShell from "@/components/AppShell";
import { toast } from "@/components/motion";
import { useStore } from "@/lib/store";
import { emailOk, initials, uid, type Member, type Role } from "@/lib/types";

const ROLES: Role[] = ["Owner", "Admin", "Project lead", "Designer", "Developer", "Finance"];
const ROLE_NOTES: Record<Role, string> = {
  Owner: "Full access, billing and workspace settings",
  Admin: "Clients, projects and team management",
  "Project lead": "Projects, tasks and client updates",
  Designer: "Projects and tasks",
  Developer: "Projects and tasks",
  Finance: "Invoices and revenue reporting",
};

export default function Team() {
  const { state, setState } = useStore();
  const [form, setForm] = useState({ name: "", email: "", role: "Developer" as Role });
  const [invited, setInvited] = useState("");
  const [errors, setErrors] = useState<Record<string,string>>({});
  const invite = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!form.name.trim()) errs.name = "A name, so the board can say who has what.";
    if (!emailOk(form.email)) errs.email = "That email looks off — check for a missing @ or domain.";
    if (state.members.some((m) => m.email.toLowerCase() === form.email.trim().toLowerCase()))
      errs.email = "That email is already in the workspace.";
    setErrors(errs);
    if (Object.keys(errs).length) { toast("A couple of fields need attention first"); return; }
    const member: Member = { id: uid(), name: form.name.trim(), email: form.email.trim(), role: form.role, workload: 0 };
    setState((s) => ({ ...s, members: [...s.members, member], activity: [{ id: uid(), text: `${member.name} joined as ${member.role}`, when: "Just now", kind: "system" as const }, ...s.activity] }));
    setInvited(`${form.name} added as ${form.role}. In production they would receive an email invite; in demo mode they appear below immediately.`);
    setForm({ name: "", email: "", role: "Developer" });
    setErrors({});
    toast(`${member.name} added as ${member.role}`);
  };
  const changeRole = (m: Member, role: Role) => {
    setState((s) => ({ ...s, members: s.members.map((x) => (x.id === m.id ? { ...x, role } : x)),
      activity: [{ id: uid(), text: `${m.name} is now ${role}`, when: "Just now", kind: "system" as const }, ...s.activity] }));
    toast(`${m.name} is now ${role}`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => ({ ...s, members: s.members.map((x) => (x.id === m.id ? { ...x, role: m.role } : x)) })),
    });
  };
  const removeMember = (m: Member) => {
    const idx = state.members.findIndex((x) => x.id === m.id);
    setState((s) => ({ ...s, members: s.members.filter((x) => x.id !== m.id),
      activity: [{ id: uid(), text: `${m.name} removed from the workspace`, when: "Just now", kind: "system" as const }, ...s.activity] }));
    toast(`${m.name} removed`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => { const members = [...s.members];
        members.splice(Math.min(idx, members.length), 0, m); return { ...s, members }; }),
    });
  };
  return (
    <AppShell title="Team & roles" sub={`${state.members.length} people in ${state.workspace.name}`}>
      <div className="cols">
        <section className="card panel" aria-label="Team members">
          <div className="panel-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop"
              alt="The studio planning together at a glass wall" />
          </div>
          <h2>Members</h2>
          <p className="hint">Booked capacity for the next two weeks. Freya is the one to protect — she is carrying Casa Almendra over Christmas.</p>
          {state.members.map((m, i) => (
            <div className="list-row" key={m.id}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>
                <span className={`avatar${i % 3 === 1 ? " alt" : i % 3 === 2 ? " alt2" : ""}`}>{initials(m.name)}</span>
                <div><b>{m.name}</b><div className="meta">{m.email}</div></div>
              </div>
              <div style={{ textAlign: "right", minWidth: 150 }}>
                {m.role === "Owner" ? <span className="badge b-teal">Owner</span> : (
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                    <select className="inline" value={m.role} aria-label={`Role for ${m.name}`}
                      onChange={(e) => changeRole(m, e.target.value as Role)}>
                      {ROLES.filter((r) => r !== "Owner").map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <button className="mini danger-mini" onClick={() => removeMember(m)} aria-label={`Remove ${m.name}`}>✕</button>
                  </span>
                )}
                <div className="meta" style={{ margin: "7px 0 5px" }}>{m.workload}% booked</div>
                <div className={`workload${m.workload >= 75 ? " hot" : ""}`} role="progressbar"
                  aria-valuenow={m.workload} aria-valuemin={0} aria-valuemax={100}
                  aria-label={`${m.name} workload`}>
                  <i style={{ width: `${m.workload}%`, transitionDelay: `${i * 110}ms` }} />
                </div>
              </div>
            </div>
          ))}
        </section>
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <section className="card panel" aria-label="Invite member">
            <h2>Invite a teammate</h2>
            <p className="hint">Demo mode adds them instantly — no email service needed.</p>
            {invited && <div className="notice" role="status">{invited}</div>}
            <form onSubmit={invite} noValidate>
              <div className="field"><label htmlFor="tn">Full name *</label><input id="tn" value={form.name} aria-invalid={!!errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Tomas Lindqvist" />{errors.name && <p className="field-error">{errors.name}</p>}</div>
              <div className="field"><label htmlFor="te">Work email *</label><input id="te" type="email" value={form.email} aria-invalid={!!errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="tomas@copperlinestudio.com" />{errors.email && <p className="field-error">{errors.email}</p>}</div>
              <div className="field"><label htmlFor="tr">Role</label><select id="tr" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
              <button className="btn" type="submit" style={{ width: "100%", justifyContent: "center" }}>Add to workspace <span className="arr">→</span></button>
            </form>
          </section>
          <section className="card panel" aria-label="What each role can do">
            <h2>What each role can do</h2>
            {ROLES.map((r) => <div className="list-row" key={r}><b>{r}</b><span className="meta" style={{ textAlign: "right" }}>{ROLE_NOTES[r]}</span></div>)}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
