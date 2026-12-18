"use client";
import { useState, type FormEvent } from "react";
import AppShell from "@/components/AppShell";
import { toast } from "@/components/motion";
import { useStore } from "@/lib/store";

export default function Settings() {
  const { state, setState, reset } = useStore();
  const [form, setForm] = useState(state.workspace);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const apply = (patch: Partial<typeof form>, message: string) => {
    const next = { ...form, ...patch };
    setForm(next);
    setState((s) => ({ ...s, workspace: next }));
    toast(message);
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string,string> = {};
    if (!form.name.trim()) errs.name = "The studio needs its name on invoices.";
    if (!/^[A-Za-z]{1,6}$/.test(form.invoicePrefix.trim())) errs.prefix = "1–6 letters, e.g. CL. Numbers get added after it.";
    setErrors(errs);
    if (Object.keys(errs).length) { toast("A couple of fields need attention first"); return; }
    setState((s) => ({ ...s, workspace: { ...form, name: form.name.trim(), invoicePrefix: form.invoicePrefix.toUpperCase() } }));
    setSaved(true);
    toast("Settings saved — currency and density apply everywhere straight away");
  };
  return (
    <AppShell title="Settings" sub="Workspace, invoicing and data mode">
      <div className="cols">
        <section className="card panel" aria-label="Workspace settings">
          <h2>Workspace</h2>
          <p className="hint">Name and prefix appear on invoices. Currency changes every figure in the workspace the moment you save.</p>
          {saved && <div className="notice" role="status">Settings saved in this browser.</div>}
          <form onSubmit={save} noValidate>
            <div className="field"><label htmlFor="wn">Workspace / agency name</label><input id="wn" value={form.name} aria-invalid={!!errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />{errors.name && <p className="field-error">{errors.name}</p>}</div>
            <div className="grid2">
              <div className="field"><label htmlFor="cur">Currency</label><select id="cur" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}><option>USD</option><option>EUR</option><option>GBP</option><option>PKR</option></select></div>
              <div className="field"><label htmlFor="pfx">Invoice prefix</label><input id="pfx" maxLength={6} value={form.invoicePrefix} aria-invalid={!!errors.prefix} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })} />{errors.prefix && <p className="field-error">{errors.prefix}</p>}</div>
              <div className="field"><label htmlFor="terms">Payment terms</label><select id="terms" value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })}><option>Due on receipt</option><option>Net 7</option><option>Net 14</option><option>Net 30</option></select></div>
            </div>
            <button className="btn" type="submit">Save settings <span className="arr">→</span></button>
          </form>
        </section>
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <section className="card panel" aria-label="Preferences">
            <h2>How the workspace feels</h2>
            <p className="hint">These apply immediately and stay saved in this browser.</p>
            <div className="pref-row">
              <div><b>Compact density</b><span>Tighter rows and cards, more on screen.</span></div>
              <button type="button" role="switch" aria-checked={form.density === "compact"}
                className={`switch${form.density === "compact" ? " on" : ""}`}
                onClick={() => apply({ density: form.density === "compact" ? "comfortable" : "compact" },
                  form.density === "compact" ? "Comfortable spacing restored" : "Compact density on — mind the elbows")}>
                <i />
              </button>
            </div>
            <div className="pref-row">
              <div><b>Overdue reminders</b><span>Show overdue invoices in the bell panel.</span></div>
              <button type="button" role="switch" aria-checked={form.reminders}
                className={`switch${form.reminders ? " on" : ""}`}
                onClick={() => apply({ reminders: !form.reminders },
                  form.reminders ? "Overdue reminders off — Daniel gets a quiet week" : "Overdue reminders back on")}>
                <i />
              </button>
            </div>
            <div className="pref-row">
              <div><b>Handwritten notes</b><span>The pencil-margin reminders on cards and in the sidebar.</span></div>
              <button type="button" role="switch" aria-checked={form.handNotes}
                className={`switch${form.handNotes ? " on" : ""}`}
                onClick={() => apply({ handNotes: !form.handNotes },
                  form.handNotes ? "Handwritten notes hidden" : "Handwritten notes back in the margins")}>
                <i />
              </button>
            </div>
          </section>
          <section className="card panel" aria-label="Data mode">
            <div className="panel-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop"
                alt="Laptop and coffee on a studio desk" />
            </div>
            <h2>Data mode: demo</h2>
            <p className="hint" style={{ marginBottom: 10 }}>You are using the seeded demo workspace. Changes save to this browser only (localStorage), so the free live deploy works with zero accounts or keys.</p>
            <p className="hint">Production mode uses the included PostgreSQL schema (<code>db/schema.sql</code>) on a free Neon or Supabase database — see the README for the exact free steps. The Node.js API routes (<code>/api/analytics</code>, <code>/api/invoices</code>) and the optional Python FastAPI service mirror the same data model.</p>
          </section>
          <section className="card panel" aria-label="Reset demo">
            <h2>Reset demo data</h2>
            <p className="hint">Restore Copperline Studio to its original seeded clients, projects and invoices — Ruth, Daniel, Marta and all.</p>
            <button className="btn ghost" onClick={() => { reset(); setForm({ name: "Copperline Studio", currency: "USD", invoicePrefix: "CL", paymentTerms: "Net 14", density: "comfortable", reminders: true, handNotes: true }); setSaved(false); toast("Demo reset — Copperline, Thursday 17 December, as it was"); }}>Reset to seeded data</button>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
