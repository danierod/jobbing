import type { DataSource } from "typeorm";
import { Company } from "./entities/Company";
import { Application } from "./entities/Application";
import { Interview } from "./entities/Interview";
import { Note } from "./entities/Note";
import { PrepTemplate } from "./entities/PrepTemplate";
import { Offer } from "./entities/Offer";
import { ActivityEvent } from "./entities/ActivityEvent";
import type { InterviewPhase } from "./domain/enums";
import { AppDataSource } from "./data-source";

const PREP_TEMPLATES: { phase: InterviewPhase; title: string; body: string }[] = [
  {
    phase: "screening",
    title: "Recruiter / screening call",
    body: `Goal: confirm fit, logistics, and enthusiasm. Keep it a conversation.

Before
- Skim the job post and company homepage (product, customers, recent news).
- Prepare a 60-second walkthrough of your current role and why you're looking.
- List 3 reasons this company specifically (product, team, stage, domain).
- Have salary / location / start-date expectations ready, but don't lead with them.

During
- Walk through recent work with outcomes, not just responsibilities.
- Ask: team size, hiring process, what success looks like in 6 months.
- Note names, next steps, and any process quirks.

After
- Send a short thank-you the same day.
- Capture compensation signals and timeline in the application notes.`,
  },
  {
    phase: "technical_code_challenge",
    title: "Take-home / code challenge",
    body: `Goal: show clear thinking, working software, and judgment about scope.

Setup
- Time-box before you start. If the prompt is huge, write a README with trade-offs.
- Clarify constraints if anything is ambiguous (languages, APIs, time).

While building
- Prefer a thin vertical slice that runs over a half-finished architecture.
- Name things well. Add tests for the core path only.
- Handle one unhappy path (validation, empty state, or error).
- README: how to run, what's in / out of scope, what you'd do next.

Review before sending
- Fresh clone / clean install.
- No leftover secrets or debug prints.
- 5-line summary of the approach at the top of the README.`,
  },
  {
    phase: "tech_pair_programming",
    title: "Pair programming",
    body: `Goal: collaborate out loud. Interviewers hire how you work with them.

Before
- Refresh language basics you'll likely use (the job's stack).
- Practice narrating: "I'll start with a failing case, then the happy path."

During
- Restate the problem and pick an example before coding.
- Drive in small steps. Ask before clever abstractions.
- If stuck: say what you know, what you'd look up, and try the next simplest idea.
- Leave the pair a working function, even if incomplete.

Watch-outs
- Don't silently type. Don't fight the interviewer on style unless it matters.
- Tests or a manual check at the end signal finish quality.`,
  },
  {
    phase: "system_design",
    title: "System design",
    body: `Goal: scope a real system, then go deep on 1–2 hard parts.

Framework
1. Clarify users, scale, and what "done" means (functional + non-functional).
2. Sketch API / data flow / high-level boxes.
3. Estimate (QPS, storage, payload) so choices have numbers.
4. Deep-dive: consistency, failure, bottlenecks, or data model.
5. Call out trade-offs and what you'd monitor.

Prompts to keep handy
- Read vs write path, fan-out, hot keys.
- What fails, how we degrade, how we recover.
- Cost and operational complexity, not only peak scale.

Close
- Summarize the design in 4 sentences.
- Name 2 things you'd prototype first.`,
  },
  {
    phase: "behavioral",
    title: "Behavioral / storytelling",
    body: `Use STAR, keep stories under 2 minutes, end with what you learned.

Prepare 6 stories
- Conflict with a peer or stakeholder
- Missed deadline or production incident
- Influence without authority
- Mentoring / raising the bar
- Ambiguous problem you structured
- Saying no / cutting scope

Prompts
- "Tell me about a time you disagreed."
- "Describe a failure."
- "When did you change someone's mind?"

Tips
- Use "I" for your actions, "we" for context.
- Quantify: users, time saved, severity, revenue, cycle time.
- Map each story to this company's values if you know them.`,
  },
  {
    phase: "hiring_manager",
    title: "Hiring manager",
    body: `Goal: mutual fit on the role, the team, and how you operate.

You should leave knowing
- How this role is measured in 90 days and 12 months.
- Team topology, on-call, planning cadence.
- Biggest problems on the plate right now.
- How the manager coaches, gives feedback, and decides.

Questions that work
- "What would make you feel this hire was a miss after 6 months?"
- "What does the team wish were true that isn't yet?"
- "How do you split product vs engineering decisions?"

Signal you want
- Ownership of a problem space, not a ticket queue.
- Honest constraints (legacy, headcount, politics).`,
  },
  {
    phase: "team_fit",
    title: "Team fit / panel",
    body: `Goal: show you'd be easy to work with on real work, not just interviews.

Before
- Learn who you're meeting (role, tenure) if the recruiter shares it.
- Prepare a question unique to each person.

During
- Match energy; be specific about collaboration (design reviews, pairing, docs).
- If they describe a messy process, talk about how you've improved one before.
- Leave time for their questions — panels remember curiosity.

After
- Note chemistry per person. That's useful when comparing offers later.`,
  },
  {
    phase: "offer_discussion",
    title: "Offer discussion",
    body: `Goal: understand the full package and timeline without performing desperation.

Numbers to gather
- Base, bonus (sign-on vs annual, target vs max), equity (type, strike, refresh).
- Level / title, band, and whether the level is locked.
- Location / remote policy, equipment, visa.
- PTO, parental, learning budget, on-call stipend.
- Deadline and whether it's real.

How to compare
- Convert equity to a conservative annual value; don't treat paper as cash.
- Total first-year cash vs. year-two run rate.
- Write remaining questions in Jobbing before the call.

Tone
- Appreciate, then clarify. "If we can move base to X, I can sign this week" is cleaner than a vague "is there room?".`,
  },
  {
    phase: "other",
    title: "Catch-all / other loop",
    body: `Use this when the loop doesn't match a standard phase (case study, take-home presentation, founder chat, assignment review).

- Confirm format, length, and who is in the room.
- Ask what they most want to see.
- Afterward, log surprises and whether you'd want this kind of work weekly.`,
  },
];

