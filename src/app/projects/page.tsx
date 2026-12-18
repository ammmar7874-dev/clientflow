"use client";
import { useState, type FormEvent } from "react";
import AppShell, { StatusBadge } from "@/components/AppShell";
import { toast } from "@/components/motion";
import { clientName, projectName, useStore } from "@/lib/store";
import { currencySymbol, fmtDate, money, uid, type Project, type ProjectStatus, type Task, type TaskStatus } from "@/lib/types";

const TASK_COLS: TaskStatus[] = ["To do", "Doing", "Review", "Done"];

export default function Projects() {
  const { state, setState } = useStore();
  const sym = currencySymbol(state.workspace.currency);
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>("All");
  const [perrors, setPerrors] = useState<Record<string,string>>({});
  const [terrors, setTerrors] = useState<Record<string,string>>({});
  const [addingProject, setAddingProject] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [pf, setPf] = useState({ name: "", clientId: "", budget: "", due: "2027-02-15" });
  const [tf, setTf] = useState({ title: "", projectId: "", assignee: "Ammar Amjad", due: "2026-12-23", priority: "Medium" as Task["priority"] });
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<TaskStatus | null>(null);

  const moveTaskTo = (id: string, status: TaskStatus) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t || t.status === status) return;
    const prev = t.status;
    setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, status } : x)),
      activity: [{ id: uid(), text: status === "Done" ? `Task done: ${t.title}` : `Task “${t.title}” moved to ${status}`, when: "Just now", kind: "task" as const }, ...s.activity] }));
    toast(status === "Done" ? `Done: ${t.title}` : `“${t.title}” → ${status}`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, status: prev } : x)) })),
    });
  };
  const moveTask = (id: string, dir: 1 | -1) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    moveTaskTo(id, TASK_COLS[Math.min(3, Math.max(0, TASK_COLS.indexOf(t.status) + dir))]);
  };
  const bump = (id: string, delta: number) => {
    const p = state.projects.find((x) => x.id === id);
    if (!p) return;
    const progress = Math.min(100, Math.max(0, p.progress + delta));
    setState((s) => ({
      ...s, projects: s.projects.map((x) => x.id === id
        ? { ...x, progress, status: progress === 100 ? "Delivered" as const : x.status === "Delivered" ? "In progress" as const : x.status }
        : x),
    }));
    toast(progress === 100 ? `Delivered: ${p.name} 🎉` : `${p.name} is now ${progress}% complete`);
  };

  const addProject = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!pf.name.trim()) errs.name = "Give it a name people will recognise in a stand-up.";
    if (!pf.clientId) errs.clientId = "Whose project is this?";
    if (pf.budget && Number(pf.budget) < 0) errs.budget = "Budget cannot be negative.";
    if (!pf.due) errs.due = "A deadline, even a hopeful one.";
    setPerrors(errs);
    if (Object.keys(errs).length) { toast("A couple of fields need attention first"); return; }
    const project: Project = { id: uid(), name: pf.name.trim(), clientId: pf.clientId, status: "Discovery", progress: 0, due: pf.due, budget: Number(pf.budget) || 0, lead: "Ammar Amjad", nextStep: "Kickoff call to book" };
    setState((s) => ({ ...s, projects: [project, ...s.projects], activity: [{ id: uid(), text: `Project created: ${project.name}`, when: "Just now", kind: "project" }, ...s.activity] }));
    setAddingProject(false); setPf({ name: "", clientId: "", budget: "", due: "2027-02-15" });
    toast(`Project created: ${project.name}`);
  };
  const addTask = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!tf.title.trim()) errs.title = "What actually needs doing?";
    if (!tf.projectId) errs.projectId = "Which project does this belong to?";
    if (!tf.due) errs.due = "When is it due?";
    setTerrors(errs);
    if (Object.keys(errs).length) { toast("A couple of fields need attention first"); return; }
    const task: Task = { id: uid(), title: tf.title.trim(), projectId: tf.projectId, status: "To do", due: tf.due, assignee: tf.assignee, priority: tf.priority };
    setState((s) => ({ ...s, tasks: [task, ...s.tasks], activity: [{ id: uid(), text: `Task added: ${task.title}`, when: "Just now", kind: "task" }, ...s.activity] }));
    setAddingTask(false); setTf({ title: "", projectId: "", assignee: "Ammar Amjad", due: "2026-12-23", priority: "Medium" });
    toast(`Task added: ${task.title}`);
  };

  const removeProject = (proj: Project) => {
    const idx = state.projects.findIndex((x) => x.id === proj.id);
    const itsTasks = state.tasks.filter((t) => t.projectId === proj.id);
    setState((s) => ({ ...s, projects: s.projects.filter((x) => x.id !== proj.id),
      tasks: s.tasks.filter((t) => t.projectId !== proj.id),
      activity: [{ id: uid(), text: `Project removed: ${proj.name}`, when: "Just now", kind: "project" as const }, ...s.activity] }));
    toast(`${proj.name} removed${itsTasks.length ? ` with its ${itsTasks.length} tasks` : ""}`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => { const projects = [...s.projects];
        projects.splice(Math.min(idx, projects.length), 0, proj);
        return { ...s, projects, tasks: [...itsTasks, ...s.tasks] }; }),
    });
  };
  const removeTask = (task: Task) => {
    const idx = state.tasks.findIndex((x) => x.id === task.id);
    setState((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== task.id) }));
    toast(`Task removed: ${task.title}`, {
      actionLabel: "Undo",
      onAction: () => setState((s) => { const tasks = [...s.tasks];
        tasks.splice(Math.min(idx, tasks.length), 0, task); return { ...s, tasks }; }),
    });
  };
  const visibleProjects = state.projects.filter((p) => statusFilter === "All" || p.status === statusFilter);

  return (
    <AppShell title="Projects & tasks" sub="Delivery board for every live engagement" action={
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn ghost" onClick={() => setAddingTask(true)}>+ Add task</button>
        <button className="btn" onClick={() => setAddingProject(true)}>+ New project</button>
      </div>}>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter projects by status">
          {([ "All", "Discovery", "In progress", "Review", "Delivered" ] as const).map((s) => (
            <button key={s} className={`chip${statusFilter === s ? " on" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>
          ))}
        </div>
        <span className="meta" style={{ color: "var(--muted)", fontSize: 14 }}>
          {visibleProjects.length} of {state.projects.length} projects
        </span>
      </div>
      {visibleProjects.length === 0 && (
        <div className="card empty" style={{ marginBottom: 30 }}>
          <span className="hand">nothing in this pile</span>
          No {statusFilter.toLowerCase()} projects right now.
        </div>
      )}
      <section className="cards stagger" aria-label="Projects" style={{ marginBottom: 30 }}>
        {visibleProjects.map((p) => (
          <article className="card pcard" key={p.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "start" }}>
              <h3>{p.name}</h3><StatusBadge status={p.status} />
            </div>
            <p className="meta">{clientName(state, p.clientId)} · Lead: {p.lead}</p>
            <p className="meta" style={{ marginBottom: 12 }}>Budget <b style={{ color: "var(--ink)" }}>{money(p.budget, sym)}</b> · Due {fmtDate(p.due)}</p>
            <p className="meta next-step">Next: {p.nextStep}</p>
            <div className="progress" role="progressbar" aria-valuenow={p.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${p.name} progress`}><i style={{ width: `${p.progress}%` }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
              <span className="meta">{p.progress}% complete · {state.tasks.filter((t) => t.projectId === p.id && t.status !== "Done").length} open tasks</span>
              <span style={{ display: "flex", gap: 6 }}>
                <button className="mini" onClick={() => bump(p.id, -10)} aria-label={`Reduce ${p.name} progress`}>−10%</button>
                <button className="mini" onClick={() => bump(p.id, 10)} aria-label={`Increase ${p.name} progress`}>+10%</button>
                <button className="mini danger-mini" onClick={() => removeProject(p)} aria-label={`Remove ${p.name}`}>Remove</button>
              </span>
            </div>
          </article>
        ))}
      </section>

      <h2 className="serif" style={{ fontSize: 30, marginBottom: 6 }}>Task board</h2>
      <p style={{ color: "var(--muted)", marginBottom: 16 }}>Drag cards between columns — or use the buttons on your phone. Changes save in your browser (demo mode).</p>
      <div className="kanban kanban-4" aria-label="Task board">
        {TASK_COLS.map((col) => {
          const list = state.tasks.filter((t) => t.status === col);
          return (
            <section className={`kcol${overCol === col && dragId ? " drag-over" : ""}`} key={col}
              onDragOver={(e) => { e.preventDefault(); setOverCol(col); }}
              onDragLeave={() => setOverCol((o) => (o === col ? null : o))}
              onDrop={(e) => { e.preventDefault(); if (dragId) moveTaskTo(dragId, col); setDragId(null); setOverCol(null); }}>
              <h3>{col} <span>{list.length}</span></h3>
              {list.map((t, ti) => (
                <article className={`kcard${dragId === t.id ? " dragging" : ""}`} key={t.id} draggable
                  style={{ animation: `rise .6s var(--ease) ${ti * 70}ms both` }}
                  onDragStart={() => setDragId(t.id)} onDragEnd={() => { setDragId(null); setOverCol(null); }}>
                  <b>{t.title}</b>
                  <div className="meta">{projectName(state, t.projectId)}</div>
                  <div className="meta">{t.assignee} · Due {fmtDate(t.due)}</div>
                  <div style={{ marginTop: 8 }}><StatusBadge status={t.priority} /></div>
                  <div className="acts">
                    <button className="mini" onClick={() => moveTask(t.id, -1)} disabled={col === "To do"} aria-label={`Move ${t.title} back`}>← Back</button>
                    <button className="mini" onClick={() => moveTask(t.id, 1)} disabled={col === "Done"} aria-label={`Move ${t.title} forward`}>Forward →</button>
                    <button className="mini danger-mini" onClick={() => removeTask(t)} aria-label={`Remove task ${t.title}`}>✕</button>
                  </div>
                </article>
              ))}
              {list.length === 0 && <p style={{ color: "var(--muted)", fontSize: 14 }}>Nothing here — drag something over, or enjoy the quiet.</p>}
            </section>
          );
        })}
      </div>

      {addingProject && (
        <div className="modal-bg" onClick={() => setAddingProject(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="New project">
            <h2>New project</h2>
            <form onSubmit={addProject} noValidate>
              <div className="field"><label htmlFor="pn">Project name *</label><input id="pn" value={pf.name} aria-invalid={!!perrors.name} onChange={(e) => setPf({ ...pf, name: e.target.value })} placeholder="e.g. Marigold Bakery online ordering" />{perrors.name && <p className="field-error">{perrors.name}</p>}</div>
              <div className="grid2">
                <div className="field"><label htmlFor="pc">Client *</label><select id="pc" value={pf.clientId} aria-invalid={!!perrors.clientId} onChange={(e) => setPf({ ...pf, clientId: e.target.value })}><option value="">Whose is it…</option>{state.clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}</select>{perrors.clientId && <p className="field-error">{perrors.clientId}</p>}</div>
                <div className="field"><label htmlFor="pb">Budget</label><input id="pb" type="number" min="0" value={pf.budget} onChange={(e) => setPf({ ...pf, budget: e.target.value })} placeholder="e.g. 12480" /></div>
                <div className="field"><label htmlFor="pd">Due date</label><input id="pd" type="date" value={pf.due} onChange={(e) => setPf({ ...pf, due: e.target.value })} /></div>
              </div>
              <div className="form-acts"><button type="button" className="btn ghost" onClick={() => setAddingProject(false)}>Cancel</button><button className="btn" type="submit">Create project</button></div>
            </form>
          </div>
        </div>
      )}
      {addingTask && (
        <div className="modal-bg" onClick={() => setAddingTask(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Add task">
            <h2>Add a task</h2>
            <form onSubmit={addTask} noValidate>
              <div className="field"><label htmlFor="tt">Task *</label><input id="tt" value={tf.title} aria-invalid={!!terrors.title} onChange={(e) => setTf({ ...tf, title: e.target.value })} placeholder="e.g. Homepage hero copy — final pass" />{terrors.title && <p className="field-error">{terrors.title}</p>}</div>
              <div className="grid2">
                <div className="field"><label htmlFor="tp">Project *</label><select id="tp" value={tf.projectId} aria-invalid={!!terrors.projectId} onChange={(e) => setTf({ ...tf, projectId: e.target.value })}><option value="">Which project…</option>{state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>{terrors.projectId && <p className="field-error">{terrors.projectId}</p>}</div>
                <div className="field"><label htmlFor="ta">Assignee</label><select id="ta" value={tf.assignee} onChange={(e) => setTf({ ...tf, assignee: e.target.value })}>{state.members.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                <div className="field"><label htmlFor="td">Due date</label><input id="td" type="date" value={tf.due} onChange={(e) => setTf({ ...tf, due: e.target.value })} /></div>
                <div className="field"><label htmlFor="tpr">Priority</label><select id="tpr" value={tf.priority} onChange={(e) => setTf({ ...tf, priority: e.target.value as Task["priority"] })}><option>Low</option><option>Medium</option><option>High</option></select></div>
              </div>
              <div className="form-acts"><button type="button" className="btn ghost" onClick={() => setAddingTask(false)}>Cancel</button><button className="btn" type="submit">Add task</button></div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
