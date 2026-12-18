import { NextResponse } from "next/server";
export function GET() {
  return NextResponse.json({ ok: true, service: "clientflow-web", mode: process.env.DATABASE_URL ? "postgres-configured" : "demo-seeded", time: new Date().toISOString() });
}