export async function seedIfEmpty(ds: DataSource) {
  const templateCount = await ds.getRepository(PrepTemplate).count();
  const companyCount = await ds.getRepository(Company).count();
  if (templateCount > 0 || companyCount > 0) return { seeded: false };

  const templates = ds.getRepository(PrepTemplate).create(PREP_TEMPLATES);
  await ds.getRepository(PrepTemplate).save(templates);

  const companies = await ds.getRepository(Company).save([
    ds.getRepository(Company).create({
      name: "Acme Robotics (demo)",
      website: "https://example.com",
      location: "Berlin",
      industry: "Robotics",
      description: "Demo company — warehouse automation and perception stack.",
      accentColor: "#5e6ad2",
    }),
    ds.getRepository(Company).create({
      name: "Northwind Analytics (demo)",
      website: "https://example.com",
      location: "Stockholm",
      industry: "Data",
      description: "Demo company — B2B analytics for supply-chain teams.",
      accentColor: "#26b5ce",
    }),
    ds.getRepository(Company).create({
      name: "Globex Cloud (demo)",
      website: "https://example.com",
      location: "Remote (EU)",
      industry: "Infrastructure",
      description: "Demo company — developer platform and edge compute.",
      accentColor: "#4cb782",
    }),
  ]);

  const [acme, northwind, globex] = companies;
  const appRepo = ds.getRepository(Application);

  const interviewing = await appRepo.save(
    appRepo.create({
      companyId: acme.id,
      roleTitle: "Staff Software Engineer",
      status: "interviewing",
      jobUrl: "https://example.com/jobs/staff",
      location: "Berlin",
      workMode: "hybrid",
      appliedAt: daysAgo(18),
      description: "Platform team. Demo application — feel free to edit or delete.",
      sortOrder: 0,
    }),
  );

  const applied = await appRepo.save(
    appRepo.create({
      companyId: northwind.id,
      roleTitle: "Product Designer",
      status: "applied",
      jobUrl: "https://example.com/jobs/design",
      location: "Stockholm",
      workMode: "remote",
      appliedAt: daysAgo(5),
      description: "Growth squad. Demo application.",
      sortOrder: 0,
    }),
  );

  const offerApp = await appRepo.save(
    appRepo.create({
      companyId: globex.id,
      roleTitle: "Senior Frontend Engineer",
      status: "offer",
      jobUrl: "https://example.com/jobs/frontend",
      location: "Remote (EU)",
      workMode: "remote",
      appliedAt: daysAgo(32),
      description: "Design system + app shell. Demo application with a sample offer.",
      sortOrder: 0,
    }),
  );

  const interviewRepo = ds.getRepository(Interview);
  const upcoming = await interviewRepo.save(
    interviewRepo.create({
      applicationId: interviewing.id,
      phase: "system_design",
      scheduledAt: daysFromNow(3),
      durationMinutes: 60,
      outcome: "scheduled",
      notes: "Whiteboard a multi-tenant job queue.",
    }),
  );
  await interviewRepo.save(
    interviewRepo.create({
      applicationId: interviewing.id,
      phase: "screening",
      scheduledAt: daysAgo(10),
      durationMinutes: 30,
      outcome: "completed",
      notes: "Recruiter call — process is 4 rounds.",
    }),
  );

  interviewing.nextInterviewAt = upcoming.scheduledAt;
  interviewing.nextInterviewPhase = upcoming.phase;
  await appRepo.save(interviewing);

  await ds.getRepository(Note).save([
    ds.getRepository(Note).create({
      applicationId: interviewing.id,
      body: "Hiring manager mentioned on-call is light (one week in eight).",
    }),
    ds.getRepository(Note).create({
      applicationId: offerApp.id,
      body: "Comp band shared verbally — waiting on written offer details.",
    }),
  ]);

  await ds.getRepository(Offer).save(
    ds.getRepository(Offer).create({
      applicationId: offerApp.id,
      baseSalary: 98000,
      currency: "EUR",
      equity: "4,200 RSUs over 4 years, 1-year cliff",
      bonus: 8000,
      bonusKind: "sign-on",
      level: "L5 / Senior",
      location: "Remote (EU)",
      workMode: "remote",
      pto: "30 days + local holidays",
      deadline: daysFromNow(8),
      notes: "Demo offer — compare on the Offers page.",
    }),
  );

  const events = ds.getRepository(ActivityEvent);
  await events.save([
    events.create({
      applicationId: interviewing.id,
      type: "created",
      message: "created in Applied",
      metadata: JSON.stringify({ status: "applied" }),
    }),
    events.create({
      applicationId: interviewing.id,
      type: "status_change",
      message: "moved from Applied to Interviewing",
      metadata: JSON.stringify({ fromStatus: "applied", toStatus: "interviewing" }),
    }),
    events.create({
      applicationId: applied.id,
      type: "created",
      message: "created in Applied",
      metadata: JSON.stringify({ status: "applied" }),
    }),
    events.create({
      applicationId: offerApp.id,
      type: "created",
      message: "created in Applied",
      metadata: JSON.stringify({ status: "applied" }),
    }),
    events.create({
      applicationId: offerApp.id,
      type: "status_change",
      message: "moved from Interviewing to Offer",
      metadata: JSON.stringify({ fromStatus: "interviewing", toStatus: "offer" }),
    }),
    events.create({
      applicationId: offerApp.id,
      type: "offer_updated",
      message: "added an offer",
      metadata: null,
    }),
  ]);

  return { seeded: true };
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function run() {
  await AppDataSource.initialize();
  const result = await seedIfEmpty(AppDataSource);
  await AppDataSource.destroy();
  console.log(result.seeded ? "Seeded demo data." : "Database already had data; skipped.");
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
