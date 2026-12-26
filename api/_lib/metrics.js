// Every figure on the dashboard and in the weekly report comes from here.
// Definitions are written up in docs/GROK-HANDOVER.md: change both together.
import { SERVICES } from "./services.js";
import { londonDay, addDays, outward } from "./leads.js";

export const TARGET_7_DAYS = 7000;
const sum = (list, f) => Math.round(list.reduce((t, x) => t + (f(x) || 0), 0) * 100) / 100;
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);

function group(list, key) {
  const m = new Map();
  for (const l of list) { const k = key(l) || "Unknown"; m.set(k, [...(m.get(k) || []), l]); }
  return [...m].map(([name, ls]) => ({
    name,
    enquiries: ls.length,
    qualified: ls.filter((l) => l.qualification === "qualified").length,
    qualifiedValue: sum(ls.filter((l) => l.qualification === "qualified"), (l) => l.value.amount),
    won: ls.filter((l) => l.outcome === "won").length,
    contracted: sum(ls, (l) => l.contractValue),
  })).sort((a, b) => b.qualifiedValue - a.qualifiedValue || b.enquiries - a.enquiries);
}

// Figures for the days from..to inclusive (London dates).
function period(leads, from, to) {
  const inside = (d) => Boolean(d) && d >= from && d <= to;
  const received = leads.filter((l) => inside(londonDay(l.createdAt)));
  const qualified = received.filter((l) => l.qualification === "qualified");
  const quoted = leads.filter((l) => inside(l.quote.issuedAt));
  const decided = leads.filter((l) => l.outcome !== "open" && l.quote.issuedAt && inside(londonDay(l.outcomeAt)));
  const won = leads.filter((l) => l.outcome === "won" && inside(londonDay(l.outcomeAt)));
  const booked = leads.filter((l) => inside(l.appointment.bookedOn));
  return {
    from, to,
    enquiries: received.length,
    qualified: qualified.length,
    qualifiedValue: sum(qualified, (l) => l.value.amount),
    qualifiedWithoutValue: qualified.filter((l) => !l.value.amount).length,
    awaiting: received.filter((l) => l.qualification === "awaiting").length,
    unqualified: received.filter((l) => l.qualification === "unqualified").length,
    booked: booked.length,
    quotes: quoted.length,
    quotedValue: sum(quoted, (l) => l.quote.amount),
    decided: decided.length,
    quoteWinRate: pct(decided.filter((l) => l.outcome === "won").length, decided.length),
    won: won.length,
    contracted: sum(won, (l) => l.contractValue),
    received: sum(leads.flatMap((l) => l.payments.filter((p) => inside(p.on))), (p) => p.amount),
  };
}

