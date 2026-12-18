"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "@/components/motion";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === "demo@clientflow.app" && password === "demo1234") {
      localStorage.setItem("clientflow-session", email.trim().toLowerCase());
      toast("Welcome back to Copperline");
      router.push("/dashboard");
    } else setError("That email and password do not match the demo account below.");
  };
  return (
    <main className="auth">
      <div className="auth-photo" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1400&auto=format&fit=crop"
          alt="" />
        <div className="cap">
          <h2>Thursday at Copperline. Ruth has paid, Daniel has not, and <em>both</em> facts are on one screen.</h2>
          <p>Ten clients, six live projects, two invoices to chase — and one screen that knows all of it.</p>
        </div>
      </div>
      <div className="auth-side">
        <div className="auth-card">
          <Link href="/" className="logo"><span className="logo-mark">C</span> ClientFlow</Link>
          <h1>Sign in to your <em>workspace</em></h1>
          <p className="sub">Use the seeded demo account — it opens Copperline Studio, a six-person agency in Leeds, mid-December, with real-shaped clients and two invoices still out.</p>
          <div className="demo-box">
            <b>Demo account</b><br />
            Email: <code>demo@clientflow.app</code><br />
            Password: <code>demo1234</code><br />
            <button type="button" className="mini" style={{ marginTop: 12 }}
              onClick={() => { setEmail("demo@clientflow.app"); setPassword("demo1234"); setError(""); }}>
              Fill demo account
            </button>
          </div>
          {error && <div className="error" role="alert">{error}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="email">Work email</label>
              <input id="email" type="email" autoComplete="email" required value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@studio.com" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="current-password" required value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <button className="btn" style={{ width: "100%", justifyContent: "center" }} type="submit">
              Sign in <span className="arr">→</span>
            </button>
          </form>
          <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 20 }}>
            Demo mode: no account is created and nothing leaves your browser.{" "}
            <Link href="/" className="link-arrow">Back to site <span className="arr">→</span></Link>
          </p>
        </div>
      </div>
    </main>
  );
}
