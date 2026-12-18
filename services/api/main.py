"""ClientFlow analytics/invoice API (Python + FastAPI).

Optional companion service mirroring the Next.js Node.js API routes
(/api/analytics, /api/invoices) over the same PostgreSQL data model
(db/schema.sql). The free live demo does NOT depend on this service.

Run locally (free):
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000
Then open http://127.0.0.1:8000/docs
"""

from datetime import date
from typing import Optional

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="ClientFlow API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Seeded demo data (mirrors src/lib/seed.ts). In production these rows
# come from PostgreSQL via DATABASE_URL (Neon/Supabase free tier).
INVOICES = [
    {"number": "CL-1042", "client": "Casa Almendra", "amount": 8905, "status": "Sent", "due": "2026-12-22"},
    {"number": "CL-1041", "client": "Ridgeway Physiotherapy", "amount": 6275, "status": "Overdue", "due": "2026-12-08"},
    {"number": "CL-1040", "client": "Pemberton & Voss Solicitors", "amount": 3479, "status": "Paid", "due": "2026-12-15"},
    {"number": "CL-1039", "client": "Willowmere Veterinary", "amount": 1742, "status": "Paid", "due": "2026-12-15"},
    {"number": "CL-1043", "client": "Baltic Freight Lines", "amount": 2380, "status": "Draft", "due": "2026-12-30"},
]
MONTHLY_REVENUE = [
    {"month": "Jan", "amount": 14820}, {"month": "Feb", "amount": 16240},
    {"month": "Mar", "amount": 15610}, {"month": "Apr", "amount": 19375},
    {"month": "May", "amount": 18940}, {"month": "Jun", "amount": 21260},
    {"month": "Jul", "amount": 17845}, {"month": "Aug", "amount": 20910},
    {"month": "Sep", "amount": 19320}, {"month": "Oct", "amount": 24175},
    {"month": "Nov", "amount": 26840}, {"month": "Dec", "amount": 23964},
]


class InvoiceIn(BaseModel):
    client: str
    description: str
    amount: float = Field(gt=0)
    due: date


@app.get("/health")
def health() -> dict:
    return {"ok": True, "service": "clientflow-fastapi", "mode": "demo-seeded"}


@app.get("/analytics/summary")
def analytics_summary() -> dict:
    by_status = {
        s.lower(): sum(i["amount"] for i in INVOICES if i["status"] == s)
        for s in ("Paid", "Sent", "Overdue", "Draft")
    }
    return {"workspace": "Copperline Studio", "invoices": by_status,
            "monthly_revenue": MONTHLY_REVENUE}


@app.get("/invoices")
def list_invoices(status: Optional[str] = Query(default=None)) -> dict:
    rows = [i for i in INVOICES if not status or i["status"].lower() == status.lower()]
    return {"count": len(rows), "total": sum(i["amount"] for i in rows), "invoices": rows}


@app.post("/invoices", status_code=201)
def create_invoice(payload: InvoiceIn) -> dict:
    number = f"CL-{1044 + len(INVOICES) - 5}"
    invoice = {"number": number, "client": payload.client,
               "description": payload.description, "amount": payload.amount,
               "status": "Draft", "due": payload.due.isoformat()}
    INVOICES.insert(0, invoice)
    return invoice