export function buildReport(all, now = new Date()) {
  const today = londonDay(now);
  // Tests and spam never count anywhere.
  const leads = all.filter((l) => !l.test && l.qualification !== "spam");
  const back = (n, len) => period(leads, addDays(today, -(n + len - 1)), addDays(today, -n));
  const monthStart = `${today.slice(0, 8)}01`;
  const lastMonthEnd = addDays(monthStart, -1);
  const sameDayLastMonth = `${lastMonthEnd.slice(0, 8)}${today.slice(8) > lastMonthEnd.slice(8) ? lastMonthEnd.slice(8) : today.slice(8)}`;

  const last28 = leads.filter((l) => londonDay(l.createdAt) >= addDays(today, -27));
  const open = leads.filter((l) => l.outcome === "open" && l.qualification !== "unqualified");
  const openQuotes = open.filter((l) => l.quote.amount);
  const allDecided = leads.filter((l) => l.outcome !== "open" && l.quote.issuedAt);
  const winRate = pct(allDecided.filter((l) => l.outcome === "won").length, allDecided.length);
  const contracted = leads.filter((l) => l.outcome === "won");
  const last7 = back(0, 7);

  return {
    generatedAt: now.toISOString(),
    today,
    target: { days: 7, amount: TARGET_7_DAYS, qualifiedValue: last7.qualifiedValue, percent: pct(last7.qualifiedValue, TARGET_7_DAYS) },
    periods: {
      today: period(leads, today, today),
      last7, previous7: back(7, 7),
      last28: back(0, 28), previous28: back(28, 28),
      monthToDate: period(leads, monthStart, today),
      lastMonthSameDays: period(leads, `${lastMonthEnd.slice(0, 8)}01`, sameDayLastMonth),
    },
    weeks: Array.from({ length: 12 }, (_, i) => { const p = back((11 - i) * 7, 7); return { from: p.from, to: p.to, enquiries: p.enquiries, qualifiedValue: p.qualifiedValue }; }),
    revenue: {
      openQuotes: openQuotes.length,
      openQuoteValue: sum(openQuotes, (l) => l.quote.amount),
      quoteWinRate: winRate,
      decidedQuotes: allDecided.length,
      // Only weighted once there are enough decided quotes for a rate to mean anything.
      expectedFromOpenQuotes: allDecided.length >= 5 ? Math.round(sum(openQuotes, (l) => l.quote.amount) * winRate) / 100 : null,
      contracted: sum(contracted, (l) => l.contractValue),
      received: sum(leads.flatMap((l) => l.payments), (p) => p.amount),
      stillToCollect: sum(contracted, (l) => Math.max(0, (l.contractValue || 0) - sum(l.payments, (p) => p.amount))),
    },
    attention: {
      awaitingQualification: open.filter((l) => l.qualification === "awaiting").map((l) => l.id),
      overdueFollowUps: open.filter((l) => l.followUpOn && l.followUpOn <= today).map((l) => l.id),
      upcomingAppointments: open.filter((l) => l.appointment.status === "booked" && l.appointment.at?.slice(0, 10) >= today).map((l) => l.id),
      surveysRequested: open.filter((l) => l.appointment.status === "requested").map((l) => l.id),
    },
    last28: {
      byChannel: group(last28, (l) => l.source.channel),
      byService: group(last28, (l) => SERVICES[l.service]?.label),
      byArea: group(last28, (l) => l.area || outward(l.postcode)),
      byLandingPage: group(last28, (l) => l.source.landingPage),
      valueByConfidence: ["high", "medium", "low", "none"].map((c) => {
        const q = last28.filter((l) => l.qualification === "qualified" && l.value.confidence === c);
        return { confidence: c, enquiries: q.length, value: sum(q, (l) => l.value.amount) };
      }),
    },
    completeness: {
      enquiries: last28.length,
      withKnownSource: pct(last28.filter((l) => l.source.channel !== "Direct or unknown").length, last28.length),
      withValue: pct(last28.filter((l) => l.value.amount).length, last28.length),
      withPostcodeOrArea: pct(last28.filter((l) => l.area || outward(l.postcode)).length, last28.length),
      qualifiedOrRuledOut: pct(last28.filter((l) => l.qualification !== "awaiting").length, last28.length),
      emailFailures: last28.filter((l) => l.notify.owner === "failed").length,
      lastEnquiryAt: leads.reduce((m, l) => (l.createdAt > m ? l.createdAt : m), "") || null,
    },
    excluded: { tests: all.filter((l) => l.test).length, spam: all.filter((l) => !l.test && l.qualification === "spam").length },
  };
}

// For Grok: totals only, with nothing that identifies a customer.
export function publicReport(report) {
  const { attention, last28, ...rest } = report;
  return {
    ...rest,
    attention: Object.fromEntries(Object.entries(attention).map(([k, v]) => [k, v.length])),
    // Areas with a single enquiry could point to one household.
    last28: { ...last28, byArea: last28.byArea.map((a) => (a.enquiries > 1 ? a : { ...a, name: "Areas with one enquiry" })) },
  };
}
