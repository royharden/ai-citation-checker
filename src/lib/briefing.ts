export type Fact = { subject: string; period: string; metric: string; value: number; unit: string };
export type Report = Fact & { id: string; publisher: string; channel: "bulletin" | "field" };

function validate(fact: Fact) {
  for (const label of [fact.subject, fact.metric, fact.unit, fact.period]) {
    if (typeof label !== "string" || !label.trim() || label.trim() !== label || /[\r\n]/.test(label))
      throw new Error("Each observation needs an unambiguous scope.");
  }
  if (!Number.isFinite(fact.value)) throw new Error("Missing or invalid value.");
}

function discover(claim: Fact, library: Report[], channel: Report["channel"]) {
  return library.filter(r => r.channel === channel && r.subject === claim.subject &&
    r.period === claim.period && r.metric === claim.metric && r.unit === claim.unit);
}

export function brief(claims: Fact[], library: Report[]) {
  const ids = new Set<string>();
  for (const r of library) {
    validate(r);
    if (!/^[A-Za-z0-9-]+$/.test(r.id) || ids.has(r.id) || !r.publisher.trim() ||
        !["bulletin", "field"].includes(r.channel)) throw new Error("Invalid source or duplicate citation.");
    ids.add(r.id);
  }
  return claims.map(claim => {
    validate(claim);
    const reports = [...discover(claim, library, "bulletin"), ...discover(claim, library, "field")];
    const citations = reports.map(r => ({ ...r, agrees: r.value === claim.value }));
    const values = new Set(reports.map(r => r.value));
    const publishers = new Set(reports.map(r => r.publisher.trim().toLowerCase()));
    const verdict = !values.size ? "unknown" : values.size > 1 ? "conflict" :
      values.has(claim.value) ? "supported" : "contradicted";
    const confidence = values.size !== 1 ? "low" : publishers.size > 1 ? "high" : "medium";
    return { claim, verdict, confidence, citations } as const;
  });
}

export function describe(f: Fact) {
  return `${f.subject} · ${f.period} · ${f.metric}: ${f.value} ${f.unit}`;
}

export function renderBrief(rows: ReturnType<typeof brief>) {
  return ["# Research briefing · Synthetic reports", ...rows.map(row => [
    `## ${row.verdict.toUpperCase()} · ${row.confidence} confidence`,
    "Proposed: " + describe(row.claim),
    ...row.citations.map(c => `- [${c.id}] ${c.publisher} (${c.channel}) — ${describe(c)} · ${c.agrees ? "agrees" : "disputes"}`),
    ...(row.verdict === "unknown" ? ["No matching evidence. Hold for review."] :
      row.verdict === "conflict" ? ["Reports disagree. Reconcile before quoting."] : [])
  ].join("\n"))].join("\n\n");
}
