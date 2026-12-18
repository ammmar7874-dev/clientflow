import Link from "next/link";
import { Counter, Kinetic, Reveal } from "@/components/motion";

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;

/* ClientFlow's front page is not a hero + feature grid. It is the
   Thursday-morning brief of one fictional studio, Copperline in Leeds:
   dateline, overnight news, the ledger, one client's story, the week
   as a timetable, and a rate card instead of pricing cards. */

const LEDGER = [
  { n: "CL-1042", who: "Casa Almendra", what: "Booking site, milestone 3 of 4", amt: "$8,905", status: "Sent", cls: "b-blue", due: "due 22 Dec" },
  { n: "CL-1041", who: "Ridgeway Physiotherapy", what: "Booking app, sprint 6", amt: "$6,275", status: "Overdue", cls: "b-red", due: "was due 8 Dec" },
  { n: "CL-1040", who: "Pemberton & Voss", what: "December retainer — insights & support", amt: "$3,479", status: "Paid", cls: "b-green", due: "paid 12 Dec" },
  { n: "CL-1039", who: "Willowmere Veterinary", what: "December retainer — 3 clinic sites", amt: "$1,742", status: "Paid", cls: "b-green", due: "paid 12 Dec" },
  { n: "CL-1034", who: "Petals by Wren", what: "Autumn brand refresh", amt: "$2,040", status: "Overdue", cls: "b-red", due: "was due 20 Nov" },
  { n: "CL-1043", who: "Baltic Freight Lines", what: "Discovery workshop, 2 days in Gdańsk", amt: "$2,380", status: "Draft", cls: "b-grey", due: "send Friday" },
];

const WEEK = [
  { day: "Mon 14", items: ["Baltic scope doc — first draft", "Wren: Valentine's list agreed"], tone: "" },
  { day: "Tue 15", items: ["Atelier Brume intro call, 12:19", "Bouquet photos uploaded ✓"], tone: "alt" },
  { day: "Wed 16", items: ["CL-1043 drafted (Gdańsk expenses?)", "Marta: ES copy with her now"], tone: "" },
  { day: "Thu 17", items: ["You are here", "Timetable timezones — Jonah, review"], tone: "today" },
  { day: "Fri 18", items: ["Invoicing hour, 4 pm. No exceptions.", "Holloway Tax decision expected"], tone: "alt" },
];

export default function Home() {
  return (
    <>
      <header className="topnav">
        <div className="wrap">
          <Link href="/" className="logo"><span className="logo-mark">C</span> ClientFlow</Link>
          <nav className="navlinks" aria-label="Site">
            <a href="#brief">The brief</a><a href="#ledger">The ledger</a>
            <a href="#story">One client</a><a href="#week">The week</a><a href="#rates">Rate card</a>
          </nav>
          <div className="nav-cta">
            <Link href="/login" className="btn ghost small">Sign in</Link>
            <Link href="/login" className="btn small">Open the demo <span className="arr">→</span></Link>
          </div>
        </div>
      </header>

      <main>
        {/* ---------- the morning brief ---------- */}
        <section className="brief wrap" id="brief">
          <p className="dateline">
            <span>Thursday, 17 December 2026</span>
            <span className="dateline-dot" aria-hidden="true">✳</span>
            <span>Copperline Studio, Leeds — six people, ten clients</span>
            <span className="dateline-dot" aria-hidden="true">✳</span>
            <span>Issue № 214</span>
          </p>
          <div className="brief-grid">
            <div>
              <h1>
                <Kinetic text="The retainer lands Friday." />{" "}
                <Kinetic text="The overdue invoice *doesn't* have to ruin Thursday." baseDelay={420} />
              </h1>
              <p className="lead">
                ClientFlow is the workspace small agencies actually open with their coffee:
                who owes what, which project slips first, and the one client who needs a
                phone call before the weekend. No pipeline theatre — just the studio,
                written down properly.
              </p>
              <div className="hero-cta">
                <Link href="/login" className="btn">Step into Copperline <span className="arr">→</span></Link>
                <a href="#ledger" className="btn ghost">Read the ledger</a>
              </div>
              <p className="hero-note">Demo account is on the sign-in page. Nothing to install, nothing to pay.</p>
            </div>
            <figure className="brief-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img("1497366216548-37526070297c")} alt="Sunlit studio office in the morning, desks and plants" />
              <figcaption>
                Copperline, 8:47 am. Freya is on the Casa Almendra copy;
                the kettle has been on twice.
              </figcaption>
              <span className="hand brief-hand">pipeline $253,255 — counted, not guessed</span>
            </figure>
          </div>

          <Reveal>
            <div className="brief-cols">
              <article>
                <h3><span>Overnight</span></h3>
                <p>
                  Marta in Granada is reviewing the Spanish booking copy over Christmas.
                  Carmen at Sastrería Luna wrote back — she wants the wool-shop site,
                  and asked whether February is too soon. It is not.
                </p>
              </article>
              <article>
                <h3><span>Due today</span></h3>
                <p>
                  Jonah&rsquo;s timezone pass on the Ridgeway class timetable. Anaïs has the
                  booking-flow accessibility audit in review. Nobody is blocked, which
                  for a Thursday in December counts as a small miracle.
                </p>
              </article>
              <article>
                <h3><span>Money</span></h3>
                <p>
                  <b>$<Counter value={23964} /></b> recognised so far in December.
                  Ruth Pemberton paid her retainer on the 1st for the eleventh month
                  running. Daniel at Ridgeway is nine days late — chase him after the
                  7 pm class, not before.
                </p>
              </article>
            </div>
          </Reveal>
        </section>

        {/* ---------- the ledger ---------- */}
        <section className="section wrap" id="ledger">
          <Reveal>
            <p className="eyebrow">The ledger, as it stands</p>
            <h2>Every invoice, <em>accounted for</em> in public</h2>
            <p className="sub">
              This is Copperline&rsquo;s real demo ledger — odd amounts, human due dates and all.
              In the workspace you can filter it, sort it, export it to CSV, print any invoice
              as a proper document, and mark Daniel paid the moment he finally settles.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div className="ledger">
              <div className="ledger-head" aria-hidden="true">
                <span>№</span><span>Client — what for</span><span>Amount</span><span>Status</span><span>When</span>
              </div>
              {LEDGER.map((r, i) => (
                <Link href="/login" key={r.n} className="ledger-row" style={{ transitionDelay: `${i * 40}ms` }}>
                  <span className="ledger-n">{r.n}</span>
                  <span className="ledger-who"><b>{r.who}</b><small>{r.what}</small></span>
                  <span className="ledger-amt">{r.amt}</span>
                  <span><span className={`badge ${r.cls}`}>{r.status}</span></span>
                  <span className="ledger-due">{r.due}</span>
                </Link>
              ))}
              <p className="ledger-foot">
                <span>Overdue total <b>$8,315</b> across two invoices.</span>
                <span className="hand">Wren always pays after the market weekend — patience</span>
                <Link href="/login" className="link-arrow">Open the full ledger <span className="arr">→</span></Link>
              </p>
            </div>
          </Reveal>
        </section>

        {/* ---------- one client, long-form ---------- */}
        <section className="section wrap" id="story">
          <div className="story">
            <Reveal className="story-media">
              <figure className="story-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img("1600880292203-757bb62b4baf")} alt="A handshake across a studio table" />
                <figcaption>Ruth Pemberton, first retainer meeting — March 2025. She brought biscuits.</figcaption>
              </figure>
              <div className="story-facts">
                <div><b>21 months</b><span>on retainer, no gaps</span></div>
                <div><b>$3,479</b><span>every month, on the 1st</span></div>
                <div><b>1 referral</b><span>Atelier Brume, this week</span></div>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <p className="eyebrow">One client, properly kept</p>
              <h2>Ruth reads every draft <em>on the train home</em></h2>
              <div className="story-body">
                <p>
                  Pemberton &amp; Voss came to Copperline in March 2025 with a website older
                  than some of their trainees. Ruth Pemberton — managing partner, formidable
                  proofreader — agreed to a monthly retainer on one condition: she would never
                  have to ask what was happening with her own website.
                </p>
                <p>
                  So the retainer lives in ClientFlow where she can be shown it in one screen:
                  the insights hub at 38%, the author pages for two new partners, the December
                  invoice paid on the 12th. When Atelier Brume needed a studio last week,
                  Ruth passed our name on before we even knew she had.
                </p>
                <blockquote>
                  “I stopped keeping my own spreadsheet in June. Copperline&rsquo;s screen
                  <em> is</em> the spreadsheet now — except it chases people for me.”
                  <cite>— Ruth Pemberton, Pemberton &amp; Voss Solicitors</cite>
                </blockquote>
                <p>
                  That is the whole pitch, really. Clients who can see the work stay.
                  Invoices that are visible get paid. The rest is furniture.
                </p>
                <Link href="/login" className="link-arrow">Follow Ruth&rsquo;s account in the demo <span className="arr">→</span></Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- the week as a timetable ---------- */}
        <section className="section wrap" id="week">
          <Reveal>
            <p className="eyebrow">The week, pinned to the wall</p>
            <h2>Five days, <em>no surprises</em> left in them</h2>
            <p className="sub">
              The dashboard keeps this timetable for you — task deadlines and invoice due
              dates side by side, so Friday&rsquo;s invoicing hour never ambushes anyone.
            </p>
          </Reveal>
          <div className="timetable">
            {WEEK.map((d, i) => (
              <Reveal key={d.day} delay={i * 90}>
                <article className={`tt-day ${d.tone}`}>
                  <h3>{d.day}</h3>
                  <ul>
                    {d.items.map((it) => <li key={it}>{it}</li>)}
                  </ul>
                  {d.tone === "today" && <span className="hand tt-hand">start with Jonah&rsquo;s review</span>}
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal delay={160}>
            <p className="tt-note">
              Press <kbd>⌘K</kbd> anywhere in the workspace to search every client, project,
              invoice and person — or export the client list to CSV for the accountant.
              Small things, done properly, every day.
            </p>
          </Reveal>
        </section>

        {/* ---------- rate card ---------- */}
        <section className="section wrap" id="rates">
          <Reveal>
            <p className="eyebrow">Rate card</p>
            <h2>Priced like a <em>studio</em>, not a slot machine</h2>
            <p className="sub">
              This build is open and free to self-host on free-tier hosting. If a hosted
              version existed, this is what it would cost — flat, per person, no
              &ldquo;contact sales&rdquo; fog.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div className="ratecard">
              <div className="rate-row rate-head" aria-hidden="true">
                <span>Plan</span><span>What you get</span><span>Per person</span><span></span>
              </div>
              <div className="rate-row">
                <span className="rate-name">Self-hosted<em>the demo you are about to open</em></span>
                <span className="rate-what">Unlimited clients, projects, tasks and invoices. Free Vercel/Netlify hosting, free Neon or Supabase Postgres. Your data stays yours.</span>
                <span className="rate-price">$0<small> forever</small></span>
                <Link href="/login" className="btn ghost small">Open it <span className="arr">→</span></Link>
              </div>
              <div className="rate-row featured">
                <span className="rate-name">Studio<em>most small agencies, if it existed</em></span>
                <span className="rate-what">Hosted for you, automatic invoice reminders, team roles, backups, and a human on support who knows what a retainer is.</span>
                <span className="rate-price">$12<small> / month</small></span>
                <Link href="/login" className="btn small">Try the demo first <span className="arr">→</span></Link>
              </div>
              <div className="rate-row">
                <span className="rate-name">Agency<em>for the 20-seat end of town</em></span>
                <span className="rate-what">Multiple workspaces, custom invoice branding, Node + FastAPI access, priority everything.</span>
                <span className="rate-price">$29<small> / month</small></span>
                <Link href="/login" className="btn ghost small">Look inside <span className="arr">→</span></Link>
              </div>
              <p className="rate-foot">
                No card to look around. The demo workspace is fictional; the workflow is not.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="signoff">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img("1499750310107-5fef28a66643", 900)} alt="Coffee and a notebook on the studio desk" />
              <div>
                <h2>Come and see Thursday <em>from the inside.</em></h2>
                <p>
                  Ten clients, six live projects, two invoices to chase and one Ruth.
                  Sign in with the demo account and move a card, mark Daniel paid,
                  export the ledger — it all really works.
                </p>
                <Link href="/login" className="btn">Open the live demo <span className="arr">→</span></Link>
                <p className="hand signoff-hand">— Ammar, owner. Kettle&rsquo;s on.</p>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="foot-grid">
            <span><b style={{ color: "#FFF6EA" }}>ClientFlow</b> — Next.js, TypeScript, Node.js &amp; PostgreSQL. Copperline Studio is fictional; any resemblance to your Thursday is the point.</span>
            <span><Link href="/login">Sign in to the demo →</Link></span>
          </div>
          <div className="foot-big" aria-hidden="true">Client<em>Flow</em></div>
        </div>
      </footer>
    </>
  );
}
